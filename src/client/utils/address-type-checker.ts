// Determine whether user input is a URL, IPv4, IPv6 or invalid

export type AddressType = 'ipV4' | 'ipV6' | 'url' | 'err' | 'empt';

const isIpV4 = (value: string): boolean => {
  const p = '(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)';
  return new RegExp(`^${p}\\.${p}\\.${p}\\.${p}$`).test(value);
};

// (you guessed it!) Checks if a string is valid IPv6 address
const isIPv6 = (value: string): boolean => {
  const parts = value.split(':');
  if (parts.length < 2 || parts.length > 8) return false;
  if ((parts[0] !== '' || parts[1] !== '') && !parts[0].match(/^[\da-f]{1,4}/i)) return false;
  let empties = 0;
  for (let i = 1; i < parts.length; i++) {
    if (parts[i] === '') {
      if (++empties > 1) return false;
      continue;
    }
    if (!parts[i].match(/^[\da-f]{1,4}/i)) return false;
  }
  return true;
};

// Validate as a parseable URL via the native URL constructor
const isUrl = (value: string): boolean => {
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    new URL(withScheme);
    return true;
  } catch {
    return false;
  }
};

// Input address type: URL, IPv4, IPv6 or invalid
export const determineAddressType = (address: string | undefined): AddressType => {
  if (!address || address.length <= 3) return 'empt';
  if (isIpV4(address)) return 'ipV4';
  if (isIPv6(address)) return 'ipV6';
  if (isUrl(address)) return 'url';
  return 'err';
};

// Keep the existing host-only results route. Extra page details stay out of page requests.
const pageCategories = ['seo', 'security', 'server', 'performance', 'privacy'];
const pageChecks = [
  'check',
  ...pageCategories,
  'redirects',
  'social-tags',
  'robots-txt',
  'sitemap',
  'status',
  'headers',
  'linked-pages',
  'http-security',
  'cookies',
  'hsts',
];
const domainChecks = [
  'domain',
  'email',
  'get-ip',
  'mail-config',
  'txt-records',
  'caa-records',
  'dns-server',
  'security-txt',
];
const hostChecks = ['dns', 'ssl', ...domainChecks];

export const scanRoute = (input: string, tool: string): string => {
  const raw = input.trim();
  if (!raw) return '';
  if (!pageChecks.includes(tool) && !hostChecks.includes(tool)) return '';
  try {
    const u = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (
      !['http:', 'https:'].includes(u.protocol) ||
      u.username ||
      u.password ||
      (u.port && !['80', '443'].includes(u.port)) ||
      /[\\\s]/.test(raw)
    )
      return '';
    // All enabled jobs expect a DNS name, even when a page URL is supplied.
    const name = u.hostname.replace(/\.$/, '');
    if (
      !name.includes('.') ||
      isIpV4(name) ||
      !name.split('.').every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
    )
      return '';
    u.hash = '';
    if (tool === 'hsts') u.protocol = 'https:';
    if (tool === 'sitemap') {
      u.pathname = '/';
      u.search = '';
    }
    if (u.href.length > 2048) return '';
    if (!pageChecks.includes(tool)) return `/${tool}/${u.hostname}`;
    const detail = u.href === `https://${u.host}/` ? '' : '#url=' + encodeURIComponent(u.href);
    return `/${tool}/${u.host}${detail}`;
  } catch {
    return '';
  }
};

export const scanAddress = (tool: string, host: string, hash: string) => {
  if (!pageChecks.includes(tool) || !hash.startsWith('#url=')) {
    return scanRoute(host, tool) === '/' + tool + '/' + host.toLowerCase() ? host : '';
  }
  const raw = new URLSearchParams(hash.slice(1)).get('url') || '';
  // A pasted fragment must describe the very same site as the visible route.
  return scanRoute(raw, tool) === `/${tool}/${host}${hash}` ? raw : '';
};

// A mixed report should never send a page's query string to DNS or certificate checks.
export const jobAddress = (address: string, job: string) => {
  if (!address.includes('://')) return address;
  const url = new URL(address);
  if (hostChecks.includes(job)) return url.hostname;
  if (job === 'sitemap') return url.origin + '/';
  if (job === 'hsts') url.protocol = 'https:';
  return url.href;
};
