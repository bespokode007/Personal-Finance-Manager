import { test } from "node:test";
import assert from "node:assert/strict";
import { addMonths, dayLabel, daysBetween, monthProgress, monthStart, nextRenewal, todayIST } from "./dates.ts";

test("today in India time", () => {
  assert.equal(todayIST(new Date("2026-12-04T20:00:00Z")), "2026-12-05"); // 1:30 am IST next day
  assert.equal(todayIST(new Date("2026-12-04T10:00:00Z")), "2026-12-04");
});

test("month arithmetic", () => {
  assert.equal(monthStart("2026-12-04"), "2026-12-01");
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2028-01-31", 1), "2028-02-29");
  assert.equal(addMonths("2026-12-15", 1), "2027-01-15");
  assert.equal(addMonths("2026-03-10", -3), "2025-12-10");
  assert.equal(daysBetween("2026-12-01", "2026-12-04"), 3);
  assert.equal(daysBetween("2026-12-31", "2027-01-01"), 1);
});

test("next renewal rolls forward by cycle", () => {
  assert.equal(nextRenewal("2026-12-10", "monthly", "2026-12-04"), "2026-12-10");
  assert.equal(nextRenewal("2026-09-10", "monthly", "2026-12-04"), "2026-12-10");
  assert.equal(nextRenewal("2026-12-04", "monthly", "2026-12-04"), "2026-12-04");
  assert.equal(nextRenewal("2024-03-01", "yearly", "2026-12-04"), "2027-03-01");
  assert.equal(nextRenewal("2026-01-31", "monthly", "2026-03-01"), "2026-03-31");
});

test("month progress", () => {
  assert.deepEqual(monthProgress("2026-12-01"), { gone: 0, daysLeft: 31 });
  assert.equal(monthProgress("2026-12-31").daysLeft, 1);
  assert.equal(dayLabel("2026-12-04", "2026-12-04"), "Today");
  assert.equal(dayLabel("2026-12-03", "2026-12-04"), "Yesterday");
});
