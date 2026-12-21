import type { Check } from '.';

export default {
  title: '邮件域名配置检查',
  categories: ['email'],
  summary: '查询域名的 MX、SPF、DKIM 和 DMARC 公开记录，核对收件入口、发件授权和策略来源。',
  description:
    '公司邮箱能收信，发出的通知邮件却经常被退回。先把发件地址中 @ 后面的域名填进来。MX 主要说明收件入口，排查发信还要结合退信提示、发件服务和身份验证结果。',
  use: '先确认查询的是根域名还是发信子域。若结果标明 DMARC 策略来自其他域名，核对实际记录位置。查看 DKIM 时留意选择器查询是否完整，再和一封已发送邮件的签名对照。',
  example: {
    question: '没有命中常见 DKIM 选择器，邮件就没签名吗？',
    address: 'news.example.com',
    output: 'DKIM　常见项未命中\n邮件签名示例　d=news.example.com; s=spring',
    analysis:
      '示例里，签名域名是 news.example.com，选择器是 spring。若邮件服务商用了自定义名称，常见项里就可能查不到。可在服务商后台对照这两个字段，无需上传邮件或粘贴签名全文。',
    limit:
      '仅核对公开记录，不发送测试邮件。DKIM 只尝试预设名称，DMARC 只对照当前域和可注册域。本站要求输入域名能解析到公网地址，只有邮件记录的域名可能无法查询。',
  },
  resources: [
    {
      title: 'Cloudflare · 邮件身份验证入门',
      link: 'https://www.cloudflare.com/learning/email-security/dmarc-dkim-spf/',
    },
    {
      title: 'EasyDMARC · 域名配置参考',
      link: 'https://easydmarc.com/tools/domain-scanner',
    },
    { title: 'MXToolbox · 邮件记录查询', link: 'https://mxtoolbox.com/' },
    { title: 'RFC 7208 · SPF 发件授权', link: 'https://datatracker.ietf.org/doc/html/rfc7208' },
    { title: 'RFC 6376 · DKIM 邮件签名', link: 'https://datatracker.ietf.org/doc/html/rfc6376' },
    { title: 'RFC 9989 · DMARC 域名策略', link: 'https://www.rfc-editor.org/rfc/rfc9989.html' },
    { title: 'BIMI 品牌标志规范', link: 'https://bimigroup.org/' },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-email',
} satisfies Check;
