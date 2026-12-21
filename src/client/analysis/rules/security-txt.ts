import type { Analyzer, Result } from '../types';

// A field's value, matching its name in any case, and ignoring numbers added to repeats
export const getField = (fields: Record<string, string> = {}, name: string) =>
  Object.entries(fields).find(([key]) => key.toLowerCase().replace(/\d+$/, '') === name)?.[1];

// A problem when the file has no Contact field
export const checkContact = (fields?: Record<string, string>): Result | null =>
  getField(fields, 'contact')
    ? null
    : {
        severity: 'issue',
        title: 'security.txt 缺少 Contact 联系字段',
        detail: 'Contact 用于说明安全问题的报告方式，是 security.txt 的必需字段',
      };

// A problem with the Expires field, when it's missing, past, or over a year ahead
export const checkExpires = (fields?: Record<string, string>): Result | null => {
  const raw = getField(fields, 'expires') || '';
  if (Object.keys(fields || {}).filter((k) => /^expires\d*$/i.test(k)).length > 1) {
    return { severity: 'warning', title: 'Expires 出现多次，请只保留一个到期时间' };
  }
  // Date.parse alone normalizes dates such as February 30 into March.
  const date = new Date(raw.slice(0, 10) + 'T00:00:00Z');
  const validDate =
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === raw.slice(0, 10);
  const timestamp =
    validDate &&
    /^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/i.test(raw)
      ? Date.parse(raw)
      : NaN;
  const remaining = timestamp - Date.now();
  if (!Number.isFinite(timestamp)) {
    return {
      severity: 'warning',
      title: 'security.txt 缺少有效的 Expires 到期日期',
      detail: '请填写含时区的完整日期和时间，建议在一年之内到期。',
    };
  }
  if (remaining <= 0) {
    return {
      severity: 'warning',
      title: 'security.txt 已过期',
      detail: '文件已过期，请核对联系信息并更新 Expires 日期',
    };
  }
  if (remaining > 366 * 86400000) {
    return {
      severity: 'info',
      title: 'security.txt 的到期日期超过一年',
      detail: '可将 Expires 设为未来一年以内，以便定期核对文件内容',
    };
  }
  return null;
};

// Flag a missing security.txt, or one missing the Contact and Expires fields it needs
const securityTxt: Analyzer = (d) => {
  if (!d.isPresent) {
    return [
      {
        severity: 'warning',
        title: '本次未从两个常用路径读到 security.txt',
        detail: '可在 /.well-known/security.txt 中提供安全问题的联系信息',
      },
    ];
  }
  const out: ReturnType<Analyzer> = [
    {
      severity: 'info',
      title: d.foundIn === '/security.txt' ? '仅在旧路径读到 security.txt' : '已发现 security.txt',
    },
  ];
  for (const check of [checkContact(d.fields), checkExpires(d.fields)]) {
    if (check) out.push(check);
  }
  if (!d.isPgpSigned) {
    out.push({
      severity: 'info',
      title: '未检测到完整的 PGP 签名标记',
      detail: 'PGP 签名可帮助研究人员验证文件真实性',
    });
  }
  return out;
};

export default securityTxt;
