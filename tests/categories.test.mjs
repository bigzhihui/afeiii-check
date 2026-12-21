import assert from 'node:assert/strict';
import { test } from 'node:test';
import site from '../site-config.json' with { type: 'json' };
import { categories, categoryIds, toolName } from '../src/data/categories.ts';
import { guides } from '../src/data/category-guides.ts';
import { scanRoute, scanAddress } from '../src/client/utils/address-type-checker.ts';

test('category steps match enabled tools in both directions', async () => {
  const membership = new Map(categoryIds.map((id) => [id, []]));
  for (const id of site.checks) {
    const { default: tool } = await import('../src/data/checks/' + id + '.ts');
    assert.ok(tool.categories.length, id);
    for (const category of tool.categories) membership.get(category).push(id);
  }
  for (const [category, expected] of membership) {
    const { steps, example } = guides[category];
    const actual = steps.map(([tool]) => tool).filter(Boolean);
    assert.deepEqual(actual.sort(), expected.sort(), category);
    assert.ok(
      site.checks.includes(example.followUp[0]) && !actual.includes(example.followUp[0]),
      category,
    );
  }
});

test('guides have distinct introductions, decisions and contextual links', () => {
  const incoming = new Set();
  const unique = new Set();
  for (const id of categoryIds) {
    const { title, tagline, description } = categories[id];
    const { question, steps, example, related } = guides[id];
    for (const text of [
      title,
      toolName(id),
      tagline,
      description,
      question,
      example.title,
      example.observation,
      example.explanation,
      ...steps.map((s) => s[2]),
    ]) {
      assert.ok(text.trim() && !unique.has(text), id + ' ' + text);
      unique.add(text);
    }
    const links = related.map(([key]) => key);
    assert.equal(new Set(links).size, links.length, id);
    for (const target of links) {
      assert.ok(categoryIds.includes(target) && target !== id, id);
      incoming.add(target);
    }
  }
  assert.deepEqual(incoming, new Set(categoryIds));
});

test('category reports preserve public page paths or restrict the input to a domain', () => {
  const target = 'http://example.com/docs/start?lang=zh&next=%2Fhome';
  for (const id of categoryIds) {
    const route = new URL(scanRoute(target + '#title', id), 'https://check.afeiii.com');
    assert.equal(route.pathname, '/' + id + '/example.com');
    assert.equal(route.search, '');
    const expected = ['domain', 'email'].includes(id) ? 'example.com' : target;
    assert.equal(scanAddress(id, 'example.com', route.hash), expected);
    if (route.hash) assert.equal(scanAddress(id, 'other.example', route.hash), '');
    for (const value of [
      'user@example.com',
      'https://user:pw@example.com',
      'ftp://example.com',
      'https://example.com:8000',
      '127.0.0.1',
      '*.example.com',
    ]) {
      assert.equal(scanRoute(value, id), '', id + ' ' + value);
    }
  }
});
