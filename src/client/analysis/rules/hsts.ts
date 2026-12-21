import type { Analyzer } from '../types';
import { parseHsts } from '../../../../api/_common/hsts.js';
export { MIN_MAX_AGE } from '../../../../api/_common/hsts.js';

const hsts: Analyzer = (d) => {
  if (!d.hstsHeader) return [{ severity: 'info', title: '首次 HTTPS 响应未返回 HSTS 标头' }];
  const policy = parseHsts(d.hstsHeader);
  if (!policy.valid) return [{ severity: 'warning', title: 'HSTS 指令格式无法确认' }];
  if (!policy.maxAge)
    return [{ severity: 'info', title: '该响应要求移除当前主机的动态 HSTS 策略' }];
  return [{ severity: 'pass', title: `HSTS 声明有效期为 ${policy.maxAge} 秒` }];
};
export default hsts;
