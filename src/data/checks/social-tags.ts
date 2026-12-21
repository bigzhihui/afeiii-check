import type { Check } from '.';

export default {
  title: '网页 SEO 与分享标签检测',
  categories: ['seo'],
  summary: '读取指定页面的标题、描述、规范网址、抓取指令和社交分享标签。',
  description:
    '分享文章时，聊天窗口里却显示网站首页的标题和配图，可以先查文章链接。检测会读取跳转后返回的原始 HTML，并分别列出网页标题、Open Graph 信息和 X 分享卡片配置。',
  use: '先核对最终页面，再看规范网址。若地址都正确，网页标题也对，只有分享标题不对，通常应先检查模板里的 og:title。改完后可用分享平台的调试入口复查，旧预览可能仍在缓存中。',
  example: {
    question: '文章配图为什么用成了站点标志？',
    address: 'https://example.com/posts/spring',
    output:
      '页面标题　春天的骑行路线\nog:title　春天的骑行路线\nog:image　https://example.com/logo.png',
    analysis:
      '这篇文章的标题已单独设置，图片仍指向站点标志。检查文章封面是否传给分享模板，再打开预览图链接核对图片内容。',
    limit:
      '通用和 Googlebot 标签中只要有 noindex 或 none，Googlebot 就会按禁止索引处理。另请核对响应头里的 X-Robots-Tag。检测不会运行页面脚本。若标签通过 JavaScript 添加，浏览器开发者工具和这里看到的内容可能不同。canonical 是页面声明的首选网址，搜索引擎最终采用哪个地址还需查索引报告。',
  },
  resources: [
    { title: '分享预览检查工具', link: 'https://socialsharepreview.com/' },
    {
      title: 'CSS-Tricks · 社交元标签指南',
      link: 'https://css-tricks.com/essential-meta-tags-social-media/',
    },
    { title: 'web.dev · HTML 元数据', link: 'https://web.dev/learn/html/metadata/' },
    { title: 'Open Graph 协议', link: 'https://ogp.me/' },
    {
      title: 'Twitter 卡片说明（存档）',
      link: 'https://web.archive.org/web/20250119104329/https://developer.x.com/en/docs/x-for-websites/cards/overview/abouts-cards',
    },
    {
      title: 'Facebook 分享标签文档',
      link: 'https://developers.facebook.com/docs/sharing/webmasters',
    },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-social',
} satisfies Check;
