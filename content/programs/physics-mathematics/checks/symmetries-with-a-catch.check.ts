import { test } from "node:test";
import { at, derivative, integral, integrate, last, near, randomSource, type State } from "./numerics.ts";

const { sqrt, PI, hypot } = Math;

test("points 1 and 2: the change of L is the stated total derivative", () => {
  const random = randomSource(5);
  for (let i = 0; i < 1000; i++) {
    const [m, g, s, u, x, v, t] = [random(0.1, 3), random(-3, 3), random(-3, 3), random(-3, 3), random(-3, 3), random(-3, 3), random(-3, 3)];
    const along = (F: (x: number, t: number) => number): number => derivative((d) => F(x + v * d, t + d), 0, 1e-3);
    near(0.5 * m * (v + s * u) ** 2 - 0.5 * m * v ** 2, along((q, r) => m * s * u * q + 0.5 * m * (s * u) ** 2 * r), 1e-8, "boost");
    near(-m * g * (x + s) + m * g * x, along((_q, r) => -m * g * s * r), 1e-8, "shift");
  }
});

test("point 1: two interacting bodies conserve MR - Pt", () => {
  const [m1, m2] = [1, 2];
  const start: State = [0, 3, 0.2, -0.3];
  const spring = (_t: number, s: State): State => {
    const pull = 1.7 * (at(s, 1) - at(s, 0) - 1);
    return [at(s, 2), at(s, 3), pull / m1, -pull / m2];
  };
  const charge = (s: State, t: number): number => m1 * at(s, 0) + m2 * at(s, 1) - t * (m1 * at(s, 2) + m2 * at(s, 3));
  near(charge(last(integrate(spring, start, 5, 5000)), 5), charge(start, 0), 1e-9, "MR - Pt");
});

// Kepler with m = k = 1, semi-major axis 1 and eccentricity 0.6, from the pericentre.
const start: State = [0.4, 0, 0, 2];
const period = 2 * PI;
const steps = 40000;
const kepler = (_t: number, s: State): State => {
  const cube = hypot(at(s, 0), at(s, 1)) ** 3;
  return [at(s, 2), at(s, 3), -at(s, 0) / cube, -at(s, 1) / cube];
};
const kinetic = (s: State): number => 0.5 * (at(s, 2) ** 2 + at(s, 3) ** 2);
const potential = (s: State): number => -1 / hypot(at(s, 0), at(s, 1));
const orbit = integrate(kepler, start, period, steps);
const average = (f: (s: State) => number, path: readonly State[]): number => integral((i) => f(path[Math.round(i)] ?? []), 0, steps, steps) / steps;

test("point 3: scaling sends orbits to orbits and multiplies the action by sqrt(λ)", () => {
  const scale = 2.5;
  const bigger = integrate(kepler, [scale * 0.4, 0, 0, 2 / sqrt(scale)], period * scale ** 1.5, steps);
  bigger.forEach((s, i) => near(at(s, 0), scale * at(orbit[i] ?? [], 0), 1e-9, "x of the scaled orbit"));
  const action = (path: readonly State[]): number => average((s) => kinetic(s) - potential(s), path);
  near((action(bigger) * scale ** 1.5) / action(orbit), sqrt(scale), 1e-9, "ratio of actions");
});

test("point 3: instead of a constant, the virial relation", () => {
  const energy = kinetic(start) + potential(start);
  const charge = (i: number): number => {
    const s = orbit[i] ?? [];
    return at(s, 0) * at(s, 2) + at(s, 1) * at(s, 3) - (1.5 * energy * i * period) / steps;
  };
  for (let i = 100; i < steps - 100; i += 777) {
    const s = orbit[i] ?? [];
    near((charge(i + 5) - charge(i - 5)) / ((10 * period) / steps), (kinetic(s) - potential(s)) / 2, 1e-5, "d/dt(p·r - 3ht/2)");
  }
  near(2 * average(kinetic, orbit) + average(potential, orbit), 0, 1e-9, "2<T> + <V>");
});
