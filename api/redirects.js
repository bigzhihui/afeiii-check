import middleware from './_common/middleware.js';
import { UA } from './_common/http.js';
import { followPublic } from './_common/follow-public.js';

const redirectsHandler = async (url) => {
  try {
    const { response, redirects, statuses } = await followPublic(url, {
      signal: AbortSignal.timeout(10000),
      headers: { 'user-agent': UA },
    });
    await response.body?.cancel();
    return { redirects, statuses };
  } catch (error) {
    if (error.name === 'TimeoutError') return { error: '跳转检测超时，请稍后重试。' };
    return {
      error: /[\u4e00-\u9fff]/.test(error.message)
        ? error.message
        : '无法完成跳转检测，请检查网址及目标网站的响应。',
    };
  }
};

export const handler = middleware(redirectsHandler);
export default handler;
