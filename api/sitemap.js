import xml2js from 'xml2js';
import { gunzip } from 'node:zlib';
import { promisify } from 'node:util';
import middleware, { TIMEOUT } from './_common/middleware.js';
import { httpGet } from './_common/http.js';

const MAX_FILES = 25;
const MAX_URLS = 5000;
const MAX_DEPTH = 3;
const options = {
  timeout: 6000,
  publicOnly: true,
  headers: { accept: 'application/xml, text/xml, */*' },
};

const decompress = promisify(gunzip);
const validLocation = (loc) => {
  if (typeof loc !== 'string') return false;
  const value = loc.trim();
  if (!/^https?:\/\/[^/\\?#]/i.test(value) || /[\s\\]/.test(value) || !URL.canParse(value))
    return false;
  const url = new URL(value);
  return !url.username && !url.password;
};

// Limit both the wire body and inflated XML. Fetch may already have decoded Content-Encoding.
const fetchMap = async (url, signal) => {
  const { data } = await httpGet(url, { ...options, signal, binary: true });
  signal.throwIfAborted();
  const bytes =
    data[0] === 0x1f && data[1] === 0x8b
      ? await decompress(data, { maxOutputLength: 2 * 1024 * 1024 })
      : data;
  signal.throwIfAborted();
  const xml = await new xml2js.Parser({ normalizeTags: true }).parseStringPromise(
    bytes.toString('utf8'),
  );
  if (!xml || (!Object.hasOwn(xml, 'sitemapindex') && !Object.hasOwn(xml, 'urlset')))
    throw new Error('无效的站点地图');
  return xml;
};

const sitemapHandler = async (url) => {
  // Leave time to serialize partial results before the platform timeout.
  const budget = TIMEOUT - Math.min(1000, Math.ceil(TIMEOUT / 5));
  const deadline = Date.now() + budget;
  const signal = AbortSignal.timeout(budget);
  const expired = () => signal.aborted || Date.now() >= deadline;
  // DNS lookups may outlive fetch's signal. Stop waiting for them and never start a late fetch.
  const withinBudget = async (task) => {
    if (expired()) throw new Error('站点地图读取超时');
    let onAbort;
    const timeout = new Promise((_, reject) => {
      onAbort = () => reject(signal.reason);
      signal.addEventListener('abort', onAbort, { once: true });
    });
    try {
      return await Promise.race([task(), timeout]);
    } finally {
      signal.removeEventListener('abort', onAbort);
    }
  };
  const origin = new URL(url).origin;
  const root = origin + '/sitemap.xml';
  const queue = [];
  const seen = new Set();
  const pages = [];
  const children = [];
  const sources = [];
  const warnings = new Set();
  const noteError = (error) => {
    if (error.code === 'BODY_TOO_LARGE' || error.code === 'ERR_BUFFER_TOO_LARGE')
      warnings.add('单个文件或解压后的内容超过 2 MiB，已停止读取该文件。');
    else if (typeof error.code === 'string' && error.code.startsWith('Z_'))
      warnings.add('有 gzip 文件无法解压，请检查文件是否完整。');
    else if (error.code === 'ECONNABORTED' || error.name === 'TimeoutError')
      warnings.add('部分文件读取超时。');
  };
  let failed = 0;
  let invalid = 0;
  let limited = false;
  const add = (loc, depth) => {
    if (!validLocation(loc)) {
      failed++;
      return;
    }
    const item = loc.trim();
    if (seen.has(item)) return;
    if (depth > MAX_DEPTH || seen.size >= MAX_FILES + 1) {
      limited = true;
      return;
    }
    seen.add(item);
    queue.push({ loc: item, depth });
    if (depth > 0) children.push({ loc: [item] });
  };

  // Try the conventional file first, then all distinct declarations in robots.txt.
  add(root, 0);
  const consume = (xml, item) => {
    sources.push(item.loc);
    for (const map of xml.sitemapindex?.sitemap || []) add(map?.loc?.[0], item.depth + 1);
    for (const entry of xml.urlset?.url || []) {
      if (pages.length >= MAX_URLS) {
        limited = true;
        break;
      }
      const { loc, lastmod, changefreq, priority } = entry || {};
      if (loc?.length !== 1 || !validLocation(loc[0])) {
        invalid++;
        continue;
      }
      pages.push({ loc: [loc[0].trim()], lastmod, changefreq, priority });
    }
  };
  const first = queue.shift();
  try {
    consume(await withinBudget(() => fetchMap(root, signal)), first);
  } catch (error) {
    noteError(error);
    try {
      const robots = await withinBudget(() =>
        httpGet(origin + '/robots.txt', { ...options, signal }),
      );
      for (const line of String(robots.data).split('\n')) {
        const match = /^\s*sitemap\s*:\s*(https?:\/\/[^\s#]+)/i.exec(line);
        if (match) add(match[1], 0);
      }
    } catch (robotsError) {
      noteError(robotsError);
    }
  }

  while (queue.length && pages.length < MAX_URLS && !expired()) {
    const batch = queue.splice(0, 5);
    const results = await Promise.allSettled(
      batch.map((item) => withinBudget(() => fetchMap(item.loc, signal))),
    );
    results.forEach((result, i) => {
      if (result.status === 'fulfilled') consume(result.value, batch[i]);
      else {
        failed++;
        noteError(result.reason);
      }
    });
  }
  const timedOut = expired();
  if (timedOut) warnings.add('已达到本次检测的时间上限，已停止读取后续文件。');
  if (!sources.length)
    return {
      skipped:
        [...warnings].join('') ||
        '未读到有效的站点地图，请检查 /sitemap.xml 或 robots.txt 中的 Sitemap 声明。',
    };
  return {
    sources,
    failed,
    invalid,
    timedOut,
    warnings: [...warnings],
    limited: limited || (!timedOut && queue.length > 0),
    urlset: { url: pages },
    sitemapindex: { sitemap: children },
  };
};

export const handler = middleware(sitemapHandler);
export default handler;
