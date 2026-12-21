import type { Analyzer, Result } from '../types';
import { daysUntil } from '../helpers';

// Plain reasons for the validation errors sites most often get
export const REASONS: Record<string, string> = {
  UNABLE_TO_VERIFY_LEAF_SIGNATURE: '证书链验证失败，请核对中间证书是否齐全',
  UNABLE_TO_GET_ISSUER_CERT_LOCALLY: '检测端找不到可验证该证书的颁发机构',
  DEPTH_ZERO_SELF_SIGNED_CERT: '自签名证书，并非由受信任的证书机构签发',
  SELF_SIGNED_CERT_IN_CHAIN: '证书链终止于浏览器不信任的根证书',
  CERT_HAS_EXPIRED: '证书已过期',
  CERT_NOT_YET_VALID: '证书尚未生效',
  ERR_TLS_CERT_ALTNAME_INVALID: '证书未覆盖此主机名',
};

// A problem with when the certificate expires, or null when it's over a month away
export const checkExpiry = (validTo: unknown): Result | null => {
  const days = daysUntil(validTo);
  if (days === null || days > 30) return null;
  if (days < 0 || Date.parse(String(validTo)) <= Date.now()) {
    return {
      severity: 'critical',
      title: 'SSL 证书已过期',
      detail: days >= -1 ? '请核对到期时间并更换证书' : `已过期约 ${-days} 天`,
    };
  }
  if (days <= 7) {
    return {
      severity: 'critical',
      title: 'SSL 证书将在一周内到期',
      detail: days ? `将在 ${days} 天后到期，请尽快续期` : '剩余不足一天，请尽快续期',
    };
  }
  if (days <= 14) {
    return {
      severity: 'issue',
      title: 'SSL 证书即将到期',
      detail: `将在 ${days} 天后到期，请安排续期`,
    };
  }
  return {
    severity: 'warning',
    title: 'SSL 证书将在一个月内到期',
    detail: `将在 ${days} 天后到期`,
  };
};

// Check certificate validity and expiry window
const ssl: Analyzer = (d) => {
  const out: ReturnType<Analyzer> = [];
  if (d.isValid === false) {
    out.push({
      severity: 'critical',
      title: 'SSL 证书无效',
      detail: REASONS[d.authError] || d.authError || '证书验证未通过',
    });
  } else if (d.isValid === true) {
    out.push({ severity: 'pass', title: 'SSL 证书有效' });
  }
  const expiry = checkExpiry(d.valid_to);
  if (expiry) out.push(expiry);
  return out;
};

export default ssl;
