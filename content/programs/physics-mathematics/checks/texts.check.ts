// Claims of the activities and evaluations that were derived for this unit and belong to no exercise.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  at, derivative, energyFunction, eulerDefect, integral, integrate, near, solveIncreasing, triples, type Lagrangian, type Moment, type State,
} from "./numerics.ts";

const { sin, cos, PI } = Math;

test("euler-equation: two catenaries between equal rings, then none, and the narrower one is no minimum", () => {
  // Rings of radius 1 at x = ±d/2. The catenary y = c cosh(x/c) reaches them when c cosh(d/2c) = 1.
  const distance = (u: number): number => (2 * u) / Math.cosh(u);
  const widest = solveIncreasing((u) => u * Math.tanh(u), 1, 0.5, 2);
  near(distance(widest), 1.33, 5e-3, "largest distance");
  for (const u of [widest - 0.3, widest + 0.3]) assert.ok(distance(u) < distance(widest), "no catenary beyond it");

  const d = 1;
  const wide = solveIncreasing(distance, d, 0, widest);
  const narrow = solveIncreasing((u) => -distance(u), -d, widest, 10);
  const area = (u: number, bulge: number): number => {
    const c = 1 / Math.cosh(u);
    return integral((x) => {
      const [y, slope] = [c * Math.cosh(x / c) + bulge * cos((PI * x) / d), Math.sinh(x / c) - (bulge * PI * sin((PI * x) / d)) / d];
      return 2 * PI * y * Math.hypot(1, slope);
    }, -d / 2, d / 2);
  };
  for (const u of [wide, narrow]) near(derivative((b) => area(u, b), 0, 1e-4), 0, 1e-5, "both are stationary");
  assert.ok(narrow > wide && area(wide, 0) < area(narrow, 0), "the wide one has less area");
  for (const bulge of [-0.02, 0.02]) {
    assert.ok(area(wide, bulge) > area(wide, 0), "the wide one is not improved by this variation");
    assert.ok(area(narrow, bulge) < area(narrow, 0), "the narrow one is");
  }
});

test("euler-equation: two discs beat the wide catenary before it stops existing, and it stays a minimum among its neighbours", () => {
  const distance = (u: number): number => (2 * u) / Math.cosh(u);
  const widest = solveIncreasing((u) => u * Math.tanh(u), 1, 0.5, 2);
  // Area of the catenoid between rings of radius 1, by integration.
  const area = (u: number): number => {
    const c = 1 / Math.cosh(u);
    return integral((x) => 2 * PI * c * Math.cosh(x / c) ** 2, -c * u, c * u);
  };
  const even = solveIncreasing(area, 2 * PI, 0.1, widest);
  near(distance(even), 1.055, 1e-3, "distance at which two discs have the same area");
  assert.ok(area(even - 0.05) < 2 * PI && area(even + 0.05) > 2 * PI, "the catenoid wins before it and the discs after it");

  // Neighbouring catenaries through the first ring: y = c cosh((x - b)/c). The first one to meet again marks where a minimum ends.
  const meetsAgain = (u: number): boolean => {
    const c = 1 / Math.cosh(u);
    const byC = (z: number): number => derivative((k) => k * Math.cosh((z * c) / k), c);
    const byB = (z: number): number => derivative((b) => c * Math.cosh(z - b / c), 0);
    const field = (z: number): number => byC(z) * byB(-u) - byB(z) * byC(-u);
    const start = Math.sign(field(-u + 1e-3));
    return Array.from({ length: 400 }, (_, i) => -u + 1e-3 + ((2 * u - 1e-3) * i) / 399).some((z) => Math.sign(field(z)) !== start);
  };
  for (const u of [0.3, even, widest - 0.02]) assert.ok(!meetsAgain(u), `wide, u = ${u}`);
  for (const u of [widest + 0.02, 2]) assert.ok(meetsAgain(u), `narrow, u = ${u}`);
});

test("several-functions-and-constraints: at the cusp there is a minimum and no multiplier", () => {
  const g = (x: number, y: number): number => y ** 2 - x ** 3;
  for (const s of [-1.2, -0.1, 0.1, 1.2]) {
    near(g(s ** 2, s ** 3), 0, 1e-12, "on the curve");
    assert.ok(s ** 2 > 0, "f = x is larger than at the origin");
  }
  for (const x of [-1, -0.01]) assert.ok(g(x, 0) > 0 && g(x, 1) > 0, "no point of the curve has x < 0");
  near(Math.hypot(derivative((x) => g(x, 0), 0), derivative((y) => g(0, y), 0)), 0, 1e-8, "∇g at the origin, while ∇f = (1, 0)");
});

