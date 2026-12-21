import site from '../../site-config.json';
export { site };
export const enabledChecks = new Set(site.checks);
