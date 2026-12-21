// Only top-level public pages belong in the sitemap. Nested paths include live results.
const excluded = new Set([
  '/check',
  '/account',
  '/glossary',
  '/self-hosted-setup',
  '/web-check-api',
  '/404',
  '/500',
]);

/** @param {string} pathname */
export function isIndexablePage(pathname) {
  const page = pathname.replace(/\/$/, '') || '/';
  return !page.slice(1).includes('/') && !excluded.has(page);
}
