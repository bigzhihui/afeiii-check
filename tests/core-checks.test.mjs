import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gzipSync } from 'node:zlib';
import site from '../site-config.json' with { type: 'json' };
import { reportFailure } from '../src/client/jobs/report.ts';
import { jobAddress, scanAddress, scanRoute } from '../src/client/utils/address-type-checker.ts';
import { blocksCrawler } from '../src/client/analysis/rules/robots-txt.ts';
import { followPublic } from '../api/_common/follow-public.js';

test('public page checks keep the scheme, path and query without putting them in the page route', () => {
  for (const tool of ['check', 'social-tags', 'robots-txt', 'redirects']) {
    const raw = 'http://example.com/p%20q?a=1&b=%2B';
    const route = new URL(scanRoute(raw + '#section', tool), 'https://check.example');
    assert.equal(route.pathname, '/' + tool + '/example.com');
    assert.equal(route.search, '');
    assert.equal(scanAddress(tool, 'example.com', route.hash), raw);
    assert.equal(scanAddress(tool, 'other.example', route.hash), '');
  }
  assert.equal(scanRoute('https://example.com/p', 'sitemap'), '/sitemap/example.com');
  assert.equal(
    scanRoute('http://example.com/p', 'sitemap'),
    '/sitemap/example.com#url=http%3A%2F%2Fexample.com%2F',
  );
  for (const tool of ['dns', 'ssl', 'get-ip']) {
    assert.equal(scanRoute('https://example.com/p', tool), '/' + tool + '/example.com');
  }
  for (const raw of [
    'ftp://example.com',
    'https://user:pass@example.com',
    'https://example.com:9000',
  ]) {
    assert.equal(scanRoute(raw, 'redirects'), '');
  }
});

test('robots matches paths, wildcards, exact endings, named groups and equal priority', () => {
  const rules = [
    ['User-agent', '*'],
    ['Disallow', '/'],
    ['User-agent', 'Googlebot'],
    ['Disallow', '/docs/'],
    ['Allow', '/docs/start$'],
    ['User-agent', 'Googlebot'],
    ['Disallow', '/*.pdf$'],
    ['Disallow', '/中文/'],
    ['Allow', '/docs/ok'],
    ['Disallow', '/docs/ok'],
  ].map(([lbl, val]) => ({ lbl, val }));
  for (const path of ['/docs/start', '/docs/ok', '/docs', '/a.pdf?x=1']) {
    assert.equal(blocksCrawler(rules, 'Googlebot', path), false, path);
  }
  for (const path of ['/docs/start?x=1', '/docs/other', '/a.pdf', encodeURI('/中文/测试')]) {
    assert.equal(blocksCrawler(rules, 'Googlebot', path), true, path);
  }
  assert.equal(blocksCrawler(rules, 'GPTBot', '/docs/start'), true);
});

// No external DNS or HTTP. The numeric address passes the public-address guard locally.
const base = 'https://93.184.216.34';
test('redirects resolve relative Location and keep the final error status', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(opts.redirect, 'manual');
    return url === base + '/old'
      ? new Response(null, { status: 308, headers: { location: 'new' } })
      : new Response(null, { status: 404 });
  });
  const result = await followPublic(base + '/old', {});
  assert.deepEqual(result.redirects, [base + '/old', base + '/new']);
  assert.deepEqual(result.statuses, [308, 404]);
});

test('a loop or nonpublic redirect is stopped before another fetch', async (t) => {
  for (const location of ['/start', 'http://127.0.0.1/']) {
    const stub = t.mock.method(
      globalThis,
      'fetch',
      async () => new Response(null, { status: 302, headers: { location } }),
    );
    await assert.rejects(followPublic(base + '/start', {}), /循环|内网|本机/);
    assert.equal(stub.mock.callCount(), 1);
    stub.mock.restore();
  }
});

// Drive the same middleware as the Node build with in-process HTTP and DNS fixtures.
process.env.PLATFORM = 'node';
process.env.PUBLIC_API_TIMEOUT_LIMIT = '1000';
const run = async (name, url) => {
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
  await handler({ url: '/api/' + name, query: { url } }, res);
  return body;
};

