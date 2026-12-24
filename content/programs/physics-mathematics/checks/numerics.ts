import assert from "node:assert/strict";

export type State = readonly number[];

/** Classical fourth-order Runge–Kutta with a fixed step. Returns every state, the initial one included. */
export function integrate(rate: (t: number, y: State) => State, start: State, duration: number, steps: number): State[] {
  const h = duration / steps;
  const shift = (y: State, k: State, by: number): State => y.map((value, i) => value + by * at(k, i));
  const states: State[] = [start];
  let y = start;
  for (let n = 0; n < steps; n++) {
    const t = n * h;
    const k1 = rate(t, y);
    const k2 = rate(t + h / 2, shift(y, k1, h / 2));
    const k3 = rate(t + h / 2, shift(y, k2, h / 2));
    const k4 = rate(t + h, shift(y, k3, h));
    y = y.map((value, i) => value + (h / 6) * (at(k1, i) + 2 * at(k2, i) + 2 * at(k3, i) + at(k4, i)));
    states.push(y);
  }
  return states;
}

/** Simpson's rule on an even number of intervals. */
export function integral(f: (x: number) => number, from: number, to: number, intervals = 4000): number {
  const h = (to - from) / intervals;
  let sum = f(from) + f(to);
  for (let i = 1; i < intervals; i++) sum += (i % 2 === 1 ? 4 : 2) * f(from + i * h);
  return (sum * h) / 3;
}

export function derivative(f: (x: number) => number, x: number, h = 1e-5): number {
  return (f(x + h) - f(x - h)) / (2 * h);
}

/** Solves an increasing function for a value by bisection. */
export function solveIncreasing(f: (x: number) => number, value: number, low: number, high: number): number {
  for (let i = 0; i < 200; i++) {
    const middle = (low + high) / 2;
    if (f(middle) < value) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/** Repeatable pseudo-random numbers in [low, high). */
export function randomSource(seed: number): (low: number, high: number) => number {
  let state = seed;
  return (low, high) => {
    state = (state * 48271) % 2147483647;
    return low + ((high - low) * state) / 2147483647;
  };
}

export function at(values: State, index: number): number {
  const value = values[index];
  if (value === undefined) throw new RangeError(`No component ${index}`);
  return value;
}

export function last(states: readonly State[]): State {
  const state = states.at(-1);
  if (state === undefined) throw new RangeError("No states");
  return state;
}

export function near(actual: number, expected: number, tolerance: number, what: string): void {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} is not within ${tolerance} of ${expected}`);
}

/** A Lagrangian of coordinates, velocities and time. */
export type Lagrangian = (q: State, v: State, t: number) => number;
export interface Moment { readonly q: State; readonly v: State; readonly t: number }

/** The energy function h = Σ v ∂L/∂v - L, straight from L. */
export function energyFunction(L: Lagrangian, { q, v, t }: Moment): number {
  return v.reduce((sum, rate, k) => sum + rate * momentum(L, { q, v, t }, k), 0) - L(q, v, t);
}

/** What is left of Euler's equation for coordinate k at the middle of three moments `dt` apart. */
export function eulerDefect(L: Lagrangian, [before, now, after]: readonly [Moment, Moment, Moment], k: number): number {
  const force = derivative((x) => L(replace(now.q, k, x), now.v, now.t), at(now.q, k), 1e-4);
  return (momentum(L, after, k) - momentum(L, before, k)) / (after.t - before.t) - force;
}

function momentum(L: Lagrangian, { q, v, t }: Moment, k: number): number {
  return derivative((rate) => L(q, replace(v, k, rate), t), at(v, k), 1e-3);
}

function replace(values: State, index: number, value: number): State {
  return values.map((old, i) => (i === index ? value : old));
}

/** Every `stride`-th triple of neighbouring moments of a path whose states hold the coordinates and then their rates. */
export function triples(path: readonly State[], dt: number, stride = 50): [Moment, Moment, Moment][] {
  const moment = (i: number): Moment => {
    const state = path[i] ?? [];
    return { q: state.slice(0, state.length / 2), v: state.slice(state.length / 2), t: i * dt };
  };
  const found: [Moment, Moment, Moment][] = [];
  for (let i = 1; i < path.length - 1; i += stride) found.push([moment(i - 1), moment(i), moment(i + 1)]);
  return found;
}
