import { test } from "node:test";
import assert from "node:assert/strict";
import { lastMonths, monthInOut, upcoming } from "./home.ts";

test("in and out skip transfers and other months", () => {
  const e = (type: string, amount: number, date = "2026-12-02", is_agency = false) => ({ type, amount, date, is_agency }) as never;
  const list = [e("income", 100000), e("expense", 2500), e("transfer", 9999), e("expense", 500, "2026-11-30"), e("income", 30000, "2026-12-03", true)];
  assert.deepEqual(monthInOut(list, "2026-12-01"), { in: 130000, out: 2500 });
  assert.deepEqual(monthInOut(list, "2026-12-01", true), { in: 30000, out: 0 });
  assert.deepEqual(monthInOut(list, "2026-12-01", false), { in: 100000, out: 2500 });
});

test("coming up: renewals and returns, 3-day reminder, overdue kept", () => {
  const subs = [
    { id: "n", name: "Netflix", amount: 64900, cycle: "monthly" as const, renews_on: "2026-11-06" },
    { id: "y", name: "Domain", amount: 99900, cycle: "yearly" as const, renews_on: "2027-06-01" },
  ];
  const deps = [
    { id: "a", return_amount: 5000000, returns_on: "2026-12-20", status: "active" },
    { id: "b", return_amount: 100, returns_on: "2026-12-01", status: "active" },
    { id: "c", return_amount: 100, returns_on: "2026-12-05", status: "returned" },
  ];
  const u = upcoming(subs, deps, "2026-12-04");
  assert.deepEqual(u.map((x) => [x.id, x.date, x.days, x.soon]), [
    ["b", "2026-12-01", -3, true],
    ["n", "2026-12-06", 2, true],
    ["a", "2026-12-20", 16, false],
  ]);
});

test("last six months", () => {
  assert.deepEqual(lastMonths("2027-02-01", 3), ["2026-12-01", "2027-01-01", "2027-02-01"]);
  assert.equal(lastMonths("2026-12-01", 6)[0], "2026-07-01");
});
