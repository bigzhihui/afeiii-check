import type { Check } from '.';

export default {
  title: 'HSTS 强制 HTTPS 策略检查',
  categories: ['security'],
  summary:
    '查看指定页面首次 HTTPS 响应的 Strict-Transport-Security 标头，核对有效秒数、子域范围和预加载声明。',
  description:
    '把旧网址跳转到新首页后，浏览器仍可能记住旧主机的 HTTPS 设置。要核对旧主机实际发出的指令，请从发生跳转的那个网址开始查。',
  use: '输入 HTTP 地址也会改用 HTTPS 请求。先看首次状态码，再看 max-age。这个数字按秒计算。遇到跳转时，可以另查终点，分别记录两个主机的声明。',
  example: {
    question: '明明有 HSTS 标头，为什么显示停用？',
    address: 'https://example.com/old',
    output: '首次 HTTPS 响应 301\nStrict-Transport-Security: max-age=0',
    analysis:
      '这条指令要求移除当前主机的动态策略。301 仍可把请求送到新地址。若浏览器继续强制使用 HTTPS，还需核对父域的子域策略和预加载情况。',
    limit:
      '只看第一跳，不读取访客浏览器缓存。出现 preload 字样只说明发出了声明，本站不会查询浏览器内置列表或提交预加载申请。',
  },
  resources: [
    {
      title: 'MDN · HTTPS 强制访问策略',
      link: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security',
    },
    {
      title: 'OWASP · HSTS 配置说明',
      link: 'https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Strict_Transport_Security_Cheat_Sheet.html',
    },
    { title: 'HSTS 预加载条件', link: 'https://hstspreload.org/' },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-hsts',
} satisfies Check;
