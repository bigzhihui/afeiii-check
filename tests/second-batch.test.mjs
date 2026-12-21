import assert from 'node:assert/strict';
import { test } from 'node:test';
import dns from 'node:dns/promises';
import https from 'node:https';
import { EventEmitter } from 'node:events';
import { scanAddress, scanRoute } from '../src/client/utils/address-type-checker.ts';
import status from '../src/client/analysis/rules/status.ts';
import security, { checkHeader } from '../src/client/analysis/rules/http-security.ts';
import mail, { checkDkim, checkDmarc } from '../src/client/analysis/rules/mail-config.ts';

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

test('page checks keep the path and query, domain checks accept only hostnames', () => {
  const raw = 'http://example.com/docs?a=1&b=2';
  for (const id of ['status', 'headers', 'linked-pages', 'http-security']) {
    const route = new URL(scanRoute(raw + '#section', id), base);
    assert.equal(scanAddress(id, 'example.com', route.hash), raw);
    assert.equal(scanAddress(id, 'other.example', route.hash), '');
  }
  for (const id of ['mail-config', 'get-ip']) {
    assert.equal(scanRoute(raw, id), '/' + id + '/example.com');
    assert.equal(scanRoute('user@example.com', id), '');
    assert.equal(scanRoute(base, id), '');
    assert.equal(scanRoute('[2606:abcd::1]', id), '');
    assert.equal(scanRoute('bad-input', id), '');
  }
});

test('status keeps first-hop redirects, client and server errors with timing', async (t) => {
  let code;
  t.mock.method(https, 'get', (_url, _opts, cb) => {
    const req = new EventEmitter();
    queueMicrotask(() => {
      if (!code) return req.emit('error', new Error('timeout'));
      const sock = new EventEmitter();
      req.emit('socket', sock);
      for (const event of ['lookup', 'connect', 'secureConnect']) sock.emit(event);
      const res = Object.assign(new EventEmitter(), { statusCode: code, resume() {} });
      cb(res);
      res.emit('end');
    });
    return req;
  });
  for (const [value, severity] of [
    [200, 'pass'],
    [301, 'info'],
    [404, 'warning'],
    [503, 'issue'],
  ]) {
    code = value;
    const data = await run('status', base + '/article');
    assert.equal(data.responseCode, code);
    assert.equal(data.isUp, code < 400);
    assert.equal(status(data)[0].severity, severity);
    assert.equal(
      Object.values(data.timings).reduce((sum, ms) => sum + ms, 0),
      data.responseTime,
    );
  }
  code = 0;
  assert.ok((await run('status', base)).error);
});

test('headers preserves the flat API, redacts cookies and can identify the final PDF', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) =>
    url === base + '/old'
      ? response(url, null, { status: 302, headers: { location: '/manual.pdf' } })
      : response(url, null, {
          headers: { 'set-cookie': 'sid=private; Secure; HttpOnly', 'x-robots-tag': 'noindex' },
        }),
  );
  const flat = await run('headers', base + '/old');
  assert.equal(flat['x-robots-tag'], 'noindex');
  assert.deepEqual(flat['set-cookie'], ['sid=[已隐藏]; Secure; HttpOnly']);
  assert.deepEqual(await run('headers', base + '/old', { details: '1' }), {
    headers: flat,
    pageUrl: base + '/manual.pdf',
    statusCode: 200,
  });
});

test('links respect redirects, base and hostname boundaries, preserving queries but not fragments', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) =>
    url === base + '/old'
      ? response(url, null, { status: 301, headers: { location: '/new/index' } })
      : response(
          url,
          '<base href="docs/"><a href="a#x"></a><a href="a#y"></a><a href="a?lang=en"></a><a href="//93.184.216.34.example.org/news"></a><a href="#toc"></a><a href="mailto:me@example.com"></a>',
          { headers: { 'content-type': 'text/html' } },
        ),
  );
  const data = await run('linked-pages', base + '/old');
  assert.deepEqual(data, {
    pageUrl: base + '/new/index',
    occurrences: 4,
    internal: [base + '/new/docs/a', base + '/new/docs/a?lang=en'],
    external: ['https://93.184.216.34.example.org/news'],
  });
});

