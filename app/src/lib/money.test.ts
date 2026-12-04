import { test } from 'node:test';
import assert from 'node:assert/strict';
import { amountInput, formatINR, formatMoney, fxToPaise, goldPerGramINR, goldToPaise, parseAmount } from './money.ts';

test('Indian grouping', () => {
  assert.equal(formatINR(84250000), '₹8,42,500');
  assert.equal(formatINR(0), '₹0');
  assert.equal(formatINR(-34000), '-₹340');
  assert.equal(formatINR(1234567890), '₹1,23,45,679');
  assert.match(formatMoney(120050, 'USD'), /1,200\.50/);
});

test('parse amounts', () => {
  assert.equal(parseAmount('8,42,500'), 84250000);
  assert.equal(parseAmount('₹ 12.5'), 1250);
  assert.equal(parseAmount('0.05'), 5);
  assert.equal(parseAmount('0'), 0);
  for (const bad of ['', '-5', '1.234', 'abc', '1e5', '.5']) assert.equal(parseAmount(bad), null, bad);
  assert.equal(amountInput(84250050), '842500.50');
  assert.equal(amountInput(100), '1');
  assert.equal(parseAmount(amountInput(1999)), 1999);
});

test('conversions', () => {
  assert.equal(fxToPaise(120000, 84.5), 10140000); // $1,200 at ₹84.5 = ₹1,01,400
  assert.equal(goldToPaise(10.5, 7000), 7350000); // 10.5 g at ₹7,000 = ₹73,500
});

test('gold per gram', () => {
  const r = goldPerGramINR(3110.34768, 1);
  assert.equal(Math.round(r.GOLD24), 100);
  assert.equal(Math.round(r.GOLD22 * 100), 9167);
});
