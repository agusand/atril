import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  action, bentMotion, DURATION, excess, HANDLES, LARGEST_BEND, largestExcess, MASS, OMEGA, PERIOD, REACH, realMotion, SPAN, type Experiment, type System,
} from "../src/figures/action/action.ts";

const { PI, sin, tan } = Math;
const systems: readonly System[] = ["free", "oscillator"];
const durations = [1, 1.6, 2, 2.4, 3];
const bendings: readonly (readonly [number, number])[] = [[0, 0], [0.7, 0], [0, -0.5], [0.9, -0.2], [-0.9, -0.9]];

function near(actual: number, expected: number, tolerance: number, what: string): void {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} is not within ${tolerance} of ${expected}`);
}

/** Every setting of the figure that a claim should hold for. */
function eachExperiment(check: (experiment: Experiment, name: string) => void): void {
  for (const system of systems) for (const duration of durations) for (const bends of bendings) {
    check({ system, duration, bends }, `${system}, τ = ${duration}, bends ${bends.join(" and ")}`);
  }
}

describe("the motions", () => {
  it("start and end where they must, bent or not", () => {
    eachExperiment((experiment, name) => {
      near(bentMotion(experiment, 0).x, -REACH, 1e-12, `${name}, start`);
      near(bentMotion(experiment, experiment.duration).x, REACH, 1e-12, `${name}, end`);
    });
  });

  it("keep the middle still when the other point is dragged, and move the whole path with the middle", () => {
    const [middle, quarter] = HANDLES;
    eachExperiment((experiment, name) => {
      const { system, duration, bends: [broad, fine] } = experiment;
      const away = (part: number): number => bentMotion(experiment, part * duration).x - realMotion(system, duration, part * duration).x;
      near(away(middle), broad, 1e-12, `${name}, middle`);
      near(away(quarter), broad * Math.SQRT1_2 + fine, 1e-12, `${name}, quarter`);
    });
  });

  it("stay inside the drawing, whatever is bent", () => {
    const limits = [-LARGEST_BEND, 0, LARGEST_BEND];
    for (const system of systems) for (let duration = DURATION.shortest; duration <= DURATION.longest; duration += 0.1) {
      for (const a of limits) for (const b of limits) for (let part = 0; part <= 1; part += 0.02) {
        const { x } = bentMotion({ system, duration, bends: [a, b] }, part * duration);
        assert.ok(Math.abs(x) <= SPAN, `${system}, ${duration}, ${a}, ${b}, ${part}: ${x}`);
      }
    }
  });

  it("obey Newton when nobody bends them: x'' = 0 for the free particle, x'' = -ω²x for the oscillator", () => {
    const h = 1e-4;
    for (const system of systems) for (const duration of durations) for (const part of [0.2, 0.5, 0.9]) {
      const t = part * duration;
      const x = (time: number): number => realMotion(system, duration, time).x;
      const acceleration = (x(t + h) - 2 * x(t) + x(t - h)) / h ** 2;
      near(acceleration, system === "free" ? 0 : -(OMEGA ** 2) * x(t), 1e-5, `${system}, τ = ${duration}, t = ${t}`);
    }
  });
});

describe("the action", () => {
  it("is what a sum over positions alone gives, without using the formula of the velocity", () => {
    const steps = 20_000;
    eachExperiment((experiment, name) => {
      const h = experiment.duration / steps;
      let sum = 0;
      for (let i = 0; i < steps; i++) {
        const [from, to] = [bentMotion(experiment, i * h).x, bentMotion(experiment, (i + 1) * h).x];
        const stiffness = experiment.system === "free" ? 0 : OMEGA ** 2;
        sum += 0.5 * MASS * (((to - from) / h) ** 2 - stiffness * ((from + to) / 2) ** 2) * h;
      }
      near(action(experiment), sum, 1e-5, name);
    });
  });

  it("of the real motion is m(2a)²/2τ for the free particle and mω a² cot(ωτ/2) for the oscillator", () => {
    for (const duration of durations) {
      near(action({ system: "free", duration, bends: [0, 0] }), (MASS * (2 * REACH) ** 2) / (2 * duration), 1e-9, `free, ${duration}`);
      near(action({ system: "oscillator", duration, bends: [0, 0] }), (MASS * OMEGA * REACH ** 2) / tan((OMEGA * duration) / 2), 1e-7, `oscillator, ${duration}`);
    }
  });

  it("changes by ¼mε²τ(k²π²/τ² - ω²), the formula of the debrief, when the path is bent as ε sin(kπt/τ)", () => {
    for (const system of systems) for (const duration of durations) for (const k of [1, 2] as const) for (const size of [0.1, -0.8]) {
      const experiment: Experiment = { system, duration, bends: k === 1 ? [size, 0] : [0, size] };
      const t = 0.37 * duration;
      near(bentMotion(experiment, t).x - realMotion(system, duration, t).x, size * sin((k * PI * t) / duration), 1e-12, "shape");
      const square = system === "free" ? 0 : OMEGA ** 2;
      const expected = 0.25 * MASS * size ** 2 * duration * ((k * PI / duration) ** 2 - square);
      near(excess(experiment), expected, 1e-6, `${system}, τ = ${duration}, k = ${k}`);
    }
  });

  it("goes below that of the real motion by dragging one point alone, once the oscillator lasts more than half a period", () => {
    for (const size of [0.3, -0.3]) assert.ok(excess({ system: "oscillator", duration: DURATION.longest, bends: [size, 0] }) < -0.05);
  });

  it("grows with every bend for the free particle, and for the oscillator only before half a period", () => {
    const arch = (system: System, duration: number): number => excess({ system, duration, bends: [0.5, 0] });
    const wave = (system: System, duration: number): number => excess({ system, duration, bends: [0, 0.5] });
    for (const duration of durations) assert.ok(arch("free", duration) > 0 && wave("free", duration) > 0);
    assert.ok(arch("oscillator", PERIOD / 2 - 0.1) > 0, "just before half a period");
    near(arch("oscillator", PERIOD / 2), 0, 1e-6, "at half a period");
    assert.ok(arch("oscillator", PERIOD / 2 + 0.1) < 0, "just after half a period");
    assert.ok(wave("oscillator", 3) > 0, "a finer bend still raises it");
  });
});

it("the scale of the figure covers every bend that can be made", () => {
  for (const system of systems) for (const duration of durations) {
    const limit = largestExcess(system, duration);
    for (let a = -LARGEST_BEND; a <= LARGEST_BEND; a += LARGEST_BEND / 4) for (let b = -LARGEST_BEND; b <= LARGEST_BEND; b += LARGEST_BEND / 4) {
      assert.ok(Math.abs(excess({ system, duration, bends: [a, b] })) <= limit + 1e-9, `${system}, ${duration}, ${a}, ${b}`);
    }
  }
});
