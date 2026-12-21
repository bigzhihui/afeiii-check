import assert from 'node:assert/strict';
import { test } from 'node:test';
import dns from 'node:dns/promises';
import puppeteer from 'puppeteer';
import { scanAddress, scanRoute } from '../src/client/utils/address-type-checker.ts';
import { parseHsts } from '../api/_common/hsts.js';
import { parseCookies, checkCookie } from '../src/client/analysis/rules/cookies.ts';
import { issuance } from '../src/client/analysis/rules/caa-records.ts';
import { checkExpires } from '../src/client/analysis/rules/security-txt.ts';

process.env.PLATFORM = 'node';
process.env.PUBLIC_API_TIMEOUT_LIMIT = '1000';

// No external requests. Use a literal address for the public URL guard and stub all I/O.
const base = 'https://93.184.216.34';
async function run(name, url, extra = {}) {
  const { handler } = await import('../api/' + name + '.js');
  let body;
  const res = {
    status() {
      return this;
    },
    json(value) {
      body = value;
    },
  };
  await handler({ url: '/api/' + name, query: { url, ...extra } }, res);
  return body;
}

function response(url, text, init) {
  const res = new Response(text, init);
  return Object.defineProperty(res, 'url', { value: url });
}

test('preserve page arguments for Cookie and HSTS, restrict domain-only tools', () => {
  const src = 'http://example.com/start?a=1&b=2';
  for (const id of ['cookies', 'hsts']) {
    const route = new URL(scanRoute(src + '#title', id), base);
    assert.equal(
      scanAddress(id, 'example.com', route.hash),
      id === 'cookies' ? src : src.replace('http:', 'https:'),
    );
  }
  for (const id of ['dns-server', 'txt-records', 'security-txt', 'caa-records']) {
    assert.equal(scanRoute(src, id), '/' + id + '/example.com');
    for (const input of [base, '*.example.com', 'user@example.com'])
      assert.equal(scanRoute(input, id), '');
  }
});

test('cookies separate the initial redirect from browser state and hide both values', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(opts.redirect, 'manual');
    return response(url, null, {
      status: 302,
      headers: [
        ['set-cookie', 'lang=redact-me;Path=/;HttpOnly; Secure;SameSite=Lax'],
        ['set-cookie', 'x_y=redact-me; Expires=Wed, 30 Jun 2032 00:00:00 GMT'],
      ],
    });
  });
  let fail = false;
  t.mock.method(puppeteer, 'launch', async () => {
    if (fail) throw new Error('browser unavailable');
    return {
      newPage: async () => ({ setUserAgent: async () => {}, goto: async () => {} }),
      userAgent: async () => 'Chrome',
      cookies: async () => [{ name: 'demo', value: 'redact-me', path: '/' }],
      close: async () => {},
    };
  });
  const data = await run('cookies', base);
  assert.equal(data.statusCode, 302);
  assert.equal(data.browserCompleted, true);
  assert.equal(data.clientCookies[0].name, 'demo');
  assert.ok(!JSON.stringify(data).includes('redact-me'));
  const parsed = parseCookies(data.headerCookies);
  assert.equal(parsed.length, 2);
  assert.deepEqual(checkCookie(parsed[0].name, parsed[0].attrs), []);
  const invalid = parseCookies(['lang=example;Secure;HttpOnly;SameSite=unknown'])[0];
  assert.match(checkCookie(invalid.name, invalid.attrs)[0].title, /无法识别/);
  assert.equal(parsed[0].attrs[1].key, 'httponly');
  assert.match(parsed[1].attrs[0].value, /Wed, 30/);
  fail = true;
  const incomplete = await run('cookies', base);
  assert.equal(incomplete.browserCompleted, false);
  assert.deepEqual(incomplete.headerCookies, data.headerCookies);
});

test('TXT keeps duplicate keys, raw data, and split record parts', async (t) => {
  t.mock.method(dns, 'resolveTxt', async () => [['key=one'], ['key=two', '=='], ['no-separator']]);
  const data = await run('txt-records', 'example.com', { details: '1' });
  assert.deepEqual(data.records, ['key=one', 'key=two==', 'no-separator']);
  assert.equal((await run('txt-records', 'example.com')).key, 'one');
});

test('empty TXT and lookup failure remain distinct', async (t) => {
  let code = 'ENODATA';
  t.mock.method(dns, 'resolveTxt', async () => {
    throw Object.assign(new Error(), { code });
  });
  assert.deepEqual((await run('txt-records', 'example.com', { details: '1' })).records, []);
  code = 'ETIMEOUT';
  assert.ok((await run('txt-records', 'example.com', { details: '1' })).error);
});

