export interface Category {
  label: string;
  icon: string;
  title: string;
  description: string;
  keywords: string;
  heading: [string, string];
  tagline: string;
  input: string;
  placeholder: string;
}

const all = {
  security: {
    label: '网站安全',
    icon: 'shield',
    title: 'HTTPS 上线检查与网站安全配置核对',
    description:
      '上线或续签证书后，按主机和页面核对证书覆盖、CAA 授权、HSTS、安全响应头、Cookie 属性和安全联系文件。',
    keywords: 'HTTPS 上线检查,证书续签,安全响应头,HSTS',
    heading: ['HTTPS 上线', '检查'],
    tagline: '证书刚换好，浏览器访问首页正常。旧入口、登录页和其他子域也用了预期的配置吗？',
    input: '输入要复查的公开页面网址',
    placeholder: 'example.com/login',
  },
  seo: {
    label: '搜索优化',
    icon: 'search',
    title: '网页收录排查与 SEO 抓取检查',
    description:
      '从未收录的具体网址出发，核对跳转、robots.txt、页面索引指令和规范网址，再从站点地图与站内链接检查发现路径。',
    keywords: '网页未收录,搜索抓取,规范网址,站点地图,内链',
    heading: ['网页收录', '排查'],
    tagline:
      '新文章已经发布，搜索结果里却只看得到首页。先确认搜索引擎能从哪里发现文章，再核对文章实际返回的内容。',
    input: '输入尚未收录的完整页面网址',
    placeholder: 'example.com/post',
  },
  server: {
    label: '网站服务',
    icon: 'server',
    title: '网站打不开？检查 HTTPS 连接与 HTTP 响应',
    description:
      '区分证书连接失败、HTTP 错误和内容返回异常。对照首次响应与最终响应头，定位网站打不开、打开错页的原因。',
    keywords: '网站打不开,HTTP 错误,证书连接,响应内容类型',
    heading: ['网站访问', '故障排查'],
    tagline:
      '同一个域名下，有的页面能打开，有的却报错。把出问题的地址和正常页面分开测，先确定请求停在哪一步。',
    input: '输入打不开或返回异常的页面网址',
    placeholder: 'example.com/help',
  },
  domain: {
    label: '域名与 DNS',
    icon: 'globe',
    title: '域名迁移与 DNS 解析核对',
    description:
      '换主机或更换 DNS 服务商时，核对权威区域、主机记录和实际解析地址，再确认验证文本与证书签发授权是否一起迁移。',
    keywords: '域名迁移,DNS 托管,解析不一致,名称服务器',
    heading: ['域名迁移与', 'DNS 核对'],
    tagline:
      '改了记录，访问时却还是旧站。先查这个名字由谁管理，再看它指向哪里。根域名和 www 要分别核对。',
    input: '输入迁移的域名，保留实际使用的子域',
    placeholder: 'www.example.com',
  },
  email: {
    label: '邮件配置',
    icon: 'envelope',
    title: '企业邮箱收发异常与域名配置排查',
    description:
      '从收不到邮件、发信退回或域名验证未通过三种情况入手，核对 MX 路由、邮件身份验证和服务商要求的 TXT 文本。',
    keywords: '邮箱收不到邮件,发信退回,邮件域名验证,MX 记录',
    heading: ['邮箱收发', '异常排查'],
    tagline:
      '能收信却发不出去，和外部邮件送不进来，要查的记录不同。先分清方向，再对照服务商的设置。',
    input: '只填邮箱 @ 后面的域名',
    placeholder: 'example.com',
  },
  performance: {
    label: '响应与耗时',
    icon: 'gauge',
    title: '网站打开慢？分析跳转次数与首次响应耗时',
    description:
      '比较入口和最终页面的响应时间，分清多次跳转、连接建立、等待首字节与正文下载造成的延迟。',
    keywords: '网站打开慢,首字节等待,跳转耗时,响应时间',
    heading: ['网站访问', '耗时分析'],
    tagline:
      '短链接点开很慢，直接打开文章却很快。先找出两个入口分别经过哪些地址，再把每一跳的时间拆开看。',
    input: '输入访问时使用的原始链接，保留 HTTP 或 HTTPS',
    placeholder: 'http://example.com/go',
  },
  privacy: {
    label: '隐私配置',
    icon: 'fingerprint',
    title: '网站首次访问隐私检查与 Cookie 留存核对',
    description:
      '对比首次响应和检测浏览器加载后保留的 Cookie，按名称、域名和路径核对访客在未登录时看到的设置与隐私说明。',
    keywords: '首次访问隐私检查,访客 Cookie,登录前 Cookie,隐私说明核对',
    heading: ['首次访问', '隐私检查'],
    tagline:
      '隐私说明写了哪些用途，访客刚打开页面时又留下了什么？先记下未登录时的情况，再单独验证用户做出选择后的变化。',
    input: '输入访客第一次打开的公开网址',
    placeholder: 'example.com/start',
  },
} satisfies Record<string, Category>;

export type CategoryId = keyof typeof all;

export const categories: Record<CategoryId, Category> = all;

export const categoryIds = Object.keys(all) as CategoryId[];

export const toolName = (category: CategoryId): string => all[category].heading.join('');

export const isCategory = (value: string): value is CategoryId =>
  (categoryIds as string[]).includes(value);
