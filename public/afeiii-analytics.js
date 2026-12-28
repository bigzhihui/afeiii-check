// Only mark eligible public pages. The shared feedback widget checks consent before loading analytics.
(() => {
  if (location.hostname !== 'check.afeiii.com') return;
  const path = location.pathname.replace(/\/$/, '') || '/';
  if (['/', '/about', '/faq', '/privacy-policy', '/terms'].includes(path)) {
    document.currentScript.dataset.afeiiiAnalytics = '1de4c686fa1e40889ff348db015c2e5f';
  }
})();