test('NS follows the input hierarchy, skipping aliases and retaining partial address answers', async (t) => {
  t.mock.method(dns, 'resolveNs', async (name) =>
    name === 'example.com' ? ['ns.example.net'] : ['alias.example.net'],
  );
  t.mock.method(dns, 'resolveCname', async (name) =>
    name === 'example.com' ? [] : ['target.example'],
  );
  t.mock.method(dns, 'resolve4', async () => {
    throw Object.assign(new Error(), { code: 'ETIMEOUT' });
  });
  t.mock.method(dns, 'resolve6', async () => ['2001:db8::53']);
  const data = await run('dns-server', 'www.example.com');
  assert.equal(data.zone, 'example.com');
  assert.equal(data.dns[0].address, '2001:db8::53');
  assert.equal(data.dns[0].incomplete, true);
});

test('CAA uses nearest record set and issuewild only for wildcard certificates', async (t) => {
  t.mock.method(dns, 'resolveCaa', async (name) =>
    name === 'example.com'
      ? [
          { critical: 0, issue: 'ca.example; accounturi=example' },
          { critical: 128, issuewild: ';' },
        ]
      : [],
  );
  const data = await run('caa-records', 'shop.example.com');
  assert.equal(data.hostname, 'shop.example.com');
  assert.equal(data.domain, 'example.com');
  assert.equal(data.records[1].critical, true);
  assert.equal(issuance(data.records).detail, 'ca.example');
  assert.match(issuance(data.records, true).title, /未授权/);
  assert.equal(issuance(data.records.slice(0, 1), true).detail, 'ca.example');
});

test('HSTS distinguishes disabled, invalid and preload declarations on the first hop', async (t) => {
  for (const invalid of ['max-age=1day', 'max-age=1; max-age=2', 'x-max-age=10', 'preload'])
    assert.equal(parseHsts(invalid).valid, false);
  assert.equal(parseHsts('MAX-age="31536000"; includeSubDomains; Preload').compatible, true);
  assert.equal(parseHsts('max-age=31536000; includeSubDomains; notpreload').compatible, false);
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(opts.redirect, 'manual');
    return response(url, null, {
      status: 301,
      headers: { 'strict-transport-security': 'max-age=0' },
    });
  });
  const data = await run('hsts', base + '/old');
  assert.equal(data.statusCode, 301);
  assert.match(data.message, /移除/);
});

test('security.txt accepts multiple contacts and reports duplicate or expired dates', async (t) => {
  const text =
    'Contact:mailto:first@example.com\ncontact: https://example.com/report\nExpires: 2021-01-01T00:00:00Z';
  t.mock.method(globalThis, 'fetch', async (url) =>
    response(url, text, { headers: { 'content-type': 'text/plain' } }),
  );
  const data = await run('security-txt', base + '/blog?q=1');
  assert.equal(data.pageUrl, base + '/.well-known/security.txt');
  assert.equal(data.fields.contact1, 'https://example.com/report');
  assert.match(checkExpires(data.fields).title, /已过期/);
  assert.match(checkExpires({ ...data.fields, Expires1: data.fields.Expires }).title, /多次/);
  assert.match(checkExpires({ Expires: '2029-03-01' }).title, /有效/);
  assert.match(checkExpires({ Expires: '2030-02-30T00:00:00Z' }).title, /有效/);
});

test('security.txt rejects HTML soft errors and refuses HTTPS downgrades', async (t) => {
  let mode = 'html';
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls.push(url);
    if (mode === 'html')
      return response(url, '<!doctype html><title>Home</title>', {
        headers: { 'content-type': 'text/html' },
      });
    if (mode === 'legacy')
      return url.includes('.well-known')
        ? response(url, null, { status: 404 })
        : response(url, 'Contact: mailto:a@example.com', {
            headers: { 'content-type': 'text/plain' },
          });
    if (mode === '403') return response(url, null, { status: 403 });
    return response(url, null, {
      status: 301,
      headers: { location: base.replace('https:', 'http:') },
    });
  });
  assert.ok((await run('security-txt', base)).error);
  mode = 'legacy';
  assert.equal((await run('security-txt', base)).foundIn, '/security.txt');
  mode = '403';
  assert.match((await run('security-txt', base)).error, /403/);
  mode = 'downgrade';
  calls.length = 0;
  assert.ok((await run('security-txt', base)).error);
  assert.equal(calls.length, 1);
});
