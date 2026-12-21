// Shared by the first-response check and the report, including the final headers card.
export const MIN_MAX_AGE = 31536000;
export const parseHsts = (header = '') => {
  const parts = header
    .toLowerCase()
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  const ages = parts.filter((p) => /^max-age\b/.test(p));
  const match = ages.length === 1 && /^max-age\s*=\s*(?:"(\d+)"|(\d+))$/.exec(ages[0]);
  const maxAge = match ? Number(match[1] ?? match[2]) : NaN;
  const includeSubDomains = parts.includes('includesubdomains');
  const preload = parts.includes('preload');
  const valid =
    Number.isSafeInteger(maxAge) &&
    !header.includes(',') &&
    parts.filter((p) => p === 'includesubdomains').length <= 1 &&
    !parts.some((p) => /^includesubdomains\s*=/.test(p));
  return {
    valid,
    maxAge,
    includeSubDomains,
    preload,
    compatible: valid && maxAge >= MIN_MAX_AGE && includeSubDomains && preload,
  };
};
