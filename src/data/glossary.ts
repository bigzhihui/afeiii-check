import type { CheckId } from '@/data/checks';

// A term's meaning, with optional wording that replaces it when a row passes or fails
export interface Term {
  title: string;
  check?: CheckId;
  definition: string;
  pass?: string;
  fail?: string;
}

const certificates = {
  'certificate-authority': {
    title: '证书颁发机构（CA）',
    check: 'ssl',
    definition: '签发证书的机构。证书链里直接给站点签名的可能是中间机构。',
  },
  'certificate-trust': {
    title: '证书信任',
    check: 'ssl',
    definition: '检测端会核对主机名、有效期以及证书链能否连接到受信任的根证书。',
  },
  'certificate-expiry': {
    title: '到期时间',
    check: 'ssl',
    definition: '证书在这个时间点后失效。续期后还需确认对外提供服务的入口已经使用新证书。',
  },
  'subject-alternative-names': {
    title: '备用域名（SAN）',
    check: 'ssl',
    definition: '证书声明覆盖的名称列表。*.example.com 可匹配 www.example.com，但不包含根域名 example.com。',
  },
  'certificate-fingerprint': {
    title: '证书指纹',
    check: 'ssl',
    definition: '从证书内容计算出的标识，可用于比对不同入口提供的是否为同一张证书。',
  },
  'certificate-transparency': {
    title: 'Certificate Transparency',
    check: 'tls-security-audit',
    definition:
      'Public logs of every certificate issued, so one issued by mistake or by an attacker gets noticed.',
    fail: 'Chrome and Safari require proof a certificate was logged, so they may refuse this one.',
  },
  caa: {
    title: '证书机构授权（CAA）',
    check: 'caa-records',
    definition: '域名所有者用 DNS 声明证书签发权限。issue 和 issuewild 分别涉及普通与通配符申请，iodef 用于接收报告。',
  },
} satisfies Record<string, Term>;

