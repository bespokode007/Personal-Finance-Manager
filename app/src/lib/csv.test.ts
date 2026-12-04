import { test } from "node:test";
import assert from "node:assert/strict";
import { cell, toCSV } from "./csv.ts";

test("csv cells are safe", () => {
  assert.equal(cell('He said "hi", ok'), '"He said ""hi"", ok"');
  assert.equal(cell("=HYPERLINK(1)"), `"'=HYPERLINK(1)"`);
  assert.equal(cell(null), '""');
  assert.equal(cell(1250.5), '"1250.5"');
  assert.equal(toCSV([["a", "b"], [1, 2]]), '"a","b"\r\n"1","2"\r\n');
});
