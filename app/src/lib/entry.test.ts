import { test } from "node:test";
import assert from "node:assert/strict";
import { deltas, readEntry } from "./entry.ts";

const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const base = { amount: "1,250.50", date: "2026-12-04" };

test("expense takes money from one account", () => {
  const r = readEntry(form({ ...base, type: "expense", category: "Food", from: "A", to: "B" }));
  assert.deepEqual(r, { type: "expense", amount: 125050, category: "Food", date: "2026-12-04", note: null, is_agency: false, from_account: "A", to_account: null });
});

test("income lands in one account, agency flag kept", () => {
  const r = readEntry(form({ ...base, type: "income", category: "Agency", to: "B", agency: "on", note: "  Logo job " }));
  assert.ok(typeof r !== "string");
  assert.equal(r.to_account, "B");
  assert.equal(r.from_account, null);
  assert.equal(r.is_agency, true);
  assert.equal(r.note, "Logo job");
});

test("transfer needs two different accounts and no category", () => {
  assert.equal(readEntry(form({ ...base, type: "transfer", from: "A", to: "A" })), "Pick two different accounts.");
  assert.equal(readEntry(form({ ...base, type: "transfer", from: "A" })), "Pick both accounts.");
  const r = readEntry(form({ ...base, type: "transfer", from: "A", to: "B", category: "Food" }));
  assert.ok(typeof r !== "string");
  assert.equal(r.category, null);
});

test("rejects bad input", () => {
  assert.equal(typeof readEntry(form({ ...base, type: "loan" })), "string");
  assert.equal(typeof readEntry(form({ ...base, type: "expense", amount: "0", category: "Food", from: "A" })), "string");
  assert.equal(typeof readEntry(form({ ...base, type: "expense", category: "Cars", from: "A" })), "string");
  assert.equal(typeof readEntry(form({ ...base, type: "expense", category: "Food" })), "string");
  assert.equal(typeof readEntry(form({ ...base, type: "expense", category: "Food", from: "A", date: "4/12/26" })), "string");
  assert.equal(typeof readEntry(form({ ...base, type: "income", category: "Food", to: "B" })), "string");
});

test("balances stay correct after add, edit and delete", () => {
  const list = [
    { id: 1, amount: 10000, from_account: null, to_account: "bank" }, // salary in
    { id: 2, amount: 2500, from_account: "bank", to_account: null }, // food out
    { id: 3, amount: 3000, from_account: "bank", to_account: "cash" }, // ATM
  ];
  assert.deepEqual(Object.fromEntries(deltas(list)), { bank: 4500, cash: 3000 });
  const edited = list.map((e) => (e.id === 2 ? { ...e, amount: 4000 } : e));
  assert.deepEqual(Object.fromEntries(deltas(edited)), { bank: 3000, cash: 3000 });
  const deleted = edited.filter((e) => e.id !== 3);
  assert.deepEqual(Object.fromEntries(deltas(deleted)), { bank: 6000 });
  // Total money only changes by income and expenses, never by transfers.
  const total = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);
  assert.equal(total(deltas(list)), 10000 - 2500);
});