const tls = {
  https: {
    title: 'HTTPS',
    check: 'tls-connection',
    definition:
      "The secure version of HTTP. It sends pages over an encrypted connection, so others on the network can't read or change them.",
  },
  tls: {
    title: 'TLS and SSL',
    check: 'tls-connection',
    definition:
      'The encryption behind HTTPS. SSL was the version before it, retired years ago, but the name lives on in "SSL certificate".',
  },
  handshake: {
    title: 'TLS Handshake',
    check: 'tls-connection',
    definition:
      'The first few messages of a secure connection, where the browser and server agree on settings, swap keys and check the certificate.',
  },
  'cipher-suite': {
    title: 'Cipher Suite',
    check: 'tls-connection',
    definition:
      'The mix of algorithms used to encrypt and protect a connection, agreed during the handshake. Older suites have known weaknesses.',
  },
  'tls-version': {
    title: 'TLS Version',
    check: 'tls-connection',
    definition:
      'The version of TLS the connection used. Newer versions are faster and drop weaker encryption.',
    pass: 'TLS 1.3 is the newest version, with the fastest and strongest handshake.',
    fail: "This isn't the newest version. TLS 1.3 is faster, and TLS 1.0 and 1.1 have known weaknesses.",
  },
  'tls-1-3': {
    title: 'TLS 1.3',
    check: 'tls-connection',
    definition: 'The newest version of TLS, with a faster handshake and only strong encryption.',
    fail: 'Without it, visitors miss out on faster and more secure connections.',
  },
  'legacy-tls': {
    title: 'TLS 1.0 and 1.1',
    check: 'tls-connection',
    definition:
      'Old versions of TLS with known weaknesses, which every major browser dropped in 2020.',
    pass: "Disabled, so connections can't be pushed down to these weaker versions.",
    fail: 'Still enabled, which leaves room for downgrade attacks. Turn them off.',
  },
  'ssl-labs-grade': {
    title: 'SSL Labs Grade',
    check: 'tls-security-audit',
    definition: "Qualys SSL Labs' overall rating of a server's HTTPS setup, from A+ down to F.",
    fail: 'Below an A, so part of the HTTPS setup is worth fixing.',
  },
  'forward-secrecy': {
    title: 'Forward Secrecy',
    check: 'tls-connection',
    definition:
      "Each connection gets its own temporary key, so a stolen server key can't decrypt past traffic.",
    fail: "If the server's private key is ever stolen, recorded traffic could be decrypted.",
  },
  'session-resumption': {
    title: 'Session Resumption',
    check: 'tls-connection',
    definition:
      'Returning visitors can reuse an earlier secure session, skipping part of the handshake.',
  },
  'ocsp-stapling': {
    title: 'OCSP Stapling',
    check: 'tls-connection',
    definition:
      "The server attaches proof that its certificate hasn't been revoked, so browsers don't have to ask the issuer.",
    fail: 'Browsers may ask the issuer directly, which is slower and tells it which sites visitors open.',
  },
  http2: {
    title: 'HTTP/2',
    check: 'tls-connection',
    definition: 'A faster version of HTTP that loads many files at once over a single connection.',
  },
  alpn: {
    title: 'ALPN',
    check: 'tls-connection',
    definition:
      'Lets the browser and server pick a protocol, such as HTTP/2, inside the TLS handshake, which saves a round trip.',
  },
  renegotiation: {
    title: 'Renegotiation',
    check: 'tls-security-audit',
    definition:
      'Lets the browser and server agree new settings partway through a connection. Only the secure kind is safe.',
    fail: 'Insecure renegotiation lets an attacker slip their own data into the start of a connection.',
  },
  'fallback-scsv': {
    title: 'Fallback SCSV',
    check: 'tls-security-audit',
    definition: 'Stops attackers forcing a connection down to an older, weaker version of TLS.',
  },
  chacha20: {
    title: 'ChaCha20',
    check: 'tls-security-audit',
    definition:
      'A cipher that runs faster than AES on phones and other devices without AES hardware.',
  },
  aead: {
    title: 'AEAD Ciphers',
    check: 'tls-security-audit',
    definition:
      'Modern ciphers like AES-GCM and ChaCha20, which encrypt and check data in one step to avoid a whole class of attacks.',
    fail: 'Without them, connections fall back to older ciphers with known weaknesses.',
  },
  'cbc-ciphers': {
    title: 'CBC Ciphers',
    check: 'tls-security-audit',
    definition: 'An older cipher mode behind attacks like POODLE and Lucky 13.',
    pass: 'Not offered, so connections only use modern ciphers.',
    fail: 'Still offered for old devices, though modern browsers never need it.',
  },
  'tls-compression': {
    title: 'TLS Compression',
    check: 'tls-security-audit',
    definition:
      'Compressing data before encrypting it, which the CRIME attack uses to steal cookies.',
    fail: 'Turn it off, as it leaves the site open to CRIME.',
  },
  'key-exchange-reuse': {
    title: 'Key Exchange Reuse',
    check: 'tls-security-audit',
    definition:
      'Reusing the same temporary key exchange values across connections, which weakens forward secrecy.',
  },
  'weak-dh-primes': {
    title: 'Weak DH Primes',
    check: 'tls-security-audit',
    definition:
      'Widely shared Diffie-Hellman groups that are too small, so a well-funded attacker may already have broken them.',
  },
  'client-compatibility': {
    title: 'Client Compatibility',
    check: 'tls-client-compat',
    definition: 'Whether a browser or device can complete a secure connection to the site.',
    fail: "This client can't connect. That's usually fine for very old devices, but check your visitors don't use it.",
  },
} satisfies Record<string, Term>;