test('social metadata uses the final page as the base and handles robots-only HTML', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url === base + '/start')
      return new Response(null, { status: 302, headers: { location: '/posts/a' } });
    const res = new Response(
      url.endsWith('/empty')
        ? '<meta name="robots" content="noindex">'
        : '<link rel="canonical" href="./b"><meta property="og:image" content="../img.jpg">',
    );
    Object.defineProperty(res, 'url', { value: url });
    return res;
  });
  const result = await run('social-tags', base + '/start');
  assert.equal(result.canonicalUrl, base + '/posts/b');
  assert.equal(result.ogImage, base + '/img.jpg');
  assert.equal((await run('social-tags', base + '/empty')).robots, 'noindex');
});

test('sitemaps follow distinct robots declarations, bound large lists and flag partial failures', async (t) => {
  const stub = t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/robots.txt'))
      return new Response(
        'Sitemap: ' + base + '/a.xml\nSitemap: ' + base + '/b.xml\nSitemap: ' + base + '/a.xml',
      );
    if (url.endsWith('/a.xml'))
      return new Response(
        '<urlset>' + ('<url><loc>' + base + '/article</loc></url>').repeat(5001) + '</urlset>',
      );
    return new Response('', { status: 404 });
  });
  const result = await run('sitemap', base);
  assert.equal(stub.mock.callCount(), 4);
  assert.equal(result.urlset.url.length, 5000);
  assert.equal(result.failed, 1);
  assert.equal(result.limited, true);
});

test('DNS distinguishes empty and unavailable types', async (t) => {
  const { default: dns } = await import('node:dns/promises');
  for (const name of [
    'resolve4',
    'resolve6',
    'resolveTxt',
    'resolveMx',
    'resolveNs',
    'resolveCname',
    'resolveSoa',
    'resolveSrv',
    'resolvePtr',
  ]) {
    t.mock.method(dns, name, async () => {
      if (name === 'resolve4') return ['192.0.2.18'];
      throw Object.assign(new Error(), { code: name === 'resolve6' ? 'ETIMEOUT' : 'ENODATA' });
    });
  }
  const result = await run('dns', 'example.com');
  assert.deepEqual(result.A, ['192.0.2.18']);
  assert.deepEqual(result.failed, ['AAAA']);
  assert.ok(result.missing.includes('MX'));
});

test('a mixed scan only sends URL details to the relevant jobs', () => {
  const page = 'http://example.com/posts?a=1';
  for (const id of ['status', 'robots-txt', 'social-tags', 'headers', 'linked-pages'])
    assert.equal(jobAddress(page, id), page);
  for (const id of ['dns', 'get-ip', 'ssl', 'mail-config', 'security-txt'])
    assert.equal(jobAddress(page, id), 'example.com');
  assert.equal(jobAddress(page, 'sitemap'), 'http://example.com/');
  assert.equal(jobAddress(page, 'hsts'), 'https://example.com/posts?a=1');
});

test('every public scan rejects credentials, unsupported protocols, ports and IP input', () => {
  for (const tool of ['check', ...site.checks]) {
    for (const input of [
      'user@example.com',
      'https://user:demo@example.com/',
      'ftp://example.com',
      'https://example.com:8080',
      '93.184.216.34',
      base + '/p',
      '[2606:abcd::1]',
    ])
      assert.equal(scanRoute(input, tool), '', tool + ' ' + input);
    assert.equal(scanAddress(tool, 'user@example.com', ''), '');
    assert.equal(scanAddress(tool, '93.184.216.34', ''), '');
    assert.ok(scanRoute('https://example.com/@article', tool));
  }
});

test('IP failure does not hide another card or interrupt an in-progress report', () => {
  const ip = { 'get-ip': { state: 'error', error: 'lookup failed' } };
  assert.equal(reportFailure(ip).kind, 'check-error');
  assert.equal(reportFailure({ ...ip, dns: { state: 'loading' } }), undefined);
  const state = Object.fromEntries(site.checks.map((id) => [id, { state: 'success' }]));
  assert.equal(reportFailure({ ...state, ...ip }), undefined);
  for (const id of site.checks) state[id].state = 'timed-out';
  assert.equal(reportFailure(state).kind, 'api-down');
  state.status.state = 'success';
  assert.equal(reportFailure(state), undefined);
});

