import middleware from './_common/middleware.js';
import { httpGet, maskCookies } from './_common/http.js';

const headersHandler = async (url, request) => {
  try {
    const response = await httpGet(url, {
      headersOnly: true,
      publicOnly: true,
      validateStatus: (status) => status >= 200 && status < 600,
    });
    const headers = response.headers;
    if (headers['set-cookie']) {
      headers['set-cookie'] = maskCookies(headers['set-cookie']);
    }
    if ((request?.query || request?.queryStringParameters)?.details === '1') {
      return { pageUrl: response.url, statusCode: response.status, headers };
    }
    return headers;
  } catch {
    return { error: '无法读取响应头，请检查页面地址、跳转和连接状态。' };
  }
};

export const handler = middleware(headersHandler);
export default handler;