const tlsVulnerabilities = {
  'downgrade-attack': {
    title: 'Downgrade Attack',
    check: 'tls-security-audit',
    definition:
      "Tricking a connection into using an older, weaker protocol or cipher, so it's easier to break.",
  },
  'padding-oracle': {
    title: 'Padding Oracle',
    check: 'tls-security-audit',
    definition:
      'A flaw where a server responds differently to badly padded data. By sending thousands of altered messages, attackers can use those replies to decrypt traffic.',
  },
  heartbleed: {
    title: 'Heartbleed',
    check: 'tls-security-audit',
    definition:
      'A bug in old OpenSSL versions that let anyone read server memory, including private keys and passwords.',
  },
  poodle: {
    title: 'POODLE',
    check: 'tls-security-audit',
    definition:
      'An attack on SSL 3.0 that decrypts data a byte at a time. Disabling SSL 3.0 fixes it.',
  },
  'poodle-tls': {
    title: 'POODLE (TLS)',
    check: 'tls-security-audit',
    definition:
      "A version of POODLE that works against TLS servers which don't check padding properly.",
  },
  'zombie-poodle': {
    title: 'Zombie POODLE',
    check: 'tls-security-audit',
    definition:
      'A padding oracle in some servers that brings POODLE-style attacks back to CBC ciphers.',
  },
  goldendoodle: {
    title: 'GOLDENDOODLE',
    check: 'tls-security-audit',
    definition:
      'A faster padding oracle attack on CBC ciphers, found in some firewalls and load balancers.',
  },
  'sleeping-poodle': {
    title: 'Sleeping POODLE',
    check: 'tls-security-audit',
    definition: 'Another padding oracle on CBC ciphers, found in some network devices.',
  },
  'zero-length-padding-oracle': {
    title: 'Zero-Length Padding Oracle',
    check: 'tls-security-audit',
    definition:
      'An OpenSSL bug (CVE-2019-1559) that lets an attacker decrypt traffic on CBC ciphers.',
  },
  freak: {
    title: 'FREAK',
    check: 'tls-security-audit',
    definition:
      'Tricks a connection into using deliberately weak 1990s export encryption, which can be cracked in hours.',
  },
  logjam: {
    title: 'Logjam',
    check: 'tls-security-audit',
    definition: 'Downgrades the key exchange to weak Diffie-Hellman groups that can be broken.',
  },
  drown: {
    title: 'DROWN',
    check: 'tls-security-audit',
    definition:
      'Uses any server that still supports SSL 2.0 with the same key to decrypt modern TLS traffic.',
  },
  'ccs-injection': {
    title: 'CCS Injection',
    check: 'tls-security-audit',
    definition:
      'An OpenSSL bug (CVE-2014-0224) that lets an attacker force weak keys and read traffic.',
  },
  'openssl-padding-oracle': {
    title: 'OpenSSL Padding Oracle',
    check: 'tls-security-audit',
    definition: 'An OpenSSL bug (CVE-2016-2107) that lets an attacker decrypt AES-CBC traffic.',
  },
  robot: {
    title: 'ROBOT',
    check: 'tls-security-audit',
    definition:
      "A revived attack on RSA key exchange that can decrypt traffic, or sign messages with the server's key.",
  },
  ticketbleed: {
    title: 'Ticketbleed',
    check: 'tls-security-audit',
    definition: 'A bug in some F5 load balancers that leaks memory through TLS session tickets.',
  },
} satisfies Record<string, Term>;

const hsts = {
  'strict-transport-security': {
    title: 'HTTPS 严格传输策略（HSTS）',
    check: 'hsts',
    definition: '浏览器通过 HTTPS 收到有效指令后，会在约定期限内优先把适用的 HTTP 地址改成 HTTPS 再连接。',
  },
  'hsts-max-age': {
    title: 'HSTS 有效期（max-age）',
    check: 'hsts',
    definition: '从收到有效声明开始计时，单位是秒。值为 0 时，要求移除当前主机保存的动态策略。',
  },
  'hsts-include-subdomains': {
    title: '子域覆盖（includeSubDomains）',
    check: 'hsts',
    definition: '声明把当前主机的策略扩展到下级域名。上线前要确认这些子域名也能通过 HTTPS 提供服务。',
  },
  'hsts-preload': {
    title: '预加载声明（preload）',
    check: 'hsts',
    definition: '网站表达加入浏览器预加载列表意愿的指令。是否已经收录要另外核实。',
  },
} satisfies Record<string, Term>;

const securityHeaders = {
  xss: {
    title: '跨站脚本（XSS）',
    check: 'http-security',
    definition: '网页把未受信任的内容当成脚本运行时，可能影响访问者的数据和操作。内容安全策略是防护手段之一。',
  },
  clickjacking: {
    title: '点击劫持',
    check: 'http-security',
    definition: '用户可能在不知情时操作嵌入其他页面的界面。站点可以声明允许哪些页面嵌入自己。',
  },
  'content-security-policy': {
    title: '内容安全策略（CSP）',
    check: 'http-security',
    definition: '浏览器依据页面声明的策略限制资源来源等行为。仅报告模式用于观察，不强制执行限制。',
  },
  'x-content-type-options': {
    title: '内容类型检查',
    check: 'http-security',
    definition: 'nosniff 要求浏览器在相应场景遵守服务器声明的内容类型。检查时可同时核对 Content-Type。',
  },
  'x-frame-options': {
    title: '页面嵌入限制',
    check: 'http-security',
    definition: 'DENY 表示拒绝嵌入，SAMEORIGIN 将嵌入范围限制在同源页面。还需结合 CSP 中的 frame-ancestors 判断。',
  },
  'referrer-policy': {
    title: '来源网址策略',
    check: 'http-security',
    definition: '控制跳转和加载资源时，浏览器在 Referer 字段里向目标发送多少来源信息。',
  },
  'permissions-policy': {
    title: '浏览器功能权限策略',
    check: 'http-security',
    definition: '为当前文档与嵌入内容划定摄像头、麦克风等浏览器功能的使用范围。',
  },
  'cross-origin-opener-policy': {
    title: '跨来源窗口隔离（COOP）',
    check: 'http-security',
    definition: '决定当前文档与其他窗口能否处于同一浏览上下文组，可能影响弹窗通信。',
  },
  'cross-origin-resource-policy': {
    title: '跨来源资源策略（CORP）',
    check: 'http-security',
    definition: '由资源响应声明哪些来源可以在特定的无 CORS 请求中加载它。',
  },
  'cross-origin-embedder-policy': {
    title: '跨来源嵌入策略（COEP）',
    check: 'http-security',
    definition: '由文档声明加载跨来源资源时必须满足的条件，配置时应一并检查图片和脚本的响应。',
  },
  'x-xss-protection': {
    title: '旧版脚本过滤标头',
    check: 'http-security',
    definition: '部分旧浏览器用它控制内置脚本过滤器。现代浏览器已经弃用这一机制。',
  },
  'server-disclosure': {
    title: '服务信息标头',
    check: 'headers',
    definition: 'Server 等字段可由应用、代理或 CDN 写入。它们描述本次响应，未必代表源服务器。',
  },
} satisfies Record<string, Term>;

