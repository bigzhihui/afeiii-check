import type { Check } from '.';

export default {
  title: 'security.txt 安全联系信息检查',
  categories: ['security'],
  summary: '读取网站公开的 security.txt，核对文件位置、联系方式、到期时间及签名标记。',
  description:
    '网站换了工单系统，旧的安全报告邮箱可能还留在公开文件里。输入网站域名，先看实际读到的文件地址，再对照当前负责收件的渠道。',
  use: '先查 HTTPS 的 /.well-known/security.txt，必要时再查旧路径 /security.txt。逐条查看 Contact，核对 Expires 的时间和时区。若显示跳转后的地址，也要确认地址归属。',
  example: {
    question: '两条 Contact 和一个到期时间该怎么读？',
    address: 'www.example.com',
    output:
      'Contact: mailto:security@example.com\nContact: https://example.com/report\nExpires: 2030-06-30T12:00:00Z',
    analysis:
      '文件同时列出了邮件和表单两种渠道。末尾的 Z 表示 UTC，示例换算成北京时间是 6 月 30 日 20 点。到期前应重新确认两种渠道是否仍有人处理。',
    limit:
      '只读取公开文本，不发送邮件、不提交表单。签名标记仅说明文件里有相应文本，未验证签名真伪。验证页、访问受限和查询失败会单独提示。',
  },
  resources: [
    { title: 'securitytxt.org · 文件格式介绍', link: 'https://securitytxt.org/' },
    {
      title: 'RFC 9116 · 安全联系文件规范',
      link: 'https://datatracker.ietf.org/doc/html/rfc9116',
    },
    { title: 'RFC 9116 · 版本记录', link: 'https://datatracker.ietf.org/doc/rfc9116/' },
    {
      title: '维基百科 · security.txt',
      link: 'https://en.wikipedia.org/wiki/Security.txt',
    },
    {
      title: 'Cloudflare · 公开文件示例',
      link: 'https://www.cloudflare.com/.well-known/security.txt',
    },
    {
      title: 'Pieter Bakker · 创建 security.txt',
      link: 'https://pieterbakker.com/implementing-security-txt/',
    },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-securitytxt',
} satisfies Check;
