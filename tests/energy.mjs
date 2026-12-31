import assert from "node:assert/strict";
import { compareEnergy } from "../lib/energy.ts";
import snapshot from "../lib/octopus.json" with { type: "json" };
import good from "../lib/good-energy.json" with { type: "json" };
const keys = Object.keys(good);
assert.equal(keys.length, 14);
for (const region of keys) {
  const [e, s, g, h] = good[region];
  const rows = [
    ...snapshot.map((d) => ({
      code: d.code,
      electric: d.electricity[region],
      gas: d.gas[region],
    })),
    { code: "good", electric: [e, s], gas: [g, h] },
  ];
  for (const gas of [undefined, 0, 9500]) {
    const q = compareEnergy(rows, { electricity: 2500, gas });
    assert.equal(q.length, 3);
    for (const [i, t] of q.entries()) {
      const { annual, standing, usage } = t.price;
      assert.equal(annual, standing + usage);
      assert.ok(!i || annual >= q[i - 1].price.annual);
      const expected =
        2500 * t.electric[0] +
        365 * t.electric[1] +
        (gas === undefined ? 0 : gas * t.gas[0] + 365 * t.gas[1]);
      assert.ok(Math.abs(annual - expected) < 0.500001);
    }
  }
}
const a = {
  code: "A",
  kind: "fixed",
  electric: [100.5, 0, 0],
  gas: [1, 1, 400],
};
const b = { ...a, code: "B", kind: "custom", electric: [100.5, 0] };
const u = { electricity: 1 };
assert.equal(compareEnergy([a], u)[0].price.annual, 101);
assert.deepEqual(
  compareEnergy([b, a], u).map((t) => t.code),
  ["A", "B"],
);
assert.equal(compareEnergy([b, a], u, "free").length, 1);
assert.equal(compareEnergy([a], { ...u, gas: 0 }, "free").length, 0);
assert.throws(() => compareEnergy([a], { electricity: -1 }));
assert.throws(() => compareEnergy([{ ...a, electric: [NaN, 1] }], u));
console.log(
  "14 regions, dual fuel, rounding, ties, fees and invalid data passed",
);