const pageContent = {
  'mixed-content': {
    title: 'Mixed Content',
    check: 'mixed-content',
    definition:
      'Files loaded over plain HTTP on an HTTPS page, which can be read or changed in transit.',
    pass: 'Everything on the page loads over HTTPS.',
  },
  'upgrade-insecure-requests': {
    title: 'Upgrade Insecure Requests',
    check: 'mixed-content',
    definition:
      'A CSP setting that makes browsers fetch any HTTP links on the page over HTTPS instead.',
  },
  'third-party-scripts': {
    title: 'Third-Party Scripts',
    check: 'mixed-content',
    definition:
      "Scripts loaded from another company's server, like analytics or chat widgets. They have full access to the page, so whoever controls that server controls part of the site.",
  },
  sri: {
    title: 'Subresource Integrity (SRI)',
    check: 'mixed-content',
    definition:
      "An integrity hash on a script or stylesheet lets the browser check the file hasn't been altered, and refuse it if it has.",
  },
  'integrity-policy': {
    title: 'Integrity-Policy',
    check: 'mixed-content',
    definition: 'A header that makes browsers refuse any script without an SRI hash.',
    fail: 'Scripts without a hash are being blocked, which may break part of the page.',
  },
  'cookie-security': {
    title: 'Cookie 发送与读取属性',
    check: 'cookies',
    definition: 'Secure 限制传输方式，HttpOnly 限制页面脚本读取，SameSite 描述跨站请求携带条件。要结合登录、偏好设置等用途判断。',
  },
} satisfies Record<string, Term>;

const email = {
  spf: {
    title: '发件人策略框架（SPF）',
    check: 'mail-config',
    definition: '通过 DNS 记录声明可代表某域名发信的来源。核对时留意信封发件域和读者看到的发件地址可能不同。',
  },
  dkim: {
    title: '域名邮件签名（DKIM）',
    check: 'mail-config',
    definition: '收件方依据签名域名和选择器查找公钥，核对邮件签名。仅找到记录无法确认某封邮件验证成功。',
  },
  dmarc: {
    title: '域名邮件验证与报告（DMARC）',
    check: 'mail-config',
    definition: '结合 SPF 或 DKIM 的验证结果及其与可见发件域的一致性，声明邮件处理策略及报告方式。',
  },
  bimi: {
    title: '邮件品牌标志（BIMI）',
    check: 'mail-config',
    definition: '让符合条件的品牌向支持该机制的邮箱提供标志信息。记录存在不保证一定展示。',
  },
  'mta-sts': {
    title: '邮件传输安全策略（MTA-STS）',
    check: 'mail-config',
    definition: '收件域可发布策略，说明支持该机制的发件服务器如何使用受信任的加密连接投递邮件。',
  },
  'tls-rpt': {
    title: '邮件传输报告（TLS-RPT）',
    check: 'mail-config',
    definition: '声明接收邮件传输加密情况报告的地址，可用于了解投递中的连接问题。',
  },
  dane: {
    title: '基于 DNS 的身份验证（DANE）',
    check: 'mail-config',
    definition: '通过 DNSSEC 保护的 TLSA 记录将邮件服务器与证书信息关联。',
  },
} satisfies Record<string, Term>;

