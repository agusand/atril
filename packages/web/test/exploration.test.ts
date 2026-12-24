import assert from "node:assert/strict";
import { it } from "node:test";
import { suggest, type Tried } from "../src/figures/action/exploration.ts";

it("proposes only what the person has not tried, and never says what will happen", () => {
  const everywhere = { from: 1, to: 3 };
  const cases: readonly [Tried, "free" | "oscillator", string][] = [
    [{ free: null, oscillator: null }, "free", "bend"],
    [{ free: null, oscillator: null }, "oscillator", "bend"],
    [{ free: { from: 1.6, to: 1.6 }, oscillator: null }, "free", "other-force"],
    [{ free: { from: 1.6, to: 1.6 }, oscillator: { from: 1.6, to: 1.6 } }, "oscillator", "other-duration"],
    [{ free: { from: 1.6, to: 1.6 }, oscillator: { from: 1.6, to: 3 } }, "oscillator", "other-duration"],
    [{ free: { from: 1.6, to: 1.6 }, oscillator: everywhere }, "oscillator", "look-back"],
    [{ free: { from: 1.6, to: 1.6 }, oscillator: everywhere }, "free", "other-duration"],
    [{ free: everywhere, oscillator: null }, "free", "other-force"],
  ];
  for (const [tried, system, expected] of cases) assert.equal(suggest(tried, system), expected, JSON.stringify([tried, system]));
});
