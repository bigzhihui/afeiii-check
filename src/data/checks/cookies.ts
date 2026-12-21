import type { Check } from '.';

export default {
  title: '网页 Cookie 属性检查',
  categories: ['security', 'privacy'],
  summary: '查看公开页面首次响应中的 Set-Cookie 名称和属性，对照检测浏览器加载后保留的 Cookie。',
  description:
    '同一个登录入口，浏览器里能看到 Cookie，入口页却没有返回 Set-Cookie。先把入口的完整地址填进来，看看第一步是打开页面，还是跳到了另一个地址。',
  use: '展开名称，先核对 Domain 和 Path，再看 Secure、HttpOnly 和 SameSite。若同名 Cookie 出现两次，比较路径和域名后再判断是否重复。',
  example: {
    question: '首次响应是 302，为什么两处数量不一样？',
    address: 'https://example.com/sign-in',
    output: '首次响应 302\nSet-Cookie 数 1　名称 lang　Path=/\n检测浏览器加载后保留 2 个',
    analysis:
      '第一项只看入口返回的响应头。浏览器会跟随跳转，后续页面也可能写入 Cookie。先检查跳转后的页面，别把两个数字相加当成三个 Cookie。',
    limit:
      '使用独立的检测浏览器，不读取你浏览器里的登录状态。服务端隐藏 Cookie 值。页面延迟写入、需要点击同意或登录后才能看到的记录可能不会出现。',
  },
  resources: [
    {
      title: 'MDN · HTTP Cookie 的使用',
      link: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies',
    },
    {
      title: 'Cloudflare · Cookie 的工作方式',
      link: 'https://www.cloudflare.com/learning/privacy/what-are-cookies/',
    },
    {
      title: 'OWASP · Cookie 属性说明',
      link: 'https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/06-Session_Management_Testing/02-Testing_for_Cookies_Attributes',
    },
    { title: 'RFC 6265 · HTTP 状态管理', link: 'https://tools.ietf.org/html/rfc6265' },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-cookies',
} satisfies Check;
