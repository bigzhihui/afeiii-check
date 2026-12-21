import { assertPublicTarget } from './public-target.js';

const hops = new Set([301, 302, 303, 307, 308]);

// The initial URL may itself have come from a sitemap. Check every destination.
export const followPublic = async (url, init, httpsOnly = false) => {
  const redirects = [];
  const statuses = [];
  for (;;) {
    const target = new URL(url);
    if (httpsOnly && target.protocol !== 'https:') throw new Error('仅支持 HTTPS 跳转。');
    target.hash = '';
    const current = await assertPublicTarget(target.href);
    if (redirects.includes(current)) throw new Error('检测到循环跳转，请检查重复出现的网址。');
    if (redirects.length > 12) throw new Error('跳转超过 12 次，未能确认最终网址。');
    redirects.push(current);
    init.signal?.throwIfAborted();
    const response = await fetch(current, { ...init, redirect: 'manual' });
    statuses.push(response.status);
    const dest = response.headers.get('location');
    if (!hops.has(response.status) || !dest) return { response, redirects, statuses };
    await response.body?.cancel();
    url = new URL(dest, current).href;
  }
};
