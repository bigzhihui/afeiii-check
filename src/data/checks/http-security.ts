import type { Check } from '.';

export default {
  title: 'HTTP 安全响应头检测',
  categories: ['security'],
  summary: '查看页面最终响应中的 CSP、HSTS、内容类型和嵌入策略，区分实际执行与仅报告的设置。',
  description:
    '同一网站的首页、文章页和错误页可能使用不同模板。检查策略是否随页面一起发布时，直接输入要核对的页面地址，先确认最后收到的是哪个页面。',
  use: '把 Content-Security-Policy 和带 Report-Only 后缀的字段分开看。前者声明浏览器要执行的策略，后者用于观察策略效果。判断页面嵌入范围时，单独看 frame-ancestors。',
  example: {
    question: '看到了 CSP 字样，为什么仍提示没有执行策略？',
    address: 'https://example.com/news/weekly',
    output:
      "最终状态码　200\nContent-Security-Policy-Report-Only　default-src 'self'\nContent-Security-Policy　未设置",
    analysis:
      '页面目前只有观察用的策略。若这是上线前的试运行，可以先对照预期核查日志。要确认正式配置是否生效，请复查同一网址是否返回不带 Report-Only 的字段。',
    limit:
      '本工具只核对这次响应中的标头，不执行页面脚本。错误页、访问验证页与实际内容可能采用不同策略。某个字段存在也不能证明整站安全。',
  },
  resources: [
    {
      title: 'OWASP · 安全响应头项目',
      link: 'https://owasp.org/www-project-secure-headers/',
    },
    {
      title: 'OWASP · HTTP 标头速查',
      link: 'https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html',
    },
    {
      title: 'CSP 指令参考',
      link: 'https://content-security-policy.com/',
    },
    { title: '跨来源资源策略说明', link: 'https://resourcepolicy.fyi/' },
    { title: 'HTTP 安全头参考', link: 'https://securityheaders.com/' },
    { title: 'Mozilla · HTTP 配置检查', link: 'https://developer.mozilla.org/en-US/observatory' },
    { title: 'MDN · 内容安全策略', link: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP' },
    {
      title: 'MDN · HTTPS 强制访问策略',
      link: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security',
    },
    {
      title: 'MDN · 内容类型检查',
      link: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options',
    },
    {
      title: 'MDN · 页面嵌入限制',
      link: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options',
    },
    {
      title: 'MDN · 已弃用的 XSS 过滤标头',
      link: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-XSS-Protection',
    },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-http',
} satisfies Check;
