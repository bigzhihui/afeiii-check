import type { Check } from '.';

export default {
  title: '域名 CAA 证书签发策略查询',
  categories: ['security', 'domain'],
  summary: '查找主机名或上级域名的 CAA 记录，分别解释普通证书与通配符证书的签发限制。',
  description:
    '同一次续期中，普通证书和通配符证书可能使用不同的授权。申请 *.example.com 时，输入 example.com，再把申请平台提供的机构域名与结果逐项核对。',
  use: '先看在哪一级查到记录。普通证书看 issue，通配符证书优先看 issuewild，缺少它时再看 issue。iodef 记录的是报告渠道，不用拿它和机构名称比较。',
  example: {
    question: '普通证书能续期，通配符证书也能用同一家吗？',
    address: 'example.com',
    output: 'issue　ca.example\nissuewild　;',
    analysis:
      '普通证书列出了 ca.example，通配符一栏单独声明了空的机构名。按这组示例，通配符证书没有获得签发授权。先确认是否确实需要通配符，再核对策略。',
    limit:
      '按输入名称逐级查找，找到第一组记录就停止。工具展示公开记录和参数，不代替证书机构的完整校验，也不能证明目前的证书由哪家机构签发。',
  },
  resources: [
    { title: 'RFC 8659 · CAA 授权规则', link: 'https://datatracker.ietf.org/doc/html/rfc8659' },
    { title: 'Let’s Encrypt · CAA 配置说明', link: 'https://letsencrypt.org/docs/caa/' },
    { title: 'SSLMate · CAA 记录生成器', link: 'https://sslmate.com/caa/' },
    { title: 'MXToolbox · CAA 记录查询', link: 'https://mxtoolbox.com/CAALookup.aspx' },
    {
      title: '维基百科 · 证书机构授权',
      link: 'https://en.wikipedia.org/wiki/DNS_Certification_Authority_Authorization',
    },
  ],
} satisfies Check;
