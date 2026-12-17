import test from "node:test";
import assert from "node:assert/strict";
import { calculate as calc } from "../src/solar-math.js";
test("north wrap", () => assert.ok(calc(355, 15, 5, 0, 26, 24).close > 90));
test("night", () => assert.equal(calc(180, -10, 180, 0, 30, 24).close, 0));
test("cool", () => assert.equal(calc(180, 30, 180, 0, 18, 24).close, 0));
test("obstacle", () =>
  assert.equal(calc(180, 20, 180, 25, 30, 24).exposure, 0));
test("invalid", () => assert.equal(calc(NaN, 10, 0, 0, 24, 24), null));

import {
  localDay,
  position,
  schedule,
  obstruction,
} from "../src/solar-math.js";
test("equinox near zenith at equator", () =>
  assert.ok(position(Date.UTC(2026, 2, 20, 12), 0, 0).el > 87));
test("Paris spring and autumn transitions", () => {
  assert.equal(
    localDay(Date.UTC(2026, 2, 29, 12), "Europe/Paris", 48, 2).length,
    276,
  );
  assert.equal(
    localDay(Date.UTC(2026, 9, 25, 12), "Europe/Paris", 48, 2).length,
    300,
  );
});
test("mask crosses north", () =>
  assert.equal(
    obstruction({ obstacles: [{ from: 340, to: 20, height: 30 }] }, 5),
    30,
  ));
test("split around obstruction", () => {
  const r = schedule(
    [150, 180, 210].map((az, i) => ({ az, el: 20, time: i * 300000 })),
    {
      azimuth: 180,
      threshold: 25,
      obstacles: [{ from: 170, to: 190, height: 30 }],
    },
    27,
  );
  assert.equal(r.ranges.length, 2);
  assert.ok(r.ranges[0].close > 0);
});
