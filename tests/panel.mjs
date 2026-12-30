import assert from "node:assert/strict";
import { panel } from "../backend/panel.ts";
import { demo } from "../lib/demo.ts";
const r = {
  contents: 20000,
  claims: "None",
  excess: 350,
  cover: "Contents only",
};
const [quote] = demo.quote(r);
const valid = {
  quote,
  reference: "test",
  expires: new Date(Date.now() + 60000).toISOString(),
  documents: ["https://example.invalid/demo"],
};
const sources = [
  async () => [valid],
  async () => [],
  async () => [{ ...valid, expires: "2000-01-01" }],
  async () => {
    throw Error("upstream");
  },
  async () => new Promise(() => {}),
  async () => [{ ...valid, quote: { ...quote, annual: -1 } }],
];
const rows = await panel(
  sources.map((request, i) => ({ name: String(i), request })),
  r,
  50,
);
assert.deepEqual(
  rows.map((row) => row.status),
  ["quoted", "declined", "invalid", "unavailable", "timeout", "invalid"],
);
assert.equal(rows[0].offers[0].quote.limits.buildings, 0);
console.log("Synthetic adapter checks passed");
