import type { Analyzer, Result } from '../types';

// Each header is a separate cookie. An Expires date can itself contain a comma.
export const parseCookies = (raw: string[] = []) =>
  raw
    .map((line) => {
      const [pair, ...parts] = line.split(';');
      const name = pair.split('=')[0].trim();
      const attrs = parts
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => {
          const [key, ...rest] = p.split('=');
          return { key: key.trim().toLowerCase(), value: rest.join('=').trim() };
        });
      return { name, attrs };
    })
    .filter((c) => c.name);

export const checkCookie = (
  name: string,
  attributes: { key: string; value: string }[],
): Result[] => {
  const attrs = new Map(attributes.map(({ key, value }) => [key, value]));
  const out: Result[] = [];
  if (!attrs.has('secure')) {
    out.push({ severity: 'issue', title: `Cookie“${name}”缺少 Secure 属性` });
  }
  if (!attrs.has('httponly')) {
    out.push({ severity: 'warning', title: `Cookie“${name}”缺少 HttpOnly 属性` });
  }
  if (!attrs.has('samesite')) {
    out.push({ severity: 'warning', title: `Cookie“${name}”缺少 SameSite 属性` });
  } else if (!/^(strict|lax|none)$/i.test(attrs.get('samesite') || '')) {
    out.push({ severity: 'warning', title: `Cookie“${name}”的 SameSite 取值无法识别` });
  }
  return out;
};

// Audit Set-Cookie attributes for Secure, HttpOnly, SameSite
const cookies: Analyzer = (d) => {
  const parsed = parseCookies(d.headerCookies);
  if (!parsed.length) return [];
  const out = parsed.flatMap(({ name, attrs }) => checkCookie(name, attrs));
  if (!out.length)
    out.push({
      severity: 'pass',
      title: '首次响应中的 Cookie 均声明了 Secure、HttpOnly 和 SameSite',
    });
  return out;
};

export default cookies;
