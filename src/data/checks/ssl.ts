import type { Check } from '.';

export default {
  title: 'SSL 证书检测',
  categories: ['server', 'security'],
  summary: '查看当前主机返回的证书、签发机构、域名覆盖范围、证书链和剩余有效期。',
  description:
    '证书刚续期，访问网站却仍有到期警告。用浏览器实际访问的主机名检测，记下到期日期和证书指纹，再查另一个入口。根域名和 www 可能经过不同的服务器。',
  use: '先看验证结果和备用域名，再看剩余时间。证书尚未到期也可能不覆盖当前域名。若主机名正确但验证失败，再核对服务端提供的中间证书和访问入口使用的证书版本。',
  example: {
    question: '有效期有 90 天，为什么现在就要续期？',
    address: 'www.example.com',
    output: '证书总有效期　90 天\n距离到期　3 天\n备用域名　www.example.com',
    analysis:
      '90 天是这张证书从生效到截止的总时长。剩下 3 天时，应检查自动续期任务和证书部署。更新后对照新旧指纹，确认访问入口已经切换。',
    limit:
      '检测读取本次 TLS 连接获得的证书。不同 CDN 节点和客户端的信任环境可能不同。连接失败时没有足够信息判断是否过期。',
  },
  resources: [
    {
      title: '维基百科 · 传输层安全协议',
      link: 'https://en.wikipedia.org/wiki/Transport_Layer_Security',
    },
    {
      title: 'Cloudflare · SSL 入门',
      link: 'https://www.cloudflare.com/learning/ssl/what-is-ssl/',
    },
    { title: 'RFC 8446 · TLS 1.3 协议规范', link: 'https://tools.ietf.org/html/rfc8446' },
    { title: 'SSL 证书核对工具', link: 'https://www.sslshopper.com/ssl-checker.html' },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-ssl',
} satisfies Check;