const domains = {
  whois: {
    title: 'WHOIS',
    check: 'whois-lookup',
    definition:
      "The public record of a domain's registration: its registrar, key dates, nameservers and, unless hidden, the owner's contact details.",
  },
  'whois-privacy': {
    title: 'WHOIS Privacy',
    check: 'domain-info',
    definition:
      "Hides a domain owner's name and contact details from WHOIS, showing the registrar's or a proxy's details instead.",
  },
  registrar: {
    title: 'Registrar',
    check: 'whois-lookup',
    definition:
      'The company a domain is registered through, like Namecheap or GoDaddy. Anyone who gets into that account can take control of the domain.',
  },
  registry: {
    title: 'Registry',
    check: 'whois-lookup',
    definition:
      'The organisation that runs a whole top-level domain, like Verisign for .com, and keeps the master list of who holds each name.',
  },
  'domain-expiry': {
    title: 'Domain Expiry',
    check: 'whois-lookup',
    definition:
      "The date a domain's registration runs out. If it isn't renewed, the site and its email stop working, and the name can end up with someone else.",
  },
  subdomain: {
    title: 'Subdomain',
    check: 'subdomains',
    definition:
      'A name under the main domain, like mail.example.com. Forgotten ones are often left running old, unpatched software.',
  },
} satisfies Record<string, Term>;

const dns = {
  'dns-resolver': {
    title: 'DNS Resolver',
    check: 'block-lists',
    definition:
      "The server that finds the IP address for a domain when you visit a site. It's usually run by your ISP, or a public service like 1.1.1.1.",
  },
  'a-record': {
    title: 'A 记录',
    check: 'dns',
    definition: '把主机名指向 IPv4 地址。IPv6 地址使用 AAAA 记录，两个类型可以同时存在。',
  },
  cname: {
    title: '别名记录（CNAME）',
    check: 'dns',
    definition: '把当前名称指向另一个主机名，需要继续解析目标名称才能得到地址。',
  },
  'mx-record': {
    title: '邮件交换记录（MX）',
    check: 'dns',
    definition: '列出接收域名邮件的服务器。优先级数值越小，通常越先尝试。',
  },
  'ns-record': {
    title: '名称服务器记录（NS）',
    check: 'dns-server',
    definition: '指明负责一个 DNS 区域的服务器名称。它的地址用于联系 DNS 服务，和业务网站的访问地址用途不同。',
  },
  'txt-record': {
    title: 'TXT 文本记录',
    check: 'txt-records',
    definition: '保存在指定 DNS 名称下的文本，可供平台核对域名归属或读取邮件策略。同一名称下可以存在多条独立记录。',
  },
  'soa-record': {
    title: '区域起始记录（SOA）',
    check: 'dns',
    definition: '说明 DNS 区域的主服务器、管理联系信息、版本序列号和刷新周期。',
  },
  'ptr-record': {
    title: '反向解析（PTR）',
    check: 'dns',
    definition: '常用于通过反向域名查找地址对应的主机名。在普通域名上查不到 PTR 很常见。',
  },
  ttl: {
    title: '缓存生存时间（TTL）',
    check: 'dns',
    definition: '解析器可以缓存记录的时长，单位是秒。旧缓存尚未到期时，两个网络的查询结果可能不同。',
  },
  dnskey: {
    title: 'DNSKEY',
    check: 'dnssec',
    definition: "The public keys that sign a domain's DNS records under DNSSEC.",
    fail: "Without them, the domain's DNS records aren't signed.",
  },
  'ds-record': {
    title: 'DS Record',
    check: 'dnssec',
    definition:
      "A record in the parent zone that points to the domain's DNSKEY, so resolvers can trust its signatures.",
    fail: "Without it, resolvers can't check the signatures, so DNSSEC isn't in effect.",
  },
  'dnssec-validation': {
    title: 'DNSSEC Validation',
    check: 'dnssec',
    definition:
      "Whether a resolver could verify the domain's DNS answers were signed and unchanged.",
    fail: "Answers can't be verified, so a forged DNS reply could send visitors to the wrong server.",
  },
} satisfies Record<string, Term>;

const hosting = {
  'ip-address': {
    title: 'IP 地址',
    check: 'get-ip',
    definition: '设备在 IP 网络上使用的地址。IPv4 使用点分十进制表示，IPv6 通常使用冒号分隔的十六进制表示。',
  },
  'shared-hosting': {
    title: 'Shared Hosting',
    check: 'hosts',
    definition:
      "Many sites running on one server and IP address. It's cheap and common, but if one site gets blocklisted, others on the same IP can be blocked too.",
  },
  asn: {
    title: 'ASN (Autonomous System Number)',
    check: 'server-info',
    definition:
      "A number for a large network on the internet, usually run by a hosting company, ISP or big business. A server's ASN shows whose network it sits on.",
  },
  'ip-geolocation': {
    title: 'IP Geolocation',
    check: 'location',
    definition:
      "An estimate of where a server is, based on its IP address. It's usually right about the country, but often wrong about the city.",
  },
  traceroute: {
    title: 'Traceroute',
    check: 'trace-route',
    definition:
      'Lists each network hop between you and a server, with the time each one takes. It shows where a connection slows down or breaks.',
  },
  cms: {
    title: 'Content Management System (CMS)',
    check: 'tech-stack',
    definition:
      'Software for building and editing a site without writing code, like WordPress, Drupal or Joomla. Old versions and plugins are a common way in for attackers.',
  },
} satisfies Record<string, Term>;

