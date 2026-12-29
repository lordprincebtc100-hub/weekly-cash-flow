import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, example } from "../site/engine.js";
const [options, rows] = example;
test("worked example", () => {
  const result = calculate(options, rows);
  assert.equal(result[0], "350.00");
  assert.equal(result[2].length, rows.length);
});
test("row boundaries", () => {
  assert.throws(() => calculate(options, []));
  assert.throws(() => calculate(options, Array(51).fill(rows[0])));
  assert.equal(calculate(options, Array(50).fill(rows[0]))[2].length, 50);
});
test("reject missing or malformed values", () => {
  for (const v of [
    "",
    null,
    NaN,
    "-1",
    "1e4",
    "0.0000001",
    "1,000",
    "9".repeat(40),
  ]) {
    assert.throws(() => calculate([v], rows));
    assert.throws(() => calculate(options, [[v]]));
  }
});
test("domain boundaries", () => {
  assert.equal(calculate([10, 30], [[50, 0]])[0], "20.00");
  assert.equal(calculate([0, 0], [[0, 1]])[0], "1.00");
});

test("reject malformed shapes and preserve the original inputs", () => {
  const copy = structuredClone(example);
  assert.throws(() => calculate([], rows));
  assert.throws(() => calculate(options, new Array(1)));
  assert.throws(() => calculate(options, [[...rows[0], 1]]));
  const invalid = structuredClone(rows);
  invalid[0][0] = [invalid[0][0]];
  assert.throws(() => calculate(options, invalid));
  calculate(options, rows);
  assert.deepEqual(example, copy);
});

test("Recovery after a shortfall", () => {
  const report = calculate([500, 400], [[0, 200], [300, 0]]);
  assert.equal(report[0], "100.00");
  assert.match(report[3], /Week 1.*600.00/);
});

test("a covered week can still have a possible pre-receipt shortfall", () => {
  const report = calculate([500, 400], [[300, 300]]);
  assert.equal(report[0], "0.00");
  assert.equal(report[2][0][2], "500.00");
  assert.match(report[2][0][0], /covered at week end/);
  assert.match(report[2][0][1], /Possible pre-receipt low 200.00.*Possible timing gap 200.00/);
  assert.match(report[3], /possible reserve gap 200.00.*Week 1/);
});

test("the timing bound preserves earlier risk after later cash recovery", () => {
  const report = calculate([100, 100], [[1000, 200], [0, 100]]);
  assert.equal(report[0], "0.00");
  assert.match(report[3], /possible reserve gap 200.00.*Week 1/);
  assert.match(report[2][1][1], /No timing gap/);
});

test("no possible timing gap when all expenses fit the reserve", () => {
  const report = calculate([100, 40], [[0, 60], [5, 0]]);
  assert.match(report[3], /possible reserve gap 0.00.*reserve still covered/);
});
