import * as cheerio from 'cheerio';
import middleware from './_common/middleware.js';
import { httpGet, isBotCheck } from './_common/http.js';
import { normalizeXHandle } from './_common/social.js';

const socialTagsHandler = async (url) => {
  let response;
  try {
    response = await httpGet(url, { publicOnly: true });
  } catch {
    return { error: '未能读取该页面，请检查网址和访问限制。' };
  }
  if (isBotCheck(response)) return { error: '网站返回了验证页面，暂时无法读取真实标签。' };
  try {
    const $ = cheerio.load(response.data);

    const resolve = (value, base) => {
      if (!value?.trim()) return;
      try {
        const target = new URL(value, base);
        if (['http:', 'https:'].includes(target.protocol) && !target.username && !target.password)
          return target.href;
      } catch {
        return;
      }
    };
    const pageUrl = response.url || url;
    const base = resolve($('base[href]').first().attr('href'), pageUrl) || pageUrl;
    const canonical = $('link[rel~="canonical" i]');
    // Keep all declarations, including separate directives emitted by different plugins.
    const directives = (name) =>
      $('meta[name="' + name + '" i]')
        .map((_, tag) => $(tag).attr('content')?.trim())
        .get()
        .filter(Boolean)
        .join(', ') || undefined;
    const robots = directives('robots');
    const googlebot = directives('googlebot');
    const rules = new Set(
      [robots, googlebot]
        .filter(Boolean)
        .join(',')
        .toLowerCase()
        .split(/[\s,]+/),
    );
    const noindex = rules.has('noindex') || rules.has('none');
    const metadata = {
      pageUrl,
      canonicalCount: canonical.length,
      // Basic meta tags
      title: $('head title').text(),
      description: $('meta[name="description"]').attr('content'),
      keywords: $('meta[name="keywords"]').attr('content'),
      canonicalUrl: resolve(canonical.first().attr('href'), base),

      // OpenGraph Protocol
      ogTitle: $('meta[property="og:title"]').attr('content'),
      ogType: $('meta[property="og:type"]').attr('content'),
      ogImage: resolve($('meta[property="og:image"]').attr('content'), base),
      ogUrl: $('meta[property="og:url"]').attr('content'),
      ogDescription: $('meta[property="og:description"]').attr('content'),
      ogSiteName: $('meta[property="og:site_name"]').attr('content'),

      // Twitter Cards
      twitterCard: $('meta[name="twitter:card"]').attr('content'),
      twitterSite: $('meta[name="twitter:site"]').attr('content'),
      twitterCreator: $('meta[name="twitter:creator"]').attr('content'),
      twitterTitle: $('meta[name="twitter:title"]').attr('content'),
      twitterDescription: $('meta[name="twitter:description"]').attr('content'),
      twitterImage: $('meta[name="twitter:image"]').attr('content'),

      // Misc
      themeColor: $('meta[name="theme-color"]').attr('content'),
      robots,
      googlebot,
      noindex,
      indexConflict: noindex && (rules.has('index') || rules.has('all')),
      generator: $('meta[name="generator"]').attr('content'),
      viewport: $('meta[name="viewport"]').attr('content'),
      author: $('meta[name="author"]').attr('content'),
      publisher: $('link[rel="publisher"]').attr('href'),
      favicon: $('link[rel="icon"]').attr('href'),
    };

    const SOCIAL_FIELDS = [
      'robots',
      'googlebot',
      'twitterCard',
      'canonicalCount',
      'title',
      'description',
      'keywords',
      'canonicalUrl',
      'ogTitle',
      'ogImage',
      'ogDescription',
      'ogSiteName',
      'twitterTitle',
      'twitterDescription',
      'twitterImage',
      'author',
      'publisher',
      'themeColor',
    ];
    if (!SOCIAL_FIELDS.some((f) => metadata[f])) {
      return { skipped: '原始 HTML 没有可识别的页面标签，请确认内容是否由脚本动态添加。' };
    }
    const xHandle = normalizeXHandle(metadata.twitterSite);
    if (xHandle) metadata.xHandle = xHandle;
    return metadata;
  } catch {
    return { error: '页面标签解析失败，请确认网址返回 HTML。' };
  }
};

export const handler = middleware(socialTagsHandler);
export default handler;
