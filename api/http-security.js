import middleware from './_common/middleware.js';
import { httpGet, isBotCheck } from './_common/http.js';

// Security headers to check, mapped to response field names
const HEADERS = {
  'content-security-policy': 'contentSecurityPolicy',
  'strict-transport-security': 'strictTransportPolicy',
  'x-content-type-options': 'xContentTypeOptions',
  'x-frame-options': 'xFrameOptions',
  'x-xss-protection': 'xXSSProtection',
  'referrer-policy': 'referrerPolicy',
  'permissions-policy': 'permissionsPolicy',
  'cross-origin-opener-policy': 'crossOriginOpenerPolicy',
  'cross-origin-resource-policy': 'crossOriginResourcePolicy',
  'cross-origin-embedder-policy': 'crossOriginEmbedderPolicy',
};

const httpsSecHandler = async (url) => {
  try {
    const response = await httpGet(url, { publicOnly: true, validateStatus: () => true });
    if (isBotCheck(response)) return { error: '目标网站返回验证页，无法核对原页面的安全头。' };
    const { headers } = response;
    return {
      pageUrl: response.url,
      statusCode: response.status,
      reportOnly: headers['content-security-policy-report-only'],
      ...Object.fromEntries(Object.entries(HEADERS).map(([h, key]) => [key, headers[h] || false])),
    };
  } catch {
    return { error: '未能读取安全头，请检查页面地址、跳转与网络连接。' };
  }
};

export const handler = middleware(httpsSecHandler);
export default handler;
