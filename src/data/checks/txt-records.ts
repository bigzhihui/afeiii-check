import type { Check } from '.';

export default {
  title: '域名 TXT 记录查询',
  categories: ['domain', 'email'],
  summary: '按完整主机名读取 DNS TXT 记录，保留重复前缀、等号和分段拼接后的完整文本。',
  description:
    '给网站做域名验证时，管理后台已经保存了记录，验证按钮却仍提示找不到。先确认服务商要求把文本放在根域名还是指定子域，再查那个名字。',
  use: '一条 TXT 记录可能分成几段传输。工具将同一条记录的分段拼回去，分别列出不同记录。比对验证文本时，从第一个字符看到最后一个等号。',
  example: {
    question: '能看到两条验证记录，应该核对哪一条？',
    address: 'example.com',
    output: '记录 1　site-verification=old\n记录 2　site-verification=new==',
    analysis:
      '假设平台本次给出的值是 new==，就核对第二条的完整内容。相同前缀可以对应不同用途，删旧记录前应先查清它属于哪个账号或服务。',
    limit:
      '仅查询输入的名称，不向上查找父域。结果受 DNS 缓存影响。本站还要求该名称能解析到公网地址，仅有 TXT 的验证子域可能无法查询。',
  },
  resources: [
    {
      title: 'Cloudflare · DNS TXT 记录',
      link: 'https://www.cloudflare.com/learning/dns/dns-records/dns-txt-record/',
    },
    { title: '维基百科 · TXT 记录', link: 'https://en.wikipedia.org/wiki/TXT_record' },
    {
      title: 'RFC 1464 · 用 TXT 保存属性',
      link: 'https://datatracker.ietf.org/doc/html/rfc1464',
    },
    {
      title: 'MXToolbox · TXT 记录查询',
      link: 'https://mxtoolbox.com/TXTLookup.aspx',
    },
  ],
  screenshot: 'https://pixelflare.cc/alicia/web-check/wc-txt-records',
} satisfies Check;
