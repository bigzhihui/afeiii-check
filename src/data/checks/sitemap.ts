import type { Check } from '.';

export default {
  title: 'XML 站点地图检测',
  categories: ['seo'],
  summary: '从网站入口查找 sitemap，展开子地图并查看网址条目、更新时间和读取范围。',
  description:
    '输入网站地址后，工具先尝试根目录的 /sitemap.xml。默认文件无法解析时，再查 robots.txt 中的 Sitemap 声明。输入文章链接也只会检查该站点的地图。',
  use: '先展开来源，确认读到的是你提交的那份地图。再抽查一篇新文章的完整网址，对照页面的规范网址。发现条目偏少时，先看是否有子地图读取失败或达到上限。',
  example: {
    question: '地图里有 80 条，为什么只看到 50 行？',
    address: 'https://example.com/',
    output: 'articles.xml　60 条\npages.xml　20 条\n本次读取的网址条目　80',
    analysis:
      '示例中的两个子文件合计提供 80 条记录。结果列表每次展示 50 条，点“显示更多网址”可以继续查看。重复网址也会计数，不能把 80 当成已收录的页面数。',
    limit:
      '支持 XML 和 gzip 压缩地图，单个文件和解压后内容均限 2 MiB。仅统计完整的 HTTP 或 HTTPS 网址。超时会保留已读取的结果。默认入口之外最多再尝试 25 份文件，子地图最多向下展开 3 层，最多返回 5,000 条。达到限制或部分读取失败时，结果可能不完整。这些是本站的读取限制。',
  },
  resources: [
    {
      title: 'Google · 站点地图简介',
      link: 'https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview',
    },
    { title: '站点地图 XML 协议', link: 'https://www.sitemaps.org/protocol.html' },
    {
      title: 'XML 站点地图使用教程',
      link: 'https://www.conductor.com/academy/xml-sitemap/',
    },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-pages',
} satisfies Check;
