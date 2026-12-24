import assert from "node:assert/strict";
import { test } from "node:test";
import { at, derivative, integral, integrate, last, near, type State } from "./numerics.ts";

const { sin, cos, abs, PI } = Math;
const [m, J, v0, w0] = [1.5, 0.4, 2, 1.3];

/** State: x, y, φ, ẋ, ẏ, φ̇. The multiplier keeps the blade from slipping; d'Alembert puts no torque. */
const dalembert = (slope: number) => (_t: number, s: State): State => {
  const [phi, vx, vy, w] = [at(s, 2), at(s, 3), at(s, 4), at(s, 5)];
  const v = vx * cos(phi) + vy * sin(phi);
  const lambda = -m * v * w - m * slope * sin(phi);
  return [vx, vy, w, slope + (lambda * sin(phi)) / m, (-lambda * cos(phi)) / m, 0];
};

/** State: x, y, φ, ẋ, ẏ, φ̇, μ. Euler's equations of L + μf, not reduced, with the constraint differentiated once. */
const variational = (_t: number, s: State): State => {
  const [phi, vx, vy, w, mu] = [at(s, 2), at(s, 3), at(s, 4), at(s, 5), at(s, 6)];
  const v = vx * cos(phi) + vy * sin(phi);
  const muRate = m * v * w;
  return [vx, vy, w, -(muRate * sin(phi) + mu * w * cos(phi)) / m, (muRate * cos(phi) - mu * w * sin(phi)) / m, (mu * v) / J, muRate];
};

test("point 2: d'Alembert gives a circle at constant speed", () => {
  const radius = v0 / w0;
  for (const s of integrate(dalembert(0), [0, 0, 0, v0, 0, w0], 5, 5000)) {
    near(Math.hypot(at(s, 0), at(s, 1) - radius), radius, 1e-9, "distance to the centre");
  }
});

test("point 3: the variational solutions have the stated form and leave the circle", () => {
  for (const mu0 of [-3, 0, 3]) {
    const [P, Q] = [m * v0, -mu0];
    for (const s of integrate(variational, [0, 0, 0, v0, 0, w0, mu0], 2, 4000)) {
      const phi = at(s, 2);
      near(m * (at(s, 3) * cos(phi) + at(s, 4) * sin(phi)), P * cos(phi) + Q * sin(phi), 1e-8, "mv");
      near(at(s, 6), P * sin(phi) - Q * cos(phi), 1e-8, "μ");
      const beta = Math.atan2(Q, P);
      near(at(variational(0, s), 5), ((P ** 2 + Q ** 2) / (2 * m * J)) * sin(2 * (phi - beta)), 1e-7, "pendulum equation");
      near(at(s, 3) * sin(phi) - at(s, 4) * cos(phi), 0, 1e-8, "constraint");
    }
  }
  const turned = [-3, 0, 3].map((mu0) => at(last(integrate(variational, [0, 0, 0, v0, 0, w0, mu0], 2, 4000)), 2));
  [-1.4, 5.15, 1.63].forEach((phi, i) => near(at(turned, i), phi, 0.01, "angle at t = 2; the real one is 2.6"));
});

test("point 3: among full circles the action changes to first order", () => {
  const T = (2 * PI) / w0;
  const circle = (v: number, t: number): State => [(v / w0) * sin(w0 * t), (v / w0) * (1 - cos(w0 * t)), w0 * t];
  const rates = (v: number, t: number): State => [0, 1, 2].map((c) => derivative((u) => at(circle(v, u), c), t));
  const action = (v: number): number => integral((t) => {
    const [vx, vy, w] = [at(rates(v, t), 0), at(rates(v, t), 1), at(rates(v, t), 2)];
    return 0.5 * m * (vx ** 2 + vy ** 2) + 0.5 * J * w ** 2;
  }, 0, T, 400);
  for (const v of [v0, v0 + 0.5]) {
    for (let t = 0; t < T; t += T / 50) {
      near(at(rates(v, t), 0) * sin(w0 * t) - at(rates(v, t), 1) * cos(w0 * t), 0, 1e-8, "constraint");
    }
    near(Math.hypot(at(circle(v, T), 0), at(circle(v, T), 1)), 0, 1e-12, "ends at the origin");
    near(action(v), 0.5 * (m * v ** 2 + J * w0 ** 2) * T, 1e-7, "action");
  }
  near((action(v0 + 0.01) - action(v0 - 0.01)) / 0.02, m * v0 * T, 1e-5, "dS/dv, which is not zero");
});

test("point 5: on the slope the skate draws a cycloid", () => {
  const slope = 9.8 * sin(0.3);
  const R = slope / (4 * w0 ** 2);
  const path = integrate(dalembert(slope), [0, 0, 0, 0, 0, w0], 6, 6000);
  path.forEach((s, i) => {
    const angle = (2 * w0 * i * 6) / 6000;
    near(at(s, 0), R * (1 - cos(angle)), 1e-8, "descent");
    near(at(s, 1), R * (angle - sin(angle)), 1e-8, "sideways");
  });
  near(Math.max(...path.map((s) => at(s, 0))), 2 * R, 1e-5, "largest descent");
});

test("limiting case: without initial turning, the straight line and other solutions coexist", () => {
  near(at(last(integrate(variational, [0, 0, 0, v0, 0, 0, 0], 1, 2000)), 2), 0, 1e-12, "μ(0) = 0");
  assert.ok(abs(at(last(integrate(variational, [0, 0, 0, v0, 0, 0, 3], 1, 2000)), 2)) > 0.5, "μ(0) = 3 turns by itself");
});
