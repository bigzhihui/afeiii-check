import type { Check } from '.';

export default {
  title: 'HTTP 响应头查询',
  categories: ['server', 'security'],
  summary: '读取页面跳转后的最终网址、状态码和响应头，核对内容类型、缓存方式及 X-Robots-Tag。',
  description:
    '页面源码里找不到 noindex，下载文件却一直没有出现在搜索结果里。可以先把文件的公开链接填进来，查看服务器在发送文件时有没有附加索引指令。',
  use: '先核对最终网址，避免把登录页或错误页的响应头当成目标文件的配置。接着看 Content-Type 是否符合预期，再看 Cache-Control 和 ETag。排查收录时还要留意 X-Robots-Tag。',
  example: {
    question: '为什么 PDF 能打开，却声明不参与索引？',
    address: 'https://example.com/manual.pdf',
    output: '最终状态码　200\ncontent-type　application/pdf\nx-robots-tag　noindex',
    analysis:
      '200 表示这次请求成功，noindex 则是服务器随文件返回的索引指令。如果这份手册需要公开搜索，检查文件所在目录、反向代理和 CDN 的响应头设置。',
    limit:
      '展示检测端一次 GET 请求的最终响应。浏览器登录状态、语言、网络位置和缓存可能改变返回值。此工具隐藏 Set-Cookie 的值，仍保留属性供核对。',
  },
  resources: [
    {
      title: 'MDN · HTTP 标头',
      link: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers',
    },
    {
      title: 'RFC 9110 · HTTP 语义与字段',
      link: 'https://www.rfc-editor.org/rfc/rfc9110.html#section-5',
    },
    {
      title: '维基百科 · HTTP 标头列表',
      link: 'https://en.wikipedia.org/wiki/List_of_HTTP_header_fields',
    },
    {
      title: 'OWASP · 安全响应头项目',
      link: 'https://owasp.org/www-project-secure-headers/',
    },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-headers',
} satisfies Check;
