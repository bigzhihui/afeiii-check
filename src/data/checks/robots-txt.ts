import type { Check } from '.';

export default {
  title: 'robots.txt 抓取规则检测',
  categories: ['seo'],
  summary: '输入具体页面网址，查看 Googlebot 对该路径适用的规则和其他爬虫的访问限制。',
  description:
    '同一个站点的产品页可以开放抓取，筛选页却可能受限。请粘贴要核对的那一页。工具按它的协议和主机读取根目录的 robots.txt，再用路径和查询参数匹配规则。',
  use: '先看检测路径，再看命中的规则。遇到针对 Googlebot 的分组，会优先选用该分组。多条规则同时适用时比较匹配规则的具体程度，同等条件下允许规则优先。',
  example: {
    question: '同一个目录，为什么有一页可以抓取？',
    address: 'https://example.com/docs/start',
    output: 'User-agent: *\nDisallow: /docs/\nAllow: /docs/start$',
    analysis:
      '在这组示例中，/docs/start 命中更具体的允许规则。换成 /docs/other 就会受限。末尾的 $ 要求匹配到结尾，给 start 加上查询参数也可能改变结果。',
    limit:
      '这里只判断文件内的路径规则。允许抓取仍可能遇到登录要求、错误响应或 noindex。要确认 Google 是否已收录，请在 Search Console 检查对应网址。',
  },
  resources: [
    {
      title: 'Google · robots.txt 使用说明',
      link: 'https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec',
    },
    {
      title: 'Moz · 抓取规则入门',
      link: 'https://moz.com/learn/seo/robotstxt',
    },
    {
      title: 'RFC 9309 · 爬虫排除协议',
      link: 'https://datatracker.ietf.org/doc/rfc9309/',
    },
    {
      title: '维基百科 · robots.txt',
      link: 'https://en.wikipedia.org/wiki/Robots_exclusion_standard',
    },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-robots',
} satisfies Check;
