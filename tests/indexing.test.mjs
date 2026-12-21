import assert from 'node:assert/strict';
import test from 'node:test';
import { isIndexablePage } from '../src/data/indexing.mjs';
import site from '../site-config.json' with { type: 'json' };

test('the directory and every enabled tool remain indexable, unlike the legacy entry', () => {
  for (const path of ['/', '/checks', ...site.checks.map((id) => `/${id}`)]) {
    assert.equal(isIndexablePage(path), true, path);
  }
  assert.equal(isIndexablePage('/checks/'), true);
  assert.equal(isIndexablePage('/check'), false);
  assert.equal(isIndexablePage('/check/'), false);
});

test('auxiliary pages and live results stay outside the index', () => {
  for (const path of [
    '/glossary/',
    '/account',
    '/self-hosted-setup',
    '/web-check-api',
    '/web-check-api/spec',
    '/404',
    '/500',
    '/check/example.com',
    '/get-ip/example.com/',
    '/dns/example.com',
  ]) {
    assert.equal(isIndexablePage(path), false, path);
  }
});