const threats = {
  'safe-browsing': {
    title: 'Google Safe Browsing',
    check: 'threats',
    definition:
      "Google's list of sites known for malware or phishing, which Chrome, Firefox and Safari warn visitors about.",
    fail: 'Visitors in most browsers see a red warning page instead of the site.',
  },
  'threat-scan': {
    title: 'Threat Scan',
    check: 'threats',
    definition: 'A scan of the site for malware, phishing and other threats to visitors.',
  },
  phishing: {
    title: 'Phishing',
    check: 'threats',
    definition:
      'Pages that pose as a trusted brand to steal logins, card details or other personal data.',
  },
  malware: {
    title: 'Malware',
    check: 'threats',
    definition:
      'Software designed to harm visitors or their devices, often spread through hacked sites.',
    fail: 'URLs on this site have been reported for spreading malware.',
  },
  'dns-blocklist': {
    title: 'DNS Blocklists',
    check: 'block-lists',
    definition:
      'Lists that privacy and family-safety DNS resolvers use to block harmful or unwanted sites.',
    fail: "Visitors using this resolver can't reach the site.",
  },
  'data-breach': {
    title: 'Data Breaches',
    check: 'breaches',
    definition: "Incidents where a site's user data was leaked or stolen, and later made public.",
    fail: 'Accounts from this site have been exposed, and reused passwords may be tried on other sites.',
  },
  cve: {
    title: 'Known Vulnerabilities (CVEs)',
    check: 'vulnerabilities',
    definition:
      'Publicly listed security flaws in the software a server runs, each with a CVE number.',
    fail: 'Attackers scan for these, so update or patch the affected software.',
  },
  'known-exploited': {
    title: 'Actively Exploited',
    check: 'vulnerabilities',
    definition: "Flaws on CISA's list of vulnerabilities that attackers are known to be using.",
  },
  'open-port': {
    title: 'Open Ports',
    check: 'ports',
    definition:
      'Each open port is a service anyone on the internet can try to connect to, and probe for weaknesses.',
    fail: 'Unless it needs to be public, close it or limit who can reach it with a firewall.',
  },
  waf: {
    title: 'Web Application Firewall',
    check: 'firewall',
    definition:
      'A filter in front of a site that blocks common attacks, like SQL injection and bad bots.',
  },
} satisfies Record<string, Term>;

const securityTxt = {
  'security-txt': {
    title: '安全联系文件（security.txt）',
    check: 'security-txt',
    definition: '放在网站约定路径下的纯文本文件，告诉读者如何提交安全问题，以及这些说明何时到期。',
  },
  'security-txt-signature': {
    title: 'PGP 签名标记',
    check: 'security-txt',
    definition: '文件可以附带签名，便于使用可信公钥验证内容。只看到签名标记还不能确认文件来源。',
  },
  'security-txt-contact': {
    title: '报告渠道（Contact）',
    check: 'security-txt',
    definition: '接收问题报告的联系地址，例如带 mailto 前缀的邮箱或 HTTPS 表单。可按优先顺序列出多条。',
  },
  'security-txt-expires': {
    title: '信息到期时间（Expires）',
    check: 'security-txt',
    definition: '文件声明的有效截止时刻，应包含日期、时间和时区，并且只出现一次。过期后应重新确认联系方式。',
  },
} satisfies Record<string, Term>;

