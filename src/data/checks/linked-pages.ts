import type { Check } from '.';

export default {
  title: '网页内链与外链检查',
  categories: ['seo'],
  summary: '统计指定页面原始 HTML 中的网页链接，按最终主机名分组，区分出现次数和去重后的目标数。',
  description:
    '导航、正文、页脚都可能链接到同一篇文章。要知道读者能从这页直接抵达多少个不同地址，先查这页的完整网址，再展开站内链接列表。',
  use: '相对链接按跳转后的地址和页面声明的 base 解析。结果按主机名分组，子域名单独计算。去重时保留查询参数，忽略井号后的片段。只指向本页锚点的链接不计入。',
  example: {
    question: '三个链接为什么只指向两个页面？',
    address: 'https://example.com/docs/start',
    output: '/help#install\n/help#update\n//blog.example.com/news',
    analysis:
      '前两条都落在 example.com 的 /help 页面。第三条指向 blog.example.com，按不同主机归到外链。因此共出现 3 次，站内、站外各有 1 个目标。',
    limit:
      '只读取原始 HTML 中带 href 的 a 标签，不运行脚本，也不会逐个打开链接。结果为零时先检查链接是否依赖脚本生成。链接是否有效需要另行核对。',
  },
  resources: [
    {
      title: 'MDN · 页面基础网址',
      link: 'https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Elements/base',
    },
    { title: 'W3C · 链接检查工具', link: 'https://validator.w3.org/checklink' },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-links',
} satisfies Check;