test("goldstein-constraints: the positions of a circling skate, shifted forwards, slide sideways", () => {
  const [radius, v, shift] = [2, 1.5, 0.3];
  const w = v / radius;
  const blade = (t: number): State => [cos(w * t), sin(w * t)];
  const place = (t: number): State => [radius * sin(w * t) + shift * cos(w * t), radius * (1 - cos(w * t)) + shift * sin(w * t)];
  for (const t of [0, 0.7, 2.9]) {
    const velocity = [0, 1].map((c) => derivative((s) => at(place(s), c), t));
    const [bx, by] = [at(blade(t), 0), at(blade(t), 1)];
    near(Math.hypot(at(place(t), 0), at(place(t), 1) - radius), Math.hypot(radius, shift), 1e-12, "a larger circle");
    near(at(velocity, 1) * bx - at(velocity, 0) * by, shift * w, 1e-8, "sideways speed");
  }
});

test("symmetries-and-energy: on the turning wire h is conserved and the energy differs from it by mΩ²r²", () => {
  const [m, W, r0, v0] = [1.3, 2, 0.5, -0.6];
  const r = (t: number): number => r0 * Math.cosh(W * t) + (v0 / W) * Math.sinh(W * t);
  // L is the kinetic energy of the position on the plane.
  const L: Lagrangian = (q, u, t) => {
    const place = (e: number): State => [(at(q, 0) + at(u, 0) * e) * cos(W * (t + e)), (at(q, 0) + at(u, 0) * e) * sin(W * (t + e))];
    const velocity = [0, 1].map((c) => derivative((e) => at(place(e), c), 0, 1e-4));
    return 0.5 * m * (at(velocity, 0) ** 2 + at(velocity, 1) ** 2);
  };
  const moment = (t: number): Moment => ({ q: [r(t)], v: [derivative(r, t)], t });
  for (const t of [0, 0.2, 0.8, 1.5]) {
    const { q, v } = moment(t);
    near(eulerDefect(L, [moment(t - 1e-3), moment(t), moment(t + 1e-3)], 0), 0, 1e-3, "motion");
    near(energyFunction(L, moment(t)), 0.5 * m * (at(v, 0) ** 2 - (W * at(q, 0)) ** 2), 1e-5, "h");
    near(energyFunction(L, moment(t)), 0.5 * m * (v0 ** 2 - (W * r0) ** 2), 1e-5, "h is conserved");
    near(L(q, v, t) - energyFunction(L, moment(t)), m * (W * at(q, 0)) ** 2, 1e-5, "energy - h");
  }
});

test("hamilton-principle: the oscillator's action after half a period is neither a minimum nor a maximum", () => {
  const change = (duration: number, k: number): number => {
    const w = (k * PI) / duration;
    const action = (size: number): number =>
      integral((t) => 0.5 * ((-sin(t) + size * w * cos(w * t)) ** 2 - (cos(t) + size * sin(w * t)) ** 2), 0, duration);
    return action(0.1) - action(0);
  };
  for (const [duration, k] of [[2.5, 1], [4, 1], [4, 2]] as const) {
    near(change(duration, k), 0.25 * 0.01 * duration * ((k * PI / duration) ** 2 - 1), 1e-9, `τ = ${duration}, k = ${k}`);
  }
  assert.ok(change(4, 1) < 0 && change(4, 2) > 0 && change(2.5, 1) > 0);
});

test("goldstein-constraints: from L + λf the force is +λ ∂f/∂r, with λ = Mg(3 cos θ - 2) on the hemisphere", () => {
  // M = 1.2, a = 0.7, g = 9.8, released almost at the top. Coordinates r, θ.
  const [M, a, g] = [1.2, 0.7, 9.8];
  const dt = 1e-4;
  const slide = integrate((_t, y) => [0, at(y, 3), 0, (g / a) * sin(at(y, 1))], [a, 1e-3, 0, 0], 2.2, 22000);
  const lambda = (theta: number): number => M * g * (3 * cos(theta) - 2);
  const L = (q: State, v: State): number =>
    0.5 * M * (at(v, 0) ** 2 + (at(q, 0) * at(v, 1)) ** 2) - M * g * at(q, 0) * cos(at(q, 1));
  const contact = triples(slide, dt, 100).filter(([, now]) => cos(at(now.q, 1)) > 2 / 3);
  assert.ok(contact.length > 50, "the mass slides for a while");
  for (const three of contact) {
    const theta = at(three[1].q, 1);
    // λ is a function of time, so it is held at its value on the motion.
    near(eulerDefect((q, v) => L(q, v) + lambda(theta) * (at(q, 0) - a), three, 0), 0, 1e-3, "r equation of L + λf");
    near(eulerDefect(L, three, 0), lambda(theta), 1e-3, "constraint force along r");
    near(eulerDefect(L, three, 1), 0, 1e-3, "θ equation: Ma²θ'' - Mga sin θ = 0");
  }
});

