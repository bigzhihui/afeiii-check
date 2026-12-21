import dns from 'dns/promises';
import middleware from './_common/middleware.js';
import { parseTarget } from './_common/parse-target.js';

const NO_RECORDS = new Set(['ENODATA', 'ENOTFOUND', 'NXDOMAIN']);

const txtRecordHandler = async (url, request) => {
  const details = (request?.query || request?.queryStringParameters)?.details === '1';
  const { hostname } = parseTarget(url);
  let txtRecords;
  try {
    txtRecords = await dns.resolveTxt(hostname);
  } catch (error) {
    if (!NO_RECORDS.has(error.code)) return { error: 'TXT 查询未完成，请稍后重试。' };
    txtRecords = [];
  }
  // Preserve separate RRs even when they have identical keys.
  if (details) return { domain: hostname, records: txtRecords.map((chunks) => chunks.join('')) };
  if (!txtRecords.length) return { skipped: '该主机名下未查到 TXT 记录。' };
  // Join chunks (DNS splits long records at 255 bytes), then key=value
  const result = {};
  for (const chunks of txtRecords) {
    const full = chunks.join('');
    const eq = full.indexOf('=');
    let key = eq > 0 ? full.slice(0, eq) : full;
    const val = eq > 0 ? full.slice(eq + 1) : '';
    while (key in result) key += '_';
    result[key] = val;
  }
  return result;
};

export const handler = middleware(txtRecordHandler);
export default handler;
