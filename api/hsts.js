import middleware from './_common/middleware.js';
import { httpGet, isBotCheck } from './_common/http.js';
import { parseHsts } from './_common/hsts.js';

const describe = (header, policy) => {
  if (!header) return '这次 HTTPS 响应未返回 HSTS 标头。';
  if (!policy.valid) return '无法识别有效的 HSTS 策略，请检查 max-age 和重复指令。';
  if (!policy.maxAge) return 'max-age 为 0，指示浏览器移除此主机的动态 HSTS 策略。';
  return policy.compatible
    ? '标头包含预加载所需的三项声明，未核实是否已加入预加载列表。'
    : '当前响应声明了 HSTS。是否申请预加载需另行评估。';
};
const hstsHandler = async (url) => {
  try {
    const target = new URL(url);
    target.protocol = 'https:';
    const response = await httpGet(target.href, { redirect: 'manual', validateStatus: () => true });
    if (isBotCheck(response)) return { error: '目标返回验证页，无法确认原页面的 HSTS 设置。' };
    const hstsHeader = response.headers['strict-transport-security'] || null;
    const policy = parseHsts(hstsHeader || '');
    return {
      pageUrl: target.href,
      statusCode: response.status,
      hstsHeader,
      compatible: policy.compatible,
      message: describe(hstsHeader, policy),
    };
  } catch {
    return { error: '未能取得首次 HTTPS 响应，请核对网址和证书。' };
  }
};
export const handler = middleware(hstsHandler);
export default handler;
