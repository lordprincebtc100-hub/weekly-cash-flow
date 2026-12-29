import test from "node:test";
import assert from "node:assert/strict";
import { example } from "../site/engine.js";
import { stress, encode, decode } from "../site/plan.js";

const plan = [example[0].map(String), example[1].map(r => r.map(String)), example[2]];
test("scenario is independent of the editable plan", () => {
  const before = structuredClone(plan);
  assert.equal(stress(...plan)[0], "750.00");
  assert.deepEqual(plan, before);
});
test("restore recomputes validated fields", () => {
  assert.deepEqual(decode(encode(...plan)), plan);
  assert.throws(() => decode(encode(...plan).replace("/v1", "/v2")));
  assert.throws(() => decode(encode(plan[0], plan[1], [])));
  assert.throws(() => decode(encode(plan[0], plan[1].map(row => row.map(() => "-1")), plan[2])));
});

test("reopen a plan containing pasted amounts with surrounding spaces", () => {
  const pasted = plan[1].map(row => row.map(value => " " + value + " "));
  assert.deepEqual(decode(encode(plan[0], pasted, plan[2])), plan);
});
