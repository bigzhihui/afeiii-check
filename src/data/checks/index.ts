import type { CategoryId } from '@/data/categories';
import { enabledChecks } from '@/data/afeiii';

import getIp from './get-ip';
import ssl from './ssl';
import dns from './dns';
import cookies from './cookies';
import robotsTxt from './robots-txt';
import headers from './headers';
import quality from './quality';
import location from './location';
import hosts from './hosts';
import redirects from './redirects';
import txtRecords from './txt-records';
import status from './status';
import ports from './ports';
import traceRoute from './trace-route';
import carbon from './carbon';
import serverInfo from './server-info';
import vulnerabilities from './vulnerabilities';
import whoisLookup from './whois-lookup';
import domainInfo from './domain-info';
import dnssec from './dnssec';
import caaRecords from './caa-records';
import hsts from './hsts';
import dnsServer from './dns-server';
import techStack from './tech-stack';
import sitemap from './sitemap';
import securityTxt from './security-txt';
import linkedPages from './linked-pages';
import socialTags from './social-tags';
import socialPresence from './social-presence';
import mailConfig from './mail-config';
import firewall from './firewall';
import httpSecurity from './http-security';
import mixedContent from './mixed-content';
import archives from './archives';
import rank from './rank';
import blockLists from './block-lists';
import threats from './threats';
import breaches from './breaches';
import trackers from './trackers';
import tlsConnection from './tls-connection';
import tlsSecurityAudit from './tls-security-audit';
import tlsClientCompat from './tls-client-compat';
import screenshot from './screenshot';
import subdomains from './subdomains';

export type Resource = string | { title: string; link: string };

export interface Check {
  title: string;
  categories: CategoryId[];
  summary: string;
  description: string;
  use: string;
  example?: {
    question: string;
    address: string;
    output: string;
    analysis: string;
    limit: string;
  };
  resources: Resource[];
  screenshot?: string;
}

const all = {
  'get-ip': getIp,
  ssl,
  dns,
  cookies,
  'robots-txt': robotsTxt,
  headers,
  quality,
  location,
  hosts,
  redirects,
  'txt-records': txtRecords,
  status,
  ports,
  'trace-route': traceRoute,
  carbon,
  'server-info': serverInfo,
  vulnerabilities,
  'whois-lookup': whoisLookup,
  'domain-info': domainInfo,
  dnssec,
  'caa-records': caaRecords,
  hsts,
  'dns-server': dnsServer,
  'tech-stack': techStack,
  sitemap,
  'security-txt': securityTxt,
  'linked-pages': linkedPages,
  'social-tags': socialTags,
  'social-presence': socialPresence,
  'mail-config': mailConfig,
  firewall,
  'http-security': httpSecurity,
  'mixed-content': mixedContent,
  archives,
  rank,
  'block-lists': blockLists,
  threats,
  breaches,
  trackers,
  'tls-connection': tlsConnection,
  'tls-security-audit': tlsSecurityAudit,
  'tls-client-compat': tlsClientCompat,
  screenshot,
  subdomains,
};

export type CheckId = keyof typeof all;

export const checks: Record<CheckId, Check> = all;

export const checkIds = (Object.keys(all) as CheckId[]).filter((id) => enabledChecks.has(id));

export const isCheck = (value: string): value is CheckId => (checkIds as string[]).includes(value);

export const checksInCategory = (category: CategoryId): CheckId[] =>
  checkIds.filter((id) => checks[id].categories.includes(category));

// Follow common troubleshooting paths across categories, independent of list order.
const relatedByCheck: Partial<Record<CheckId, CheckId[]>> = {
  'get-ip': ['dns', 'dns-server', 'status'],
  dns: ['get-ip', 'dns-server', 'txt-records', 'mail-config'],
  'dns-server': ['dns', 'get-ip', 'caa-records'],
  'txt-records': ['mail-config', 'dns', 'dns-server'],
  'mail-config': ['txt-records', 'dns', 'dns-server'],
  ssl: ['caa-records', 'hsts', 'redirects', 'http-security'],
  'caa-records': ['ssl', 'dns', 'dns-server'],
  hsts: ['ssl', 'redirects', 'http-security'],
  'http-security': ['headers', 'hsts', 'cookies', 'security-txt'],
  'security-txt': ['http-security', 'status', 'redirects'],
  cookies: ['headers', 'http-security', 'ssl'],
  headers: ['status', 'redirects', 'cookies', 'http-security'],
  status: ['get-ip', 'redirects', 'headers', 'ssl'],
  redirects: ['status', 'headers', 'hsts', 'linked-pages'],
  'robots-txt': ['sitemap', 'linked-pages', 'status'],
  sitemap: ['robots-txt', 'linked-pages', 'redirects'],
  'linked-pages': ['sitemap', 'robots-txt', 'social-tags', 'redirects'],
  'social-tags': ['linked-pages', 'status', 'robots-txt'],
};

export const relatedChecks = (id: CheckId, limit = 6): CheckId[] =>
  (relatedByCheck[id] ?? []).filter((other) => other !== id && isCheck(other)).slice(0, limit);
