import { DURATION, type Experiment, type System } from "./action.ts";

/**
 * For each force, the shortest and the longest duration seen with the middle of the path bent. The other point alone
 * always raises the action, so whoever moved only that one has not seen what the figure is for.
 */
export type Tried = Readonly<Record<System, { from: number; to: number } | null>>;
export type Suggestion = "bend" | "other-force" | "other-duration" | "look-back";

export const nothingTried: Tried = { free: null, oscillator: null };

/** Close enough to an end of the range of durations to count as having been there, in seconds. */
const NEAR = 0.2;

export function addTry(tried: Tried, { system, duration, bends }: Experiment): Tried {
  if (bends[0] === 0) return tried;
  const before = tried[system];
  return {
    ...tried,
    [system]: { from: Math.min(duration, before?.from ?? duration), to: Math.max(duration, before?.to ?? duration) },
  };
}

/** What is left to try. It names what to move, never what will happen. */
export function suggest(tried: Tried, system: System): Suggestion {
  if (tried.free === null && tried.oscillator === null) return "bend";
  if (tried.free === null || tried.oscillator === null) return "other-force";
  const { from, to } = tried[system] ?? { from: Infinity, to: -Infinity };
  const everyDuration = from <= DURATION.shortest + NEAR && to >= DURATION.longest - NEAR;
  return everyDuration ? "look-back" : "other-duration";
}
