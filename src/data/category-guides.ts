import type { CategoryId } from './categories';
import type { CheckId } from './checks';

interface Guide {
  scope: string;
  question: string;
  steps: [tool: CheckId | null, heading: string, explanation: string][];
  example: {
    title: string;
    observation: string;
    explanation: string;
    followUp: [tool: CheckId, label: string];
  };
  related: [category: CategoryId, reason: string][];
}

// Only used by the static landing pages. The report uses the membership of each check.
export const guides: Record<CategoryId, Guide> = {
  security: {
    scope:
      '证书和签发授权按主机核对。首次 HTTPS 响应与跳转后的页面可能来自不同主机，请留意结果中的地址。',
    question: '换证或启用 HTTPS 后，哪些位置要复查？',
    steps: [
      [
        'ssl',
        '新证书覆盖了实际入口吗？',
        '核对证书里的主机名和到期时间。example.com 与 www.example.com 可能分别接入了不同的证书。',
      ],
      [
        'caa-records',
        '下一次续签还能用原机构吗？',
        '先确定申请的是普通证书还是通配符证书，再看相应的授权记录。当前证书能用，仍需单独核对续签配置。',
      ],
      [
        'hsts',
        '旧入口有没有发出 HTTPS 声明？',
        '看首次 HTTPS 响应的有效秒数。若准备让策略覆盖子域名，先逐一确认仍在使用的子域能正常提供 HTTPS。',
      ],
      [
        'http-security',
        '页面策略是否处于执行状态？',
        '把正式内容安全策略与仅报告策略分开看。若拿到错误页，换一个正常返回的页面再做比较。',
      ],
      [
        'headers',
        '这些声明来自哪个页面？',
        '查看最终网址和状态码，再对照代理层与应用配置，避免把统一登录页的响应头当成业务页的设置。',
      ],
      [
        'cookies',
        '登录入口如何设置会话？',
        '按名称找到负责会话的 Cookie，核对 Secure、HttpOnly 和 SameSite。语言偏好与登录会话的用途可能不同。',
      ],
      [
        'security-txt',
        '谁能收到外部反馈？',
        '确认公开联系文件指向仍有人维护的邮箱或工单入口，并在文件到期前复查一次。',
      ],
    ],
    example: {
      title: '新站已启用 HSTS，旧域名仍显示未返回',
      observation:
        'https://old.example.com 首次返回 301，最终页面在 www.example.com，只有后者带有 HSTS。',
      explanation:
        '这两项结果对应不同主机。分别查两个 HTTPS 地址，再确认旧站的跳转响应由哪个服务发出。',
      followUp: ['redirects', '沿跳转链确认入口和终点'],
    },
    related: [
      ['server', '证书报错或页面打不开'],
      ['privacy', '核对访客打开页面后留下的 Cookie'],
    ],
  },
  seo: {
    scope:
      '站点地图从网站根目录查找。页面标签和链接取自返回的 HTML，实际收录状态还需在 Google Search Console 中核对。',
    question: '从发现网址到选择规范页，哪里出了问题？',
    steps: [
      [
        'sitemap',
        '站点地图列出的是哪一个版本？',
        '找一条新发布的文章链接，对比协议、主机名和末尾斜杠。若只看到地图索引，继续核对包含文章的子地图。',
      ],
      [
        'linked-pages',
        '从栏目页能走到这篇文章吗？',
        '单独输入文章的上级栏目页，查看站内链接里有没有文章地址。直接查文章本身看到的是它指向的其他页面。',
      ],
      [
        'redirects',
        '旧链接最终落在哪里？',
        '确认旧文章地址最终打开对应的新文章。若许多旧链接都跳回首页，先检查迁移规则。',
      ],
      [
        'robots-txt',
        '爬虫能读取目标路径吗？',
        '用文章完整路径核对抓取规则，特别留意与目录规则相交的例外路径。允许抓取只说明可以继续检查。',
      ],
      [
        'social-tags',
        '页面希望哪个网址参与索引？',
        '对比最终地址、canonical 和 robots 标签。确认文章没有沿用首页的规范网址或测试环境的 noindex。',
      ],
      [
        null,
        '在 Search Console 里核对同一个地址',
        '用网址检查查看上次抓取时间、索引状态和 Google 选择的规范网址。若模板刚改过，先对照上次抓取时间，再判断报告是否反映了本次修改。',
      ],
    ],
    example: {
      title: '文章的规范网址都指向首页',
      observation:
        '地图列出了 /posts/one 和 /posts/two。两篇文章都能打开，源码中的 canonical 却都指向 /。',
      explanation:
        '先查文章模板如何生成规范网址，修正后再对照地图和栏目链接。若页面标签没有异常，还要看服务器有没有额外返回索引指令。',
      followUp: ['headers', '检查响应头里的 X-Robots-Tag'],
    },
    related: [
      ['server', '抓取时出现 404 或 5xx'],
      ['performance', '文章打开前经历了多次跳转'],
    ],
  },
  server: {
    scope:
      '状态检测停在第一跳，响应头跟随跳转到最终页面。证书按输入的主机名检查，即使原始入口用的是 HTTP。',
    question: '请求在哪一步没有得到预期结果？',
    steps: [
      [
        'status',
        '服务器有没有返回状态码？',
        '若收到 404，先核对路径和路由。若是 503，对照服务维护和上游状态。只有连接没有完成时，才会缺少 HTTP 状态码。',
      ],
      [
        'ssl',
        'HTTPS 连接在哪个域名上出错？',
        '核对浏览器地址栏里的主机名、证书覆盖范围和有效期。如果发生了跨域跳转，还要单独检查新主机。',
      ],
      [
        'headers',
        '返回的是预期文件吗？',
        '对比最终网址、Content-Type 和缓存信息。下载地址若返回 text/html，打开最终地址确认是否为登录页或提示页。',
      ],
    ],
    example: {
      title: '下载手册显示成功，打开却是网页',
      observation:
        '访问 /manual.pdf 先收到 302。最终地址为 /login，状态码 200，内容类型为 text/html。',
      explanation:
        '请求成功到达了登录页。先确认文件是否应该允许匿名访问，再核对登录跳转和文件路径。仅看最终的 200 会漏掉这个变化。',
      followUp: ['redirects', '查清哪一步转到了登录页'],
    },
    related: [
      ['domain', '只有部分域名能打开'],
      ['performance', '内容正确，但要等很久'],
    ],
  },
  domain: {
    scope:
      '只使用网址中的主机名。本站要求目标能解析到公网地址，仅设置 TXT 或 MX 的名称可能无法在这里查询。',
    question: '迁移后，先查哪一层记录？',
    steps: [
      [
        'dns-server',
        '现在由哪个区域管理？',
        '把查到的 NS 主机名与新平台分配的名单对照。子域如果独立托管，要到对应的子区域改记录。',
      ],
      [
        'dns',
        '业务名称指向哪里？',
        '根域名与 www 分开查，分别核对 A、AAAA 和 CNAME。只改了 IPv4 时，使用 IPv6 的设备仍可能访问旧地址。',
      ],
      [
        'get-ip',
        '当前解析器实际返回了哪些地址？',
        '把两种地址按类型与托管平台的预期结果比较。使用 CDN 时，解析到接入节点很常见。',
      ],
      [
        'txt-records',
        '域名验证文本也搬过来了吗？',
        '对照迁移前保留的记录清单，逐条核对验证前缀与完整文本，尤其留意同一个名字下的多条记录。',
      ],
      [
        'caa-records',
        '签发授权来自本级还是上级？',
        '迁移时要看授权记录的实际位置。如果子域新增了自己的 CAA，记得重新核对普通与通配符证书的签发机构。',
      ],
    ],
    example: {
      title: '新平台已经改好，商店却还在旧站',
      observation:
        'example.com 的 NS 已换到新平台。shop.example.com 查到的所属区域却是 shop.example.com，仍指向旧服务商。',
      explanation:
        '商店使用独立的子区域。先核实是否保留了这项委派，再决定在哪个面板更新商店记录。解析符合预期后，再查实际返回的网页。',
      followUp: ['status', '复查商店网址返回的状态码'],
    },
    related: [
      ['email', '换 DNS 后公司邮箱收发异常'],
      ['server', '已经指向新地址，页面仍然报错'],
    ],
  },
  email: {
    scope:
      '只查公开配置，不发送测试邮件。若邮箱域名仅有邮件记录、没有公网地址，请直接在 DNS 托管面板核对。',
    question: '收信、发信和验证，各看什么？',
    steps: [
      [
        'dns',
        '外部邮件进不了公司邮箱',
        '查询收件地址中 @ 后的域名。把 MX 的目标和优先级同邮箱服务商的清单对照，留意换服务商时遗留的旧入口。',
      ],
      [
        'mail-config',
        '发出的通知被退回',
        '先看退信中提到的发信域和身份验证结果，再对照 SPF、DKIM 与 DMARC。常见 DKIM 选择器未命中时，回到邮件签名核对实际名称。',
      ],
      [
        'txt-records',
        '邮箱后台提示域名未验证',
        '确认平台要求填写的是根域名还是指定子域。逐字符核对验证文本，别用另一个邮箱账号留下的同名前缀替代。',
      ],
    ],
    example: {
      title: '员工邮件正常，订单通知却被退回',
      observation:
        '员工使用 name@example.com，订单系统使用 order@news.example.com。管理员只查过 example.com。',
      explanation:
        '两套系统可能走不同的发信服务。再查 news.example.com，结合退信和邮件头确认实际签名域与策略来源。若子域单独托管，先找到可修改它的 DNS 面板。',
      followUp: ['dns-server', '确定发信子域由哪个区域管理'],
    },
    related: [
      ['domain', '迁移后找不到旧的邮件记录'],
      ['server', '邮件能收到，里面的验证链接却打不开'],
    ],
  },
  performance: {
    scope:
      '每个地址单独计时。检测不会加载网页里的图片、脚本和字体，无法据此推断浏览器何时完成渲染。',
    question: '慢在去往页面的路上，还是页面本身？',
    steps: [
      [
        'redirects',
        '先数到达正文前的跳转',
        '从实际分享出去的链接开始。记录 HTTP 到 HTTPS、域名切换和旧路径迁移分别发生在哪一跳，找出可以直接指向终点的入口。',
      ],
      [
        'status',
        '再单测每个地址的时间',
        '把入口和终点分别填入状态工具。连接阶段耗时高时换网络复查，等待首字节较长时对照服务日志，下载较慢时再核对响应体积。',
      ],
    ],
    example: {
      title: '入口只花了 80 毫秒，为什么还要等？',
      observation:
        '短链接在 80 毫秒后返回 302。单独测最终文章，等待首字节用了 1300 毫秒，下载正文用了 40 毫秒。',
      explanation:
        '第一次测到的只是跳转响应。这组数据里文章等待明显更长，可以先核对缓存命中与后端处理时间。两次请求各自建立连接，不宜直接相加当作用户等待时间。',
      followUp: ['headers', '核对最终页面的缓存响应头'],
    },
    related: [
      ['server', '慢请求同时返回 5xx'],
      ['seo', '希望减少爬虫经过的旧地址'],
    ],
  },
  privacy: {
    scope:
      '本分类只运行 Cookie 检查。检测端使用独立浏览器，不读取你的登录状态，也不会代替访客点击同意或拒绝。',
    question: '怎样核对首次访问与后续选择？',
    steps: [
      [
        'cookies',
        '先留一份未登录时的对照',
        '分别检测首页和用户实际落地的活动页，记下首次响应写入的名称，再看浏览器加载后保留了哪些。按名称、Domain 和 Path 对照，避免把同名但不同路径的记录合并。',
      ],
      [
        null,
        '只选择必要项后，还有哪些变化？',
        '在新的浏览器会话中打开同一页，先记录选择前的 Cookie，再拒绝可选项并刷新。保留偏好设置本身也可能需要一条记录，先核对用途再判断。',
      ],
      [
        null,
        '同意后新增了什么？',
        '换一个没有旧选择记录的会话，按同样的访问顺序选择同意。把新增名称、作用域和有效期与拒绝时的结果并排比较，再核对隐私说明是否解释了差异。',
      ],
    ],
    example: {
      title: '首次响应没有写入，浏览器却留了两条',
      observation:
        '活动入口返回 302，首个响应没有 Set-Cookie。跳转结束后，检测浏览器保留了 lang 和 campaign 两个名称。',
      explanation:
        '先查跳转终点的响应头，再核对加载时执行的脚本。若直接打开终点只出现 lang，就要回头检查中途经过的页面。只凭名称和数量无法判断是否合规。',
      followUp: ['redirects', '查出活动入口经过了哪些地址'],
    },
    related: [
      ['security', '复查会话属性和 HTTPS 配置'],
      ['server', '匿名访问出现意外的登录页'],
    ],
  },
};