test('all robots meta directives are visible and restrictive directives win', async (t) => {
  let html =
    '<meta name="robots" content="index,follow"><meta name="ROBOTS" content="NOINDEX">' +
    '<meta name="Googlebot" content="follow"><meta name="googlebot" content="none">';
  t.mock.method(globalThis, 'fetch', async () => new Response(html));
  const result = await run('social-tags', base);
  assert.equal(result.robots, 'index,follow, NOINDEX');
  assert.equal(result.googlebot, 'follow, none');
  assert.ok(result.noindex && result.indexConflict);
  html = '<meta name="Googlebot" content="none">';
  assert.equal((await run('social-tags', base)).noindex, true);
  html = '<meta name="robots" content="index, nofollow">';
  assert.equal((await run('social-tags', base)).noindex, false);
});

test('Googlebot version and wildcard groups override the generic group', () => {
  for (const val of ['Googlebot*', 'Googlebot/1.2', 'GOOGLEBOT']) {
    const rules = [
      { lbl: 'User-agent', val: '*' },
      { lbl: 'Disallow', val: '/' },
      { lbl: 'User-agent', val },
      { lbl: 'Allow', val: '/docs/' },
      { lbl: 'User-agent', val: 'Googlebot-News' },
      { lbl: 'Disallow', val: '/docs/a' },
    ];
    assert.equal(blocksCrawler(rules, 'Googlebot', '/docs/a'), false);
    assert.equal(blocksCrawler(rules, 'GPTBot', '/docs/a'), true);
  }
});

const mapXml = (...urls) =>
  '<urlset>' + urls.map((url) => '<url><loc>' + url + '</loc></url>').join('') + '</urlset>';

test('binary gzip and already decoded sitemap files work without trusting the filename', async (t) => {
  const xml = mapXml(base + '/a');
  let data = gzipSync(xml);
  t.mock.method(globalThis, 'fetch', async () => new Response(data));
  assert.equal((await run('sitemap', base)).urlset.url[0].loc[0], base + '/a');
  data = xml;
  assert.equal((await run('sitemap', base)).urlset.url.length, 1);
});

test('invalid page locations are excluded and counted independently', async (t) => {
  const xml = mapXml(
    base + '/a',
    '/relative',
    'ftp://example.com',
    'https://',
    'https://a b/',
    'https://user@example.com',
  );
  t.mock.method(globalThis, 'fetch', async () => new Response(xml));
  const result = await run('sitemap', base);
  assert.equal(result.urlset.url.length, 1);
  assert.equal(result.invalid, 5);
  assert.equal(result.failed, 0);
});

test('both raw and decompressed sitemap size limits have specific messages', async (t) => {
  const big = ' '.repeat(2 * 1024 * 1024) + mapXml(base);
  let data = gzipSync(big);
  t.mock.method(globalThis, 'fetch', async (url) =>
    url.endsWith('robots.txt') ? new Response('', { status: 404 }) : new Response(data),
  );
  assert.match((await run('sitemap', base)).skipped, /2 MiB/);
  data = big;
  assert.match((await run('sitemap', base)).skipped, /2 MiB/);
  data = gzipSync(mapXml(base)).subarray(0, 8);
  assert.match((await run('sitemap', base)).skipped, /gzip/);
});

test('sitemap deadline cancels pending reads and returns completed children only', async (t) => {
  const index =
    '<sitemapindex>' +
    Array.from(
      { length: 8 },
      (_, i) => '<sitemap><loc>' + base + '/' + i + '.xml</loc></sitemap>',
    ).join('') +
    '</sitemapindex>';
  const pending = [];
  const stub = t.mock.method(globalThis, 'fetch', async (url, { signal }) => {
    if (url.endsWith('sitemap.xml')) return new Response(index);
    if (url.endsWith('/0.xml')) return new Response(mapXml(base + '/done'));
    pending.push(signal);
    return new Promise((_, reject) =>
      signal.addEventListener('abort', () => reject(signal.reason), { once: true }),
    );
  });
  const result = await run('sitemap', base);
  assert.equal(result.timedOut, true);
  assert.equal(result.urlset.url[0].loc[0], base + '/done');
  assert.equal(pending.length, 4);
  assert.ok(pending.every((signal) => signal.aborted));
  assert.equal(stub.mock.callCount(), 6);
});
