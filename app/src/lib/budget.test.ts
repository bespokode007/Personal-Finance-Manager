import { test } from "node:test";
import assert from "node:assert/strict";
import { envelopeStatus, spentByCategory } from "./budget.ts";

test("envelope levels", () => {
  assert.deepEqual(envelopeStatus(5000, 10000), { pct: 50, level: "ok", text: "₹50 left" });
  assert.equal(envelopeStatus(8000, 10000).level, "warn");
  assert.equal(envelopeStatus(7999, 10000).level, "ok");
  assert.deepEqual(envelopeStatus(10000 + 34000, 10000), { pct: 100, level: "over", text: "₹340 over" });
  assert.equal(envelopeStatus(10000, 10000).level, "warn");
  assert.equal(envelopeStatus(0, 0).text, "No budget set");
  assert.equal(envelopeStatus(500, 0).level, "over");
});

test("household spend skips agency, income, transfers and other months", () => {
  const e = (o: object) => ({ type: "expense", amount: 1000, category: "Food", date: "2026-12-03", is_agency: false, ...o }) as never;
  const m = spentByCategory(
    [e({}), e({ amount: 500 }), e({ is_agency: true }), e({ type: "income" }), e({ type: "transfer", category: null }), e({ date: "2026-11-30" }), e({ category: "Personal" })],
    "2026-12-01",
  );
  assert.deepEqual(Object.fromEntries(m), { Food: 1500, Personal: 1000 });
});
