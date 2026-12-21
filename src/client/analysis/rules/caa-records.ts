import type { Analyzer, Result } from '../types';

interface Property {
  tag: string;
  value: string;
}
export const issuance = (records: Property[], wildcard = false): Result => {
  const tag = wildcard && records.some((r) => r.tag === 'issuewild') ? 'issuewild' : 'issue';
  const rules = records.filter((r) => r.tag === tag);
  const label = wildcard ? '通配符证书' : '普通证书';
  if (!rules.length) return { severity: 'info', title: `${label}未发现 ${tag} 签发限制` };
  const names = [
    ...new Set(rules.map((r) => r.value.split(';')[0].trim().toLowerCase()).filter(Boolean)),
  ];
  if (!names.length) return { severity: 'info', title: `${label}未授权任何签发机构（${tag}）` };
  return {
    severity: 'info',
    title: `${label}使用 ${tag}，列出 ${names.length} 个机构域名`,
    detail: names.join('、'),
  };
};

const caaRecords: Analyzer = ({ records = [] }) => [issuance(records), issuance(records, true)];
export default caaRecords;
