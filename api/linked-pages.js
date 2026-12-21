import * as cheerio from 'cheerio';
import middleware from './_common/middleware.js';
import { httpGet, isBotCheck } from './_common/http.js';

const webLink = (raw, base) => {
  try {
    const dest = new URL(raw, base);
    if (!['http:', 'https:'].includes(dest.protocol) || dest.username || dest.password) return;
    dest.hash = '';
    return dest;
  } catch {
    return;
  }
};

const linkedPagesHandler = async (url) => {
  try {
    const response = await httpGet(url, { publicOnly: true });
    if (isBotCheck(response)) return { error: '目标网站返回验证页，无法统计原页面的链接。' };
    if (
      typeof response.data !== 'string' ||
      !/html/i.test(response.headers['content-type'] || 'text/html')
    ) {
      return { error: '请填写返回 HTML 的页面网址。' };
    }
    const page = new URL(response.url || url);
    const $ = cheerio.load(response.data);
    const base = webLink($('base[href]').first().attr('href') || '', page) || page;
    const counts = new Map();
    let occurrences = 0;
    $('a[href]').each((_, node) => {
      const href = $(node).attr('href').trim();
      if (!href || href.startsWith('#')) return;
      const link = webLink(href, base);
      if (!link) return;
      occurrences++;
      counts.set(link.href, (counts.get(link.href) || 0) + 1);
    });
    const internal = [];
    const external = [];
    for (const [href] of [...counts].sort((a, b) => b[1] - a[1])) {
      (new URL(href).hostname === page.hostname ? internal : external).push(href);
    }
    return { pageUrl: page.href, internal, external, occurrences };
  } catch {
    return { error: '无法读取页面链接，请核对网址和访问权限。' };
  }
};

export const handler = middleware(linkedPagesHandler);
export default handler;
