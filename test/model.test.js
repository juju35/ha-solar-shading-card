import test from "node:test";
import assert from "node:assert/strict";
import { calculate as calc } from "../src/model.js";
test("north wrap", () => assert.ok(calc(355, 15, 5, 0, 26, 24).close > 90));
test("night", () => assert.equal(calc(180, -10, 180, 0, 30, 24).close, 0));
test("cool", () => assert.equal(calc(180, 30, 180, 0, 18, 24).close, 0));
test("obstacle", () =>
  assert.equal(calc(180, 20, 180, 25, 30, 24).exposure, 0));
test("invalid", () => assert.equal(calc(NaN, 10, 0, 0, 24, 24), null));
