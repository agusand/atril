import assert from "node:assert/strict";
import { it } from "node:test";
import { plainWords } from "../src/saving/plain-words.ts";
import { contentOf } from "./repository.ts";

it("a formula of the author is read without its signs", () => {
  const said = [
    String.raw`¿Qué es $\dot q_j$ si $L = \tfrac12 m\dot x^2$?`, String.raw`$\int_a^b F(x, y, y')\,dx$`, String.raw`$\frac{d}{dt}\frac{\partial L}{\partial \dot q}$`,
    String.raw`$F_{y'}h'$ y $\sqrt{x + 1}$`, String.raw`$\frac{a + b}{2}$`, String.raw`$x^{n+1} \neq \mathbf{v}\unknown$`, String.raw`$\xi = \delta q - \alpha$`,
  ].map(plainWords);
  assert.deepEqual(said, ["¿Qué es q̇ⱼ si L = ½ mẋ²?", "∫ₐᵇ F(x, y, y') dx", "d/dt (∂L)/(∂q̇)", "F_(y')h' y √(x + 1)", "(a + b)/2", "xⁿ⁺¹ ≠ v unknown", "ξ = δq - α"].map((text) => text.normalize("NFC")));
});

it("the marks of Markdown go away, and its lines and choices stay", () => {
  assert.equal(plainWords("Elegí **una**\ncon `F(x)` y [esto](https://a.b):\n\n- la *primera*\n- 2 * 3 * 4"), "Elegí una con F(x) y esto:\n\n– la primera\n– 2 * 3 * 4");
});

it("leaves nothing of TeX in what this content asks", async () => {
  const { activities, evaluations } = await contentOf("content");
  const asked = [...[...activities.values()].flatMap(({ prompts = [] }) => prompts.map(({ text }) => text)), ...[...evaluations.values()].flatMap(({ questions }) => questions.map(({ prompt }) => prompt))];
  assert.ok(asked.length > 0);
  assert.deepEqual(asked.map(plainWords).filter((text) => /[$\\{}^]|\*\*/.test(text)), []);
});
