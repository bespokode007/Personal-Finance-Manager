import { test } from "node:test";
import assert from "node:assert/strict";
import { toRupeeRates } from "./rates.ts";

const fx = { result: "success", rates: { USD: 1, INR: 84, AED: 3.6725 } };

test("converts to rupees per unit and per gram", () => {
  const r = toRupeeRates(fx, { price: 3110.34768 }, ["USD", "AED"]);
  assert.equal(r.USD, 84);
  assert.equal(r.AED, 22.8727); // 84 / 3.6725
  assert.equal(r.GOLD24, 8400); // 100 USD/g × 84
  assert.equal(r.GOLD22, 7700);
});

test("bad replies throw instead of saving nonsense", () => {
  assert.throws(() => toRupeeRates({ result: "error" }, { price: 1 }, []));
  assert.throws(() => toRupeeRates(fx, { price: 0 }, []));
  assert.throws(() => toRupeeRates(fx, null, []));
  assert.throws(() => toRupeeRates(fx, { price: 3000 }, ["XYZ"]));
});
