import assert from "node:assert/strict";
import { it } from "node:test";
import { suggest, type Tried } from "../src/figures/action/exploration.ts";

it("proposes only what the person has not tried, and never says what will happen", () => {
  const everywhere = { from: 1, to: 3 };
  const once = { from: 1.6, to: 1.6 };
  const cases: readonly [Tried, "free" | "oscillator", string][] = [
    [{ free: null, oscillator: null }, "free", "bend"],
    [{ free: once, oscillator: null }, "oscillator", "bend"],
    [{ free: once, oscillator: null }, "free", "other-duration"],
    [{ free: null, oscillator: { from: 1.6, to: 3 } }, "oscillator", "other-duration"],
    [{ free: null, oscillator: everywhere }, "oscillator", "look-back"],
    [{ free: once, oscillator: everywhere }, "free", "other-duration"],
  ];
  for (const [tried, system, expected] of cases) assert.equal(suggest(tried, system), expected, JSON.stringify([tried, system]));
});
