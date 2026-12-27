import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');

test('report disclosure precedes sharing and distinguishes local download', () => {
  const page = read('src/pages/privacy-policy.astro');
  const links = JSON.parse(read('src/client/afeiii-links.json'));
  assert.equal(links.advertising, 'https://afeiii.com/privacy/#advertising');
  for (const term of ['JSON Hero', '下载 JSON', '在线查看', 'href={advertising}', 'href={portalPrivacy}']) assert.ok(page.includes(term), term);
  const view = read('src/client/components/misc/ViewRaw.tsx');
  assert.match(view, /发送.*JSON Hero[\s\S]*<Button onClick=\{fetchResultsUrl\}/);
});

test('all scan forms explain authorization before submission', () => {
  const form = read('src/components/form/ScanForm.astro');
  assert.match(form, /仅检测自己管理或已获授权的公网网站[\s\S]*<AnimatedButton/);
  assert.match(read('src/pages/terms.astro'), /已获授权/);
});
