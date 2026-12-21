import type { Check } from '.';

export default {
  title: 'DNS 记录查询',
  categories: ['domain', 'email'],
  summary: '按主机名查询 A、AAAA、CNAME、MX、NS 等记录，区分没有记录和查询失败。',
  description:
    '网站迁移后，根域名能打开，带 www 的地址却仍指向旧站。先分别查询这两个主机名。A 和 AAAA 对应两种地址，CNAME 则告诉你这个名称是否借用了另一个主机名。',
  use: '把结果和托管平台要求的记录逐项对照。若使用 CDN，看到边缘节点的地址也很常见。查邮箱时应输入邮件地址中 @ 后的域名，查看 MX 的目标和优先级。',
  example: {
    question: '为什么两次查到的地址不同？',
    address: 'www.example.com',
    output: 'www.example.com　CNAME　edge.example.net\nedge.example.net　A　192.0.2.18',
    analysis:
      '示例把两次查询放在一起。www 使用了别名，目标主机再解析到地址。若只修改根域名的 A 记录，www 的这条别名链可能完全不受影响。',
    limit:
      '结果来自检测服务当前使用的解析环境。查询失败时请稍后复查，别据此删除记录。本站要求域名可解析到公网地址，纯邮件域名或仅有 TXT 记录的名称可能无法检测。',
  },
  resources: [
    {
      title: 'Cloudflare · DNS 记录入门',
      link: 'https://www.cloudflare.com/learning/dns/dns-records/',
    },
    {
      title: '维基百科 · DNS 记录类型',
      link: 'https://en.wikipedia.org/wiki/List_of_DNS_record_types',
    },
    { title: 'RFC 1035 · 域名系统实现', link: 'https://tools.ietf.org/html/rfc1035' },
    {
      title: 'MxToolbox · DNS 查询',
      link: 'https://mxtoolbox.com/DNSLookup.aspx',
    },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-dns',
} satisfies Check;
