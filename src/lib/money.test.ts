import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatINR, goldPerGramINR } from './money.ts';

test('Indian grouping', () => {
  assert.equal(formatINR(84250000), '₹8,42,500');
  assert.equal(formatINR(0), '₹0');
  assert.equal(formatINR(-34000), '-₹340');
  assert.equal(formatINR(1234567890), '₹1,23,45,679');
});

test('gold per gram', () => {
  const r = goldPerGramINR(3110.34768, 1);
  assert.equal(Math.round(r.GOLD24), 100);
  assert.equal(Math.round(r.GOLD22 * 100), 9167);
});
