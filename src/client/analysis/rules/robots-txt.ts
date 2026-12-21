import type { Analyzer } from '../types';

type Rule = { lbl: string; val: string };

// Crawlers that gather pages for AI models and AI search
export const AI_CRAWLERS = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'PerplexityBot',
  'CCBot',
  'Bytespider',
  'Meta-ExternalAgent',
];

// Group the Allow and Disallow rules under the user agents they apply to
const groupRules = (rules: Rule[]) => {
  const groups: { agents: string[]; rules: Rule[] }[] = [];
  for (const rule of rules) {
    const field = rule.lbl.toLowerCase();
    const last = groups[groups.length - 1];
    if (field === 'user-agent') {
      if (last && !last.rules.length) last.agents.push(rule.val.toLowerCase());
      else groups.push({ agents: [rule.val.toLowerCase()], rules: [] });
    } else if (last && (field === 'allow' || field === 'disallow')) {
      last.rules.push(rule);
    }
  }
  return groups;
};

// Match literal segments between wildcards without treating remote rules as regular expressions.
const normalize = (s: string) =>
  s
    .replace(/[^\x00-\x7f]+/gu, (v) => encodeURIComponent(v))
    .replace(/%[\da-f]{2}/gi, (v) => {
      const char = String.fromCharCode(parseInt(v.slice(1), 16));
      return /[a-z0-9._~-]/i.test(char) ? char : v.toUpperCase();
    });

const matches = (pattern: string, path: string) => {
  const exact = pattern.endsWith('$');
  const parts = (exact ? pattern.slice(0, -1) : pattern).split('*');
  const first = parts.shift()!;
  if (!path.startsWith(first)) return false;
  if (!parts.length) return !exact || path === first;
  const suffix = exact ? parts.pop()! : '';
  if (!path.endsWith(suffix)) return false;
  let offset = first.length;
  for (const part of parts) {
    const at = path.indexOf(part, offset);
    if (at === -1) return false;
    offset = at + part.length;
  }
  return offset <= path.length - suffix.length;
};

export const crawlerRule = (rules: Rule[], crawler: string, path = '/') => {
  const groups = groupRules(rules);
  const token = crawler.toLowerCase();
  // Google ignores trailing wildcards and version strings, but not distinct bot names.
  const named = groups.filter((group) =>
    group.agents.some((agent) =>
      token === 'googlebot' ? /^googlebot(?:\*|\/.*)?$/.test(agent) : agent === token,
    ),
  );
  const applied = named.length ? named : groups.filter((group) => group.agents.includes('*'));
  const target = normalize(path);
  let best: Rule | undefined;
  let length = -1;
  for (const group of applied) {
    for (const rule of group.rules) {
      if (!rule.val.startsWith('/') && !rule.val.startsWith('*')) continue;
      const pattern = normalize(rule.val).replace(/\*+$/, '');
      if (!matches(pattern, target)) continue;
      if (
        pattern.length > length ||
        (pattern.length === length && rule.lbl.toLowerCase() === 'allow')
      ) {
        best = rule;
        length = pattern.length;
      }
    }
  }
  return best;
};

export const blocksCrawler = (rules: Rule[], crawler: string, path = '/') =>
  crawlerRule(rules, crawler, path)?.lbl.toLowerCase() === 'disallow';

const robotsTxt: Analyzer = (d) => {
  if (!d || !Array.isArray(d.robots) || !d.robots.length) return [];
  if (blocksCrawler(d.robots, 'Googlebot', d.path)) {
    return [
      {
        severity: 'warning',
        title: 'robots.txt 限制 Googlebot 抓取当前路径',
        detail: '请核对当前路径命中的规则，其他路径可能有不同的结果。',
      },
    ];
  }
  return [];
};

export default robotsTxt;
