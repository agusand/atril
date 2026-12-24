import assert from "node:assert/strict";
import { test } from "node:test";
import { at, derivative, energyFunction, integrate, near, type Lagrangian, type State } from "./numerics.ts";

const { sin, cos, sqrt, acos } = Math;
const [m, a, g] = [1.3, 0.7, 9.8];
const critical = sqrt(g / a);
const W = 1.6 * critical;
const start: State = [0.4, 0.9];
const [duration, steps] = [4, 40000];

const motion = (w: number) => (_t: number, s: State): State => [at(s, 1), sin(at(s, 0)) * (w ** 2 * cos(at(s, 0)) - g / a)];
const h = (s: State): number => 0.5 * m * a ** 2 * (at(s, 1) ** 2 - (W * sin(at(s, 0))) ** 2) - m * g * a * cos(at(s, 0));
const energy = (s: State): number => 0.5 * m * a ** 2 * (at(s, 1) ** 2 + (W * sin(at(s, 0))) ** 2) - m * g * a * cos(at(s, 0));

test("point 2: the motion obeys Newton in the laboratory; h is conserved and T + V is not", () => {
  const path = integrate(motion(W), start, duration, steps);
  const dt = duration / steps;
  const place = (i: number): State => {
    const theta = at(path[i] ?? [], 0);
    return [a * sin(theta) * cos(W * i * dt), a * sin(theta) * sin(W * i * dt), -a * cos(theta)];
  };
  for (let i = 500; i < steps - 500; i += 1300) {
    const theta = at(path[i] ?? [], 0);
    const along = [cos(theta) * cos(W * i * dt), cos(theta) * sin(W * i * dt), sin(theta)];
    const pull = along.reduce((sum, e, c) => sum + (e * (at(place(i - 10), c) - 2 * at(place(i), c) + at(place(i + 10), c))) / (10 * dt) ** 2, 0);
    near(pull, -g * sin(theta), 1e-3, "tangential acceleration");
  }
  for (const s of path) near(h(s), h(start), 1e-10, "h");
  near(Math.min(...path.map(energy)), -7.1, 0.05, "lowest T + V");
  near(Math.max(...path.map(energy)), 13.1, 0.05, "highest T + V");
});

test("points 2 and 3: h is the energy function of L, and T + V = h + Ω lz", () => {
  const place = (theta: number, t: number): State => [a * sin(theta) * cos(W * t), a * sin(theta) * sin(W * t), -a * cos(theta)];
  const velocity = (theta: number, rate: number, t: number): State =>
    [0, 1, 2].map((c) => derivative((e) => at(place(theta + rate * e, t + e), c), 0, 1e-4));
  const L: Lagrangian = (q, v, t) => {
    const speeds = velocity(at(q, 0), at(v, 0), t);
    return 0.5 * m * speeds.reduce((sum, c) => sum + c ** 2, 0) - m * g * at(place(at(q, 0), t), 2);
  };
  for (const [theta, rate, t] of [[0.4, 0.9, 0], [1.3, -2, 0.7], [2.5, 3, 1.9]] as const) {
    near(energyFunction(L, { q: [theta], v: [rate], t }), h([theta, rate]), 1e-5, "h");
    const [r, v] = [place(theta, t), velocity(theta, rate, t)];
    near(energy([theta, rate]) - h([theta, rate]), W * m * (at(r, 0) * at(v, 1) - at(r, 1) * at(v, 0)), 1e-5, "Ω lz");
  }
});

test("point 3: the motor's work is the change of T + V", () => {
  const path = integrate((t, s) => [...motion(W)(t, s), 2 * m * (a * W) ** 2 * sin(at(s, 0)) * cos(at(s, 0)) * at(s, 1)], [...start, 0], duration, steps);
  for (const s of path) near(at(s, 2), energy(s) - energy(start), 1e-8, "work");
});

test("point 4: frequencies about the equilibria", () => {
  const measured = (w: number, rest: number): number => {
    const crossings: number[] = [];
    const path = integrate(motion(w), [rest + 1e-4, 0], 6, 60000);
    path.forEach((s, i) => {
      const [before, now] = [at(path[i - 1] ?? s, 0) - rest, at(s, 0) - rest];
      if (before * now < 0) crossings.push((i - 1 + before / (before - now)) * 1e-4);
    });
    return (2 * Math.PI) / (at(crossings, 2) - at(crossings, 0));
  };
  const tilted = acos(g / (a * W ** 2));
  near(measured(W, tilted), W * sin(tilted), 1e-3, "tilted");
  near(measured(0.6 * critical, 0), sqrt(critical ** 2 - (0.6 * critical) ** 2), 1e-3, "bottom");
});

test("point 5: with a free hoop E and p are conserved, and h is the limit of E - IΩ²/2", () => {
  const gap = (I: number): number => {
    const inertia = (theta: number): number => I + m * (a * sin(theta)) ** 2;
    const p = I * W;
    const total = (s: State): number =>
      0.5 * m * (a * at(s, 1)) ** 2 + 0.5 * inertia(at(s, 0)) * at(s, 2) ** 2 - m * g * a * cos(at(s, 0));
    const first: State = [...start, p / inertia(at(start, 0))];
    const path = integrate((_t, s) => {
      const [theta, w, f] = [at(s, 0), at(s, 1), at(s, 2)];
      return [w, sin(theta) * (f ** 2 * cos(theta) - g / a), (-2 * m * a ** 2 * sin(theta) * cos(theta) * w * f) / inertia(theta)];
    }, first, 2, 20000);
    for (const s of path) {
      near(total(s) / total(first), 1, 1e-10, "E");
      near((inertia(at(s, 0)) * at(s, 2)) / p, 1, 1e-10, "p");
    }
    return Math.max(...path.map((s) => Math.abs(total(s) - 0.5 * I * W ** 2 - h(s))));
  };
  const quotient = gap(100) / gap(1000);
  assert.ok(quotient > 9 && quotient < 11, `ten times the inertia divides the gap by ${quotient}`);
});