// Vertical disc on a plane of slope g': coordinates x, y, θ, φ.
const disc = { m: 1.5, R: 0.3, I: 0.07, J: 0.05, dt: 1e-3 };
/** L + μ1 (ẋ - Rθ̇ cos φ) + μ2 (ẏ - Rθ̇ sin φ), with the multipliers that the x and y equations ask for along `path`. */
function discLagrangian(path: readonly State[], slope: number, P: number, Q: number): Lagrangian {
  const { m, R, I, J, dt } = disc;
  return (q, v, t) => {
    const moving = path[Math.round(t / dt)] ?? [];
    const [mu1, mu2] = [P + m * slope * t - m * at(moving, 4), Q - m * at(moving, 5)];
    const [vx, vy, spin, turn, phi] = [at(v, 0), at(v, 1), at(v, 2), at(v, 3), at(q, 3)];
    return 0.5 * m * (vx ** 2 + vy ** 2) + 0.5 * I * spin ** 2 + 0.5 * J * turn ** 2 + m * slope * at(q, 0)
      + mu1 * (vx - R * spin * cos(phi)) + mu2 * (vy - R * spin * sin(phi));
  };
}

/** Largest defect of each of the four Euler equations along a path. */
function discDefects(path: readonly State[], slope: number, P: number, Q: number): number[] {
  const L = discLagrangian(path, slope, P, Q);
  return [0, 1, 2, 3].map((k) => Math.max(...triples(path, disc.dt, 20).map((three) => Math.abs(eulerDefect(L, three, k)))));
}

/** Real motion: d'Alembert, with the reaction eliminated by the rolling constraint. */
function rollingDisc(slope: number): State[] {
  const { m, R, I, dt } = disc;
  const [spin, turn, phi] = [7, 1.3, 0.2];
  return integrate((_t, s) => {
    const [w, turning, angle] = [at(s, 6), at(s, 7), at(s, 3)];
    const spinUp = (m * R * slope * cos(angle)) / (I + m * R ** 2);
    const speedUp = R * spinUp;
    return [at(s, 4), at(s, 5), w, turning,
      speedUp * cos(angle) - R * w * turning * sin(angle), speedUp * sin(angle) + R * w * turning * cos(angle), spinUp, 0];
  }, [0, 0, 0, phi, R * spin * cos(phi), R * spin * sin(phi), spin, turn], 3, 3 / dt);
}

test("goldstein-constraints: on a horizontal plane the disc's motion solves the four equations of L + μf", () => {
  discDefects(rollingDisc(0), 0, 0, 0).forEach((defect, k) => near(defect, 0, 1e-4, `equation ${k}`));
});

test("goldstein-constraints: on a slope no choice of P and Q makes the turning disc solve them", () => {
  const slope = 2;
  const path = rollingDisc(slope);
  const [x, y] = discDefects(path, slope, 0.4, -0.7);
  near(x ?? NaN, 0, 1e-4, "x equation, any P");
  near(y ?? NaN, 0, 1e-4, "y equation, any Q");
  // The φ defect is affine in P and Q, so its values at two later times fix them; a third time must then fail.
  const moments = triples(path, disc.dt, 20);
  const phiDefect = (P: number, Q: number, i: number): number => {
    const three = moments[i];
    if (three === undefined) throw new RangeError("No such moment");
    return eulerDefect(discLagrangian(path, slope, P, Q), three, 3);
  };
  const row = (i: number) => {
    const base = phiDefect(0, 0, i);
    return { p: phiDefect(1, 0, i) - base, q: phiDefect(0, 1, i) - base, base };
  };
  const [one, two] = [row(20), row(70)];
  const det = one.p * two.q - one.q * two.p;
  const P = (-one.base * two.q + two.base * one.q) / det;
  const Q = (-one.p * two.base + two.p * one.base) / det;
  near(phiDefect(P, Q, 20), 0, 1e-6, "first time");
  near(phiDefect(P, Q, 70), 0, 1e-6, "second time");
  assert.ok(Math.abs(phiDefect(P, Q, 130)) > 0.1, `third time: ${phiDefect(P, Q, 130)}`);
});

