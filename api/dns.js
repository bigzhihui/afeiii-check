import dns from 'dns/promises';
import middleware from './_common/middleware.js';
import { parseTarget } from './_common/parse-target.js';

const dnsHandler = async (url) => {
  const { hostname } = parseTarget(url);
  const queries = {
    A: dns.resolve4,
    AAAA: dns.resolve6,
    MX: dns.resolveMx,
    TXT: dns.resolveTxt,
    NS: dns.resolveNs,
    CNAME: dns.resolveCname,
    SOA: dns.resolveSoa,
    SRV: dns.resolveSrv,
    PTR: dns.resolvePtr,
  };
  const entries = Object.entries(queries);
  const results = await Promise.allSettled(entries.map(([, query]) => query(hostname)));
  const records = {};
  const missing = [];
  const failed = [];
  results.forEach((result, i) => {
    const [type] = entries[i];
    if (result.status === 'fulfilled') records[type] = result.value;
    else if (['ENODATA', 'ENOTFOUND', 'NXDOMAIN'].includes(result.reason?.code)) missing.push(type);
    else failed.push(type);
  });
  if (failed.length === entries.length) return { error: 'DNS 查询全部失败，请稍后重试。' };
  return { ...records, missing, failed };
};

export const handler = middleware(dnsHandler);
export default handler;