const quality = {
  'lighthouse-performance': {
    title: 'Performance Score',
    check: 'quality',
    definition: "Google Lighthouse's score for how fast the page loads and becomes usable.",
  },
  'lighthouse-accessibility': {
    title: 'Accessibility Score',
    check: 'quality',
    definition:
      "Google Lighthouse's score for how usable the page is for people with disabilities, such as screen reader users.",
  },
  'lighthouse-best-practices': {
    title: 'Best Practices Score',
    check: 'quality',
    definition:
      "Google Lighthouse's score for modern web practices, from using HTTPS to avoiding outdated browser features.",
  },
  'lighthouse-seo': {
    title: 'SEO Score',
    check: 'quality',
    definition:
      "Google Lighthouse's score for the basics that help search engines find and show a page.",
  },
  'response-time': {
    title: '响应耗时',
    check: 'status',
    definition: '从发起请求到这次响应接收结束的时间，包含连接与传输开销。浏览器渲染时间另计。',
  },
  'http-status-codes': {
    title: 'HTTP 状态码',
    check: 'status',
    definition: '三位数字描述一次请求的结果。例如 200 表示成功，404 表示资源未找到，503 表示服务暂时不可用。',
  },
  redirects: {
    title: '重定向',
    check: 'redirects',
    definition: '服务器用跳转状态码和 Location 指示下一个地址。301、308 通常表示永久迁移，302、307 表示临时跳转。',
  },
  'https-redirect': {
    title: 'HTTPS 跳转',
    check: 'redirects',
    definition: '检查以 HTTP 开始的请求最后是否到达 HTTPS。直接输入 HTTPS 无法验证 HTTP 入口的行为。',
  },
  'search-crawling': {
    title: '搜索引擎抓取',
    check: 'robots-txt',
    definition: '爬虫读取指定网址内容的过程。抓取规则只影响访问许可，无法保证页面被收录。',
  },
  'ai-crawlers': {
    title: 'AI 爬虫',
    check: 'robots-txt',
    definition: '不同服务使用不同的爬虫名称。这里按文件中的分组估算路径权限，无法判断实际访问情况。',
  },
  'llms-txt': {
    title: '面向语言模型的说明文件（llms.txt）',
    check: 'robots-txt',
    definition: '部分网站用它列出重要文档和摘要。这里仅检查文件特征，抓取许可仍依据 robots.txt。',
  },
  'xml-sitemap': {
    title: 'XML 站点地图',
    check: 'sitemap',
    definition: '网址列表通常以 urlset 为根元素。索引文件以 sitemapindex 为根元素，指向其他地图文件。',
  },
  'canonical-url': {
    title: '规范网址（canonical）',
    check: 'social-tags',
    definition: '站长给相似页面指定的首选网址。若多个页面都指向同一地址，可检查是否误用了统一模板。',
  },
  'open-graph': {
    title: 'Open Graph 分享标签',
    check: 'social-tags',
    definition: 'og:title、og:description 和 og:image 分别提供分享标题、简介和图片。',
  },
  'twitter-card': {
    title: 'X 分享卡片（Twitter Card）',
    check: 'social-tags',
    definition: 'twitter:card 声明预览样式。例如 summary_large_image 表示希望展示大图摘要。',
  },
  'social-verification': {
    title: 'Profile Verification',
    check: 'social-presence',
    definition:
      'Whether a social profile the site points to also points back, showing the same people run both.',
  },
  trackers: {
    title: 'Trackers',
    check: 'trackers',
    definition: 'Third-party services that record what visitors do, often across many sites.',
    pass: 'No known trackers load on this page.',
  },
  'ad-trackers': {
    title: 'Advertising Trackers',
    check: 'trackers',
    definition: 'Scripts from ad networks that follow visitors across sites to target ads at them.',
  },
  analytics: {
    title: 'Analytics',
    check: 'trackers',
    definition: 'Services that record how visitors use a site, such as the pages they view.',
  },
  'carbon-footprint': {
    title: 'Carbon Footprint',
    check: 'carbon',
    definition:
      'An estimate of the CO2 released by the energy used to load a page. Heavier pages use more energy.',
  },
  'tranco-rank': {
    title: 'Tranco Rank',
    check: 'rank',
    definition:
      "A site's place in the Tranco list of the top million sites. It combines several other rankings, which makes it harder to game.",
  },
  'web-archive': {
    title: 'Web Archive',
    check: 'archives',
    definition:
      'Services like the Wayback Machine that save copies of web pages over time. They show how a site used to look, including things since taken down.',
  },
} satisfies Record<string, Term>;

export const glossary = {
  ...certificates,
  ...tls,
  ...tlsVulnerabilities,
  ...hsts,
  ...securityHeaders,
  ...pageContent,
  ...email,
  ...domains,
  ...dns,
  ...hosting,
  ...threats,
  ...securityTxt,
  ...quality,
};

// Each group of terms, in the order the glossary page lists them
export const termGroups: { title: string; terms: Record<string, Term> }[] = [
  { title: 'Certificates', terms: certificates },
  { title: 'TLS', terms: tls },
  { title: 'TLS vulnerabilities', terms: tlsVulnerabilities },
  { title: 'HSTS', terms: hsts },
  { title: 'Security headers', terms: securityHeaders },
  { title: 'Page content', terms: pageContent },
  { title: 'Email', terms: email },
  { title: 'Domains', terms: domains },
  { title: 'DNS', terms: dns },
  { title: 'Hosting and network', terms: hosting },
  { title: 'Threats and reputation', terms: threats },
  { title: 'security.txt', terms: securityTxt },
  { title: 'Quality and visibility', terms: quality },
];

