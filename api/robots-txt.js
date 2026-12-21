import middleware from './_common/middleware.js';
import { httpGet, isBotCheck } from './_common/http.js';

const FIELDS = ['user-agent', 'allow', 'disallow', 'crawl-delay', 'sitemap', 'content-signal'];

// Extract the known "Field: value" rules from a robots.txt body, minus comments
const parseRobotsTxt = (content) => {
  const rules = [];
  for (const line of content.split('\n')) {
    const [field, ...value] = line.split('#')[0].split(':');
    if (!value.length) continue;
    if (FIELDS.includes(field.trim().toLowerCase())) {
      rules.push({ lbl: field.trim(), val: value.join(':').trim() });
    }
  }
  return rules;
};

const robotsHandler = async (url) => {
  const { origin, pathname, search } = new URL(url);
  try {
    const [res, llmsTxt] = await Promise.all([
      httpGet(`${origin}/robots.txt`, { publicOnly: true }),
      httpGet(`${origin}/llms.txt`, { timeout: 5000, publicOnly: true }).then(
        (r) => /^\s*#/.test(String(r.data)),
        () => false,
      ),
    ]);
    if (isBotCheck(res)) return { error: '网站返回验证页面，无法判断抓取规则。' };
    const robots = parseRobotsTxt(String(res.data || ''));
    return robots.length
      ? { robots, llmsTxt, path: pathname + search }
      : { skipped: '未读到可识别的 robots.txt 规则，请确认返回的是文本文件。' };
  } catch (error) {
    const status = error.response?.status;
    if (status === 404 || status === 410) return { skipped: '未找到 robots.txt 文件。' };
    return {
      error: `无法读取 robots.txt${status ? '（HTTP ' + status + '）' : ''}，暂不能判断抓取权限。`,
    };
  }
};

export const handler = middleware(robotsHandler);
export default handler;