test("goldstein-constraints: on a horizontal plane the variational problem has solutions that no disc follows", () => {
  const { m, R, I, J, dt } = disc;
  const [P, Q] = [0.4, -0.7];
  const [spin, turn, phi] = [7, 1.3, 0.2];
  const pull = (angle: number): number => R * (P * cos(angle) + Q * sin(angle));
  const K = (I + m * R ** 2) * spin - pull(phi);
  const path = integrate((_t, s) => {
    const angle = at(s, 3);
    const w = (K + pull(angle)) / (I + m * R ** 2);
    const spinUp = (R * (-P * sin(angle) + Q * cos(angle)) * at(s, 7)) / (I + m * R ** 2);
    return [R * w * cos(angle), R * w * sin(angle), w, at(s, 7),
      R * (spinUp * cos(angle) - w * at(s, 7) * sin(angle)), R * (spinUp * sin(angle) + w * at(s, 7) * cos(angle)), spinUp,
      (R * w * (P * sin(angle) - Q * cos(angle))) / J];
  }, [0, 0, 0, phi, R * spin * cos(phi), R * spin * sin(phi), spin, turn], 1, 1 / dt);
  discDefects(path, 0, P, Q).forEach((defect, k) => near(defect, 0, 1e-2, `equation ${k}`));
  const turning = path.map((s) => at(s, 7));
  assert.ok(Math.max(...turning) - Math.min(...turning) > 1, "it changes its turning rate with no torque");
});

test("unit-oral: the arm on a turning pivot has the two stated energy functions", () => {
  const [m, b, l, W] = [1.2, 0.5, 0.8, 3];
  const dt = 5e-4;
  // L is the kinetic energy of the position on the table, differentiated numerically.
  const kineticFrom = (place: (angle: number, t: number) => State): Lagrangian => (q, v, t) => {
    const velocity = [0, 1].map((c) => derivative((e) => at(place(at(q, 0) + at(v, 0) * e, t + e), c), 0, 1e-4));
    return 0.5 * m * (at(velocity, 0) ** 2 + at(velocity, 1) ** 2);
  };
  const place = (theta: number, t: number): State => [b * cos(W * t) + l * cos(theta), b * sin(W * t) + l * sin(theta)];
  const inTheta = kineticFrom(place);
  const inAlpha = kineticFrom((alpha, t) => place(alpha + W * t, t));
  const path = integrate((_t, s) => [at(s, 1), (-b * W ** 2 * sin(at(s, 0))) / l], [1, -1], 4, 4 / dt);
  const values = triples(path, dt, 40).map((three) => {
    const [, { q, v, t }] = three;
    const [alpha, rate] = [at(q, 0), at(v, 0)];
    const theta: Moment = { q: [alpha + W * t], v: [rate + W], t };
    near(eulerDefect(inAlpha, three, 0), 0, 1e-3, "α motion");
    near(inAlpha(q, v, t), 0.5 * m * (l ** 2 * (rate + W) ** 2 + 2 * b * l * W * (rate + W) * cos(alpha) + (b * W) ** 2), 1e-5, "L in α");
    const [hAlpha, hTheta] = [energyFunction(inAlpha, three[1]), energyFunction(inTheta, theta)];
    near(hAlpha, 0.5 * m * (l * rate) ** 2 - m * b * l * W ** 2 * cos(alpha) - 0.5 * m * W ** 2 * (b ** 2 + l ** 2), 1e-5, "h in α");
    near(hTheta, 0.5 * m * (l * (rate + W)) ** 2 - 0.5 * m * (b * W) ** 2, 1e-5, "h in θ");
    return { hAlpha, hTheta, energy: inAlpha(q, v, t) };
  });
  const spread = (pick: (value: (typeof values)[number]) => number): number => Math.max(...values.map(pick)) - Math.min(...values.map(pick));
  near(spread((o) => o.hAlpha), 0, 1e-5, "h in α is conserved");
  assert.ok(spread((o) => o.hTheta) > 1 && spread((o) => o.energy) > 1, "h in θ and the energy are not");
  for (const rest of [0, PI]) {
    const still = triples([[rest, 0], [rest, 0], [rest, 0]], dt)[0];
    assert.ok(still !== undefined);
    near(eulerDefect(inAlpha, still, 0), 0, 1e-6, `rest at α = ${rest}`);
  }
});

test("unit-retention: pendulum in a lift at constant speed", () => {
  const [m, l, g, u] = [1, 0.8, 9.8, 1.7];
  const cabin = (s: State): number => 0.5 * m * (l * at(s, 1)) ** 2 - m * g * l * cos(at(s, 0));
  const path = integrate((_t, s) => [at(s, 1), (-g / l) * sin(at(s, 0))], [1, 0.3], 2, 20000);
  const written = (s: State, t: number): number => {
    const L = (rate: number): number =>
      0.5 * m * ((l * cos(at(s, 0)) * rate) ** 2 + (u + l * sin(at(s, 0)) * rate) ** 2) - m * g * (u * t - l * cos(at(s, 0)));
    return at(s, 1) * derivative(L, at(s, 1), 1e-3) - L(at(s, 1));
  };
  path.forEach((s, i) => {
    near(cabin(s), cabin(path[0] ?? []), 1e-9, "energy seen from the lift");
    near(written(s, i / 10000) - written(path[0] ?? [], 0), (m * g * u * i) / 10000, 1e-7, "h of the L as written grows as mgut");
  });
});
