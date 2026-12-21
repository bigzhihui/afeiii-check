import type { Check } from '.';

export default {
  title: '域名 IP 地址查询',
  categories: ['domain'],
  summary: '输入完整主机名，查看检测服务本次解析得到的 IPv4 和 IPv6 地址。',
  description:
    '刚更换主机时，最容易查错的是域名本身。浏览器打开的是 www.example.com，就先查带 www 的名称，再单独查根域名。把两个结果分别与托管平台给出的配置对照。',
  use: '同一主机名可能返回多个地址。先区分 IPv4 和 IPv6，再比较同一类型里的值。若使用 CDN 或反向代理，看到的可能是接入节点，无法据此确定源服务器的位置。',
  example: {
    question: '手机和电脑为什么连到了不同地址？',
    address: 'www.example.com',
    output: 'IPv4　192.0.2.18\nIPv6　2001:db8::18',
    analysis:
      '示例里同一名称有两种地址。若电脑走 IPv4、手机走 IPv6，两边的连接目标就可能不同。可继续用 DNS 记录查询分别核对 A 和 AAAA，再检查两种网络下的访问表现。',
    limit:
      '只展示当前解析环境返回的公网地址并去重。缓存、网络出口和运营商都会影响结果。不会查询访客自己的 IP，也不会把直接输入的数字地址当成域名解析。',
  },
  resources: [
    {
      title: '了解 IP 地址与子网',
      link: 'https://www.digitalocean.com/community/tutorials/understanding-ip-addresses-subnets-and-cidr-notation-for-networking',
    },
    { title: '维基百科 · IP 地址', link: 'https://en.wikipedia.org/wiki/IP_address' },
    { title: 'RFC 791 · 网际协议', link: 'https://tools.ietf.org/html/rfc791' },
    { title: '公网地址查询参考', link: 'https://whatismyipaddress.com/' },
  ],
} satisfies Check;
