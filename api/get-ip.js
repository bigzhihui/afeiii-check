import dns from 'node:dns/promises';
import middleware from './_common/middleware.js';
import { parseTarget } from './_common/parse-target.js';
import { isPublicAddress } from './_common/public-target.js';

const ipHandler = async (url) => {
  const { hostname } = parseTarget(url);
  try {
    const answers = await dns.lookup(hostname, { all: true });
    if (!answers.length || answers.some(({ address }) => !isPublicAddress(address))) {
      return { error: '没有可展示的公网解析结果。' };
    }
    const addresses = [...new Set(answers.map(({ address }) => address))];
    // Other checks still consume the first answer.
    return { ip: addresses[0], family: answers[0].family, addresses };
  } catch {
    return { error: '域名解析未完成，请检查拼写或稍后重试。' };
  }
};

export const handler = middleware(ipHandler);
export default handler;
