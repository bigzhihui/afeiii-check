import type { Check } from '.';

export default {
  title: '网站响应状态与耗时检测',
  categories: ['server', 'performance'],
  summary: '查看指定网址第一次响应的 HTTP 状态码，以及解析、连接、握手、等待和下载分别用了多久。',
  description:
    '遇到“首页能打开，文章打不开”，先把文章的完整链接贴进来。检测端会建立一次新连接，等待这个地址的首个 HTTP 响应，并计时到响应体接收完毕。',
  use: '先看状态码。收到 404 时可以检查文章是否迁移，收到 503 时可以对照服务维护时间。若是 200 但感觉很慢，比较等待首字节和下载两项，再决定先查服务端处理还是页面体积。',
  example: {
    question: '不到半秒就收到 404，网站宕机了吗？',
    address: 'https://example.com/news/old',
    output:
      'HTTP 404　未找到该页面\nDNS 18 ms　TCP 32 ms　TLS 55 ms\n等待首字节 260 ms　下载 15 ms　总计 380 ms',
    analysis:
      '这次连接成功，服务器也返回了内容，只是请求的路径没有对应页面。先查旧文章链接和迁移规则，再测首页。两次都能收到响应时，单看这条 404 不能判断整站离线。',
    limit:
      '只计首次响应，不跟随跳转，也不加载图片、脚本或字体。遇到 301 或 302，可继续查跳转链。网络位置与缓存会影响单次结果。',
  },
  resources: [
    {
      title: 'MDN · HTTP 响应状态码',
      link: 'https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Status',
    },
    { title: 'RFC 9110 · HTTP 语义', link: 'https://www.rfc-editor.org/rfc/rfc9110.html' },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-status',
} satisfies Check;
