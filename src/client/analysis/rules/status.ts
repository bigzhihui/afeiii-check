import type { Analyzer, Result } from '../types';

const SLOW_MS = 2000;
const VERY_SLOW_MS = 5000;

// A note on a slow response time, or null when it's quick enough
export const checkResponseTime = (ms: number): Result | null => {
  if (ms >= VERY_SLOW_MS) {
    return {
      severity: 'warning',
      title: `响应较慢：${Math.round(ms)} 毫秒`,
      detail: '可检查服务器性能、缓存命中情况与 CDN 覆盖',
    };
  }
  if (ms >= SLOW_MS) return { severity: 'info', title: `响应时间超过 ${SLOW_MS} 毫秒` };
  return null;
};

export const statusLabel = (code: number) => {
  if (code === 404) return '未找到该页面';
  if (code === 403) return '访问被拒绝';
  if (code === 429) return '请求受到限流';
  if (code >= 500) return '服务端返回错误';
  if (code >= 400) return '请求未成功';
  if (code >= 300) return '重定向或缓存响应';
  return '请求成功';
};
const status: Analyzer = (d) => {
  const out: ReturnType<Analyzer> = [];
  const code = Number(d.responseCode);
  if (Number.isFinite(code)) {
    out.push({
      severity: code >= 500 ? 'issue' : code >= 400 ? 'warning' : code >= 300 ? 'info' : 'pass',
      title: `HTTP ${code} · ${statusLabel(code)}`,
      detail: code >= 400 ? '检测端收到了 HTTP 响应，请核对该页面和访问条件。' : undefined,
    });
  }
  const slow = checkResponseTime(Number(d.responseTime));
  if (slow) out.push(slow);
  return out;
};

export default status;