export type TermId = keyof typeof glossary;

// Chinese explanations for checks available on this public instance.
const resultExplanations: Partial<Record<TermId, string>> = {
  'certificate-trust': '证书是否适用于当前域名，并由浏览器信任的证书机构签发。',
  'certificate-expiry': '证书超过到期日期后会失效，需在到期前完成续期。',
  'cookie-security':
    'Secure 限制 Cookie 通过 HTTPS 发送；HttpOnly 限制脚本读取；SameSite 控制跨站请求携带 Cookie。',
  'search-crawling':
    'robots.txt 用于声明爬虫抓取规则，禁止抓取可能影响搜索引擎发现和更新网页内容。',
  redirects: '跳转链展示从初始网址到最终网址经过的 HTTP 跳转，过多跳转会增加访问耗时。',
  'https-redirect': '将 HTTP 请求跳转到 HTTPS，可使后续连接使用加密传输。',
  'response-time': '响应耗时反映本次检测的网络连接与服务器响应速度，受检测位置和网络情况影响。',
  caa: 'CAA 是声明哪些证书机构可以为域名签发证书的 DNS 记录。',
  'strict-transport-security': 'HSTS 告知浏览器在指定有效期内只通过 HTTPS 访问此网站。',
  'hsts-max-age': 'max-age 表示 HSTS 策略有效的秒数；HSTS 预加载要求至少达到一年。',
  'hsts-include-subdomains':
    'includeSubDomains 将 HSTS 策略应用到所有子域名，启用前需确认相关子域名支持 HTTPS。',
  'hsts-preload': 'preload 用于声明申请浏览器预加载列表的意愿；实际加入还需满足条件并提交申请。',
  'security-txt': 'security.txt 用于公开安全问题的联系与报告方式。',
  'security-txt-signature': 'PGP 签名可帮助安全研究人员核对 security.txt 的真实性。',
  'security-txt-contact': 'Contact 字段提供安全问题的联系地址，例如邮箱或漏洞报告网址。',
  'security-txt-expires': 'Expires 字段说明 security.txt 的到期时间，便于定期核对联系信息。',
  'open-graph': 'OpenGraph 标签用于描述网页在社交平台分享时的标题、说明和预览图片。',
  'twitter-card': 'Twitter 分享卡片标签控制网页在 X 等平台上的分享预览样式。',
  spf: 'SPF 通过 DNS TXT 记录声明哪些服务器可以代表域名发送邮件。',
  dkim: 'DKIM 通过邮件签名和 DNS 公钥，帮助收件方验证邮件来源及内容完整性。',
  dmarc: 'DMARC 声明对未通过域名身份验证邮件的处理策略，也可配置验证报告的接收地址。',
  bimi: 'BIMI 允许符合条件的邮件在支持的客户端中展示品牌标志。',
  'mta-sts': 'MTA-STS 允许域名声明邮件投递应使用受信任的 TLS 连接。',
  'tls-rpt': 'TLS-RPT 提供邮件 TLS 传输失败的报告接收方式。',
  dane: 'DANE 通过受 DNSSEC 保护的 TLSA 记录声明服务器应使用的证书信息。',
  'content-security-policy':
    'Content-Security-Policy 限制页面可加载和运行的资源来源，帮助降低脚本注入等风险。',
  'x-content-type-options': 'X-Content-Type-Options: nosniff 限制浏览器猜测响应内容类型。',
  'x-frame-options': 'X-Frame-Options 限制页面能否被其他网站嵌入，帮助降低点击劫持风险。',
  'referrer-policy': 'Referrer-Policy 控制浏览器跳转或请求资源时发送哪些来源网址信息。',
  'permissions-policy': 'Permissions-Policy 控制页面可使用的摄像头、麦克风等浏览器能力。',
  'cross-origin-opener-policy': 'Cross-Origin-Opener-Policy 控制不同来源窗口之间的隔离方式。',
  'cross-origin-resource-policy': 'Cross-Origin-Resource-Policy 控制其他来源能否加载此网站的资源。',
  'cross-origin-embedder-policy':
    'Cross-Origin-Embedder-Policy 声明页面加载跨来源资源时的隔离要求。',
  'x-xss-protection': 'X-XSS-Protection 是旧浏览器的反射型脚本过滤机制，现代浏览器已弃用此机制。',
};

// What a term means for a row, using its pass or fail wording when it has one
export const termText = (id: TermId, passed: boolean): string => {
  if (resultExplanations[id]) return resultExplanations[id];
  const term: Term = glossary[id];
  return (passed ? term.pass : term.fail) ?? term.definition;
};
