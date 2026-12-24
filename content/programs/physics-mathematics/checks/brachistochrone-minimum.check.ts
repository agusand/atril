import assert from "node:assert/strict";
import { test } from "node:test";
import { derivative, integral, near, randomSource, solveIncreasing } from "./numerics.ts";

const { sin, cos, sqrt, PI } = Math;
const g = 9.8;
const ratio = (q: number): number => (q - sin(q)) / (1 - cos(q));

function cycloidTo(a: number, b: number) {
  const end = solveIncreasing(ratio, a / b, 1e-6, 2 * PI - 1e-6);
  const r = b / (1 - cos(end));
  return { end, r, time: sqrt(r / g) * end };
}

/** Travel time of the cycloid plus a sum of sines, with x = a u³ to tame the start. */
function travelTime(a: number, b: number, waves: readonly number[]): number {
  const { end, r } = cycloidTo(a, b);
  return integral((u) => {
    const x = a * Math.max(u, 1e-6) ** 3;
    const q = solveIncreasing((p) => r * (p - sin(p)), x, 0, end);
    let y = r * (1 - cos(q));
    let slope = sin(q) / (1 - cos(q));
    waves.forEach((size, i) => {
      const k = ((i + 1) * PI) / a;
      y += size * sin(k * x);
      slope += size * k * cos(k * x);
    });
    return y > 0 ? sqrt((1 + slope ** 2) / (2 * g * y)) * 3 * a * Math.max(u, 1e-6) ** 2 : Infinity;
  }, 0, 1, 800);
}

test("point 1: the cycloid solves Euler's equation and one of them reaches each end point", () => {
  const r = 0.5;
  const y = (q: number): number => r * (1 - cos(q));
  const slope = (q: number): number => sin(q) / (1 - cos(q));
  const momentum = (q: number): number => slope(q) / sqrt((1 + slope(q) ** 2) * y(q));
  for (const q of [0.5, 1, 2, 3, 4, 5, 6]) {
    near(derivative(momentum, q) / y(q), -0.5 * sqrt(1 + slope(q) ** 2) * y(q) ** -1.5, 1e-5, `Euler at ${q}`);
  }
  for (let i = 2; i < 2000; i++) assert.ok(ratio((i * PI) / 1000) > ratio(((i - 1) * PI) / 1000), "x/y increases");
});

test("points 1 and 3: the time is sqrt(r/g) θ, and no competitor is faster", () => {
  const random = randomSource(7);
  for (const [a, b] of [[1, 1], [1, 0.3], [4, 1]] as const) {
    const { time } = cycloidTo(a, b);
    near(travelTime(a, b, []), time, 1e-7, `time to (${a}, ${b})`);
    for (let i = 0; i < 20; i++) {
      const waves = [random(-0.12, 0.12) * b, random(-0.12, 0.12) * b, random(-0.12, 0.12) * b];
      assert.ok(travelTime(a, b, waves) > time, `faster than the cycloid to (${a}, ${b}): ${waves}`);
    }
  }
  near(cycloidTo(1, 1).time, 0.583, 5e-4, "cycloid to (1, 1)");
  near(sqrt((2 * 2) / g), 0.639, 5e-4, "straight line to (1, 1)");
  near(cycloidTo(1e-3, 1).time, sqrt(2 / g), 1e-4, "free fall");
});

test("point 3: the inequality behind the proof", () => {
  const random = randomSource(11);
  for (let i = 0; i < 20000; i++) {
    const [z, z0, p, p0] = [random(0.05, 5), random(0.05, 5), random(-5, 5), random(-5, 5)];
    const n0 = Math.hypot(1 / z0, p0);
    assert.ok(Math.hypot(1 / z, p) >= n0 - (z - z0) / (z0 ** 3 * n0) + (p0 * (p - p0)) / n0 - 1e-9, `${z} ${z0} ${p} ${p0}`);
  }
});

test("point 4: an equator arc longer than π is neither a minimum nor a maximum", () => {
  const change = (length: number, k: number): number => {
    const w = (k * PI) / length;
    return integral((s) => Math.hypot(0.1 * w * cos(w * s), cos(0.1 * sin(w * s))), 0, length) - length;
  };
  near(change(4, 1), -0.00382, 1e-5, "length 4, k = 1");
  near(change(4, 2), 0.0146, 1e-4, "length 4, k = 2");
  assert.ok(change(2.5, 1) > 0, "a short arc is not shortened by the same variation");
});
