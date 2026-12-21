import type { Check } from '.';

export default {
  title: 'HTTP 跳转链检测',
  categories: ['seo', 'performance'],
  summary: '从输入的网址出发，逐步查看 HTTP 状态码、跳转地址和最终响应。',
  description:
    '旧文章迁移后，浏览器地址栏只留下新网址，很难看出中途跳转了几次。把原链接完整贴进来，保留开头的 http:// 或 https://，再看每一次跳转有没有保留文章路径。',
  use: '先看最后一行。200 只说明最终页面成功响应，还要核对它是不是原来的文章。若旧链接都跳到首页，读者仍然找不到原文。再看前几行，找出可以直接指向最终页面的中间地址。',
  example: {
    question: '旧文章为什么绕了两次？',
    address: 'http://example.com/old',
    output:
      '301 → https://example.com/old\n308 → https://example.com/guides/start\n200    最终页面成功响应',
    analysis:
      '第一跳升级协议，第二跳更换路径。若两条规则都由你维护，可以让旧地址直接跳到 HTTPS 新地址，再分别测试带 www 和不带 www 的入口。',
    limit:
      '工具发送 GET 请求，最多跟随 12 次 HTTP 跳转。循环会提前停止。页面脚本和定时刷新造成的跳转不会出现在这里。',
  },
  resources: [
    {
      title: 'MDN · HTTP 重定向',
      link: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Redirections',
    },
    {
      title: '维基百科 · URL 重定向',
      link: 'https://en.wikipedia.org/wiki/URL_redirection',
    },
    { title: '301 永久重定向详解', link: 'https://ahrefs.com/blog/301-redirects/' },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-redirects',
} satisfies Check;