test('IP lookup preserves the legacy first answer and deduplicates dual-stack addresses', async (t) => {
  const v4 = { address: '93.184.216.34', family: 4 };
  const v6 = { address: '2606:abcd::1', family: 6 };
  const records = [v4, v4, v6];
  t.mock.method(dns, 'lookup', async () => records);
  assert.deepEqual(await run('get-ip', 'example.com'), {
    ip: v4.address,
    family: 4,
    addresses: [v4.address, v6.address],
  });
  records.push({ address: '127.0.0.1', family: 4 });
  assert.ok((await run('get-ip', 'example.com')).error);
});

test('report-only CSP, HTTP and error pages have distinct guidance', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) =>
    response(url, null, {
      headers: { 'content-security-policy-report-only': "default-src 'self'" },
    }),
  );
  const data = await run('http-security', base);
  assert.equal(data.contentSecurityPolicy, false);
  assert.match(checkHeader(data, 'contentSecurityPolicy')[0].title, /仅发现 CSP/);
  assert.equal(
    checkHeader({ pageUrl: 'http://example.com/' }, 'strictTransportPolicy')[0].severity,
    'info',
  );
  assert.deepEqual(
    security({ ...data, statusCode: 404 }).map((r) => r.severity),
    ['info'],
  );
});

test('mail checks distinguish selector timeouts, version lookalikes and parent policies', async (t) => {
  t.mock.method(dns, 'resolveMx', async () => []);
  t.mock.method(dns, 'resolveTxt', async (name) => {
    if (name.startsWith('google.')) throw Object.assign(new Error(), { code: 'ETIMEOUT' });
    if (name === '_dmarc.example.com') return [['v=DMARC1; p=reject; sp=none']];
    if (name === '_dmarc.news.example.com') return [['v=DMARC10; p=reject']];
    if (name === 'news.example.com') return [['v=spf10 -all']];
    return [];
  });
  const data = await run('mail-config', 'news.example.com');
  assert.equal(data.dkimFailed, 1);
  assert.equal(data.dkimChecked, 24);
  assert.match(checkDkim(data).title, /未完成/);
  assert.match(checkDkim({ ...data, dkimFailed: 0 }).title, /常见选择器/);
  assert.equal(data.dmarcDomain, 'example.com');
  assert.equal(data.txtRecords.length, 1);
  assert.equal(checkDmarc(data).severity, 'warning');
  for (const tag of ['t=y', 'pct=25']) {
    assert.equal(checkDmarc({ txtRecords: [['v=DMARC1; p=reject; ' + tag]] }).severity, 'info');
  }
});

test('optional mail lookup failures do not erase MX or imply absent policies', async (t) => {
  t.mock.method(dns, 'resolveMx', async () => [
    { priority: 20, exchange: 'notgoogle.com' },
    { priority: 10, exchange: 'mx.example.com' },
  ]);
  t.mock.method(dns, 'resolveTxt', async (name) => {
    if (name === 'example.com') return [['v=spf1 include:other.example -all']];
    if (name.startsWith('_mta-sts.') || name.startsWith('_smtp.') || name === 'other.example')
      throw Object.assign(new Error(), { code: 'ETIMEOUT' });
    return [];
  });
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('offline');
  });
  const data = await run('mail-config', 'example.com');
  assert.equal(data.mxRecords[0].priority, 10);
  assert.deepEqual(data.mailServices, []);
  const results = mail(data).filter((row) => row.title.includes('查询未完成'));
  assert.equal(results.length, 4);
  assert.ok(results.every((row) => row.severity === 'info'));
});
