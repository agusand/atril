/**
 * One particle that goes from -REACH to +REACH in a fixed time, free or tied to a spring centred at the origin.
 *
 * Units: kilograms, metres and seconds, so the action is in joule seconds. The path is the real motion plus a
 * deviation ε₁ sin(πt/τ) + ε₂ sin(2πt/τ), which vanishes at both ends. The person drags two points of it, and each one
 * moves a single term: the middle sets ε₁, which bends the whole path, and the point at a quarter of the time sets ε₂,
 * which leaves the middle where it is. So one point dragged alone shows one case of the theory, never a mixture.
 */
export type System = "free" | "oscillator";

export interface Experiment {
  system: System;
  /** Seconds between the two ends. */
  duration: number;
  /** ε₁ and ε₂, in metres. */
  bends: readonly [number, number];
}

/** Position and velocity at one instant. */
export interface Motion { x: number; v: number }

export const MASS = 1;
export const REACH = 1;
/** Period of the oscillator. */
export const PERIOD = 4;
export const OMEGA = (2 * Math.PI) / PERIOD;

/**
 * From one period on, the oscillator has no motion between these ends (at exactly one period) or one with other
 * turns, so the figure stays well before it.
 */
export const DURATION = { shortest: 1, longest: 3 } as const;
export const LARGEST_BEND = 0.9;
/** Metres above and below the centre that no path of the figure leaves. */
export const SPAN = 2.8;
/** Where the two points are, as a part of the duration. */
export const HANDLES = [1 / 2, 1 / 4] as const;

const { PI, sin, cos } = Math;
const INTERVALS = 240;

/** The motion that Newton's law gives between the two ends. */
export function realMotion(system: System, duration: number, t: number): Motion {
  if (system === "free") {
    const v = (2 * REACH) / duration;
    return { x: v * t - REACH, v };
  }
  const amplitude = REACH / sin((OMEGA * duration) / 2);
  const phase = OMEGA * (t - duration / 2);
  return { x: amplitude * sin(phase), v: amplitude * OMEGA * cos(phase) };
}

/** The path that the person has made. */
export function bentMotion({ system, duration, bends }: Experiment, t: number): Motion {
  const { x, v } = realMotion(system, duration, t);
  const [first, second] = bends;
  const w = PI / duration;
  return {
    x: x + first * sin(w * t) + second * sin(2 * w * t),
    v: v + first * w * cos(w * t) + 2 * second * w * cos(2 * w * t),
  };
}

export function lagrangian(system: System, { x, v }: Motion): number {
  const stiffness = system === "free" ? 0 : OMEGA ** 2;
  return 0.5 * MASS * (v ** 2 - stiffness * x ** 2);
}

/** The integral of the lagrangian along the path, by Simpson's rule. */
export function action(experiment: Experiment): number {
  const { system, duration } = experiment;
  const h = duration / INTERVALS;
  const at = (i: number): number => lagrangian(system, bentMotion(experiment, i * h));
  let sum = at(0) + at(INTERVALS);
  for (let i = 1; i < INTERVALS; i++) sum += (i % 2 === 1 ? 4 : 2) * at(i);
  return (sum * h) / 3;
}

/** How much the action of the path exceeds that of the real motion. */
export function excess(experiment: Experiment): number {
  return action(experiment) - action({ ...experiment, bends: [0, 0] });
}

/**
 * The largest change, up or down, that bending can cause. The change is a sum of one term in ε₁² and one in ε₂², so it
 * is largest with one of the points at its limit, or with both.
 */
export function largestExcess(system: System, duration: number): number {
  const corners = [[LARGEST_BEND, 0], [0, LARGEST_BEND], [LARGEST_BEND, LARGEST_BEND]] as const;
  return Math.max(...corners.map((bends) => Math.abs(excess({ system, duration, bends }))));
}
