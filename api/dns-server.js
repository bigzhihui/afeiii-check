import { promises as dns } from 'dns';
import middleware from './_common/middleware.js';
import { parseTarget } from './_common/parse-target.js';
const lookup = async (request) => {
  try {
    return await request;
  } catch (error) {
    if (['ENODATA', 'ENOTFOUND'].includes(error.code)) return [];
    throw error;
  }
};

const resolveServer = async (hostname) => {
  const results = await Promise.allSettled([
    lookup(dns.resolve4(hostname)),
    lookup(dns.resolve6(hostname)),
  ]);
  const addresses = [
    ...new Set(results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []))),
  ];
  return {
    hostname,
    address: addresses[0] || null,
    addresses,
    incomplete: results.some((result) => result.status === 'rejected'),
  };
};

// A CNAME answer can refer to the alias target's zone, not to the input's delegation.
const dnsHandler = async (url) => {
  const { hostname: domain } = parseTarget(url);
  const labels = domain.split('.').filter(Boolean);
  try {
    for (let i = 0; i < labels.length - 1; i++) {
      const zone = labels.slice(i).join('.');
      const nameservers = await lookup(dns.resolveNs(zone));
      if (!nameservers.length || (await lookup(dns.resolveCname(zone))).length) continue;
      const servers = await Promise.all([...new Set(nameservers)].map(resolveServer));
      return { domain, zone, dns: servers };
    }
    return { domain, dns: [] };
  } catch {
    return { error: '权威 DNS 查询未完成，暂时无法确认所属区域。' };
  }
};

export const handler = middleware(dnsHandler);
export default handler;
