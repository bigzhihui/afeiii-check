import type { Check } from '.';

export default {
  title: '权威 DNS 服务器查询',
  categories: ['domain'],
  summary: '查找域名所属的 DNS 区域和 NS 主机名，列出名称服务器解析得到的 IPv4、IPv6 地址。',
  description:
    '迁移 DNS 托管后，在新面板修改了记录却迟迟看不到变化。可以先查业务域名归属的区域，确认应该在哪个面板维护它。',
  use: '从完整主机名开始查。子域没有独立的 NS 记录时，继续查上一级。把返回的名称服务器逐个与服务商给出的名单比较，顺序不同通常不影响判断。',
  example: {
    question: '查的是商店子域，为什么出现根域名？',
    address: 'shop.example.com',
    output: '所属 DNS 区域　example.com\n名称服务器　ns1.example.net\nIPv6　2001:db8::53',
    analysis:
      '示例里商店沿用 example.com 的 DNS 区域。要修改商店指向，应在这个区域里找 shop 记录。下方的 IPv6 属于名称服务器，不能拿它当作商店主机地址。',
    limit:
      '结果来自检测端的递归解析器，缓存可能尚未更新。没有逐台连接名称服务器验证同步情况。某台服务器地址查询失败时，仍会列出已查到的 NS 名称。',
  },
  resources: [
    {
      title: 'Cloudflare · NS 记录的用途',
      link: 'https://www.cloudflare.com/learning/dns/dns-records/dns-ns-record/',
    },
    {
      title: 'RFC 1035 · 名称服务器记录',
      link: 'https://www.rfc-editor.org/rfc/rfc1035.html#section-3.3.11',
    },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-dns-servers',
} satisfies Check;
