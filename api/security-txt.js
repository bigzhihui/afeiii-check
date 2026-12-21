import middleware from './_common/middleware.js';
import { httpGet, isBotCheck, APP_UA } from './_common/http.js';

const paths = ['/.well-known/security.txt', '/security.txt'];
const parseFields = (content) => {
  const fields = Object.create(null);
  const counts = new Map();
  for (const line of content.split(/\r?\n/)) {
    if (line.startsWith('-----BEGIN PGP SIGNATURE-----')) break;
    const match = /^([a-z][a-z0-9-]*):[ \t]*(.+)$/i.exec(line);
    if (!match || !match[2].trim()) continue;
    const key = match[1].toLowerCase();
    if (key === 'hash') continue;
    const count = counts.get(key) || 0;
    counts.set(key, count + 1);
    fields[match[1] + (count || '')] = match[2].trim();
  }
  return fields;
};

const securityTxtHandler = async (url) => {
  const base = 'https://' + new URL(url).hostname;
  let invalid = false;
  for (const path of paths) {
    let response;
    try {
      response = await httpGet(base + path, {
        publicOnly: true,
        httpsOnly: true,
        timeout: 8000,
        headers: { 'user-agent': APP_UA },
        validateStatus: () => true,
      });
    } catch {
      return { error: 'security.txt 请求未完成，请核对 HTTPS 和跳转地址。' };
    }
    if (isBotCheck(response)) return { error: '目标返回验证页，无法确认文件内容。' };
    if ([404, 410].includes(response.status)) continue;
    if (response.status !== 200)
      return { error: `读取 ${path} 时收到 HTTP ${response.status}，无法确认文件是否存在。` };
    const content = typeof response.data === 'string' ? response.data : '';
    const fields = parseFields(content);
    if (
      !/^text\/plain(?:\s*;|$)/i.test(response.headers['content-type'] || '') ||
      /^\s*</.test(content) ||
      !Object.keys(fields).some((k) =>
        /^(contact|expires|policy|encryption|acknowledgments|preferred-languages|canonical|hiring|csaf)$/i.test(
          k,
        ),
      )
    ) {
      invalid = true;
      continue;
    }
    return {
      isPresent: true,
      foundIn: path,
      pageUrl: response.url,
      content,
      fields,
      isPgpSigned:
        content.includes('-----BEGIN PGP SIGNED MESSAGE-----') &&
        content.includes('-----BEGIN PGP SIGNATURE-----'),
    };
  }
  return invalid
    ? { error: '返回内容不是可识别的 security.txt，请检查字段和 text/plain 内容类型。' }
    : { isPresent: false };
};

export const handler = middleware(securityTxtHandler);
export default handler;
