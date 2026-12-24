import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { programAnswer } from "../src/protocol.ts";
import { base, contentOf, type Files } from "./fixtures.ts";
import { plan, rope } from "./plan.ts";
import { opening, send, type Fields } from "./programs.ts";
import { served, type Served } from "./served.ts";

const outline = async ({ get }: Served, id: string) => programAnswer.parse(await (await get(`/api/1/programs/${id}`)).json()).program;

describe("a program with phases", () => {
  it("gives its readings in order, from one book to another, the problem that closes each phase, and what is only planned", async (t) => {
    const { stages, titles } = await outline(await served(t, plan), "career");
    const [first, second] = stages;
    assert.ok(first && second);
    const { phases, ...about } = first;
    assert.deepEqual(about, {
      id: "reading-physics-again", title: "Volver a leer física", summary: "Mecánica, oscilaciones y ondas. Cálculo con demostraciones y ecuaciones diferenciales.",
      purpose: "Recuperar la mecánica elemental, el cálculo y las ecuaciones diferenciales mientras leés física, sin rehacer primer año.",
      whyHere: "Ya estás leyendo Feynman I y te sirve para recordar.", optional: false, destination: false, isPlanned: false, steps: [], resources: [],
    });
    assert.deepEqual(phases.map(({ id, closing, isPlanned, steps }) => [id, closing, isPlanned, steps.length]), [
      ["what-a-force-does", rope, false, 6], ["space-and-time-together", null, true, 0], ["what-turns", null, true, 0], ["what-oscillates", null, true, 0],
      ["from-two-oscillators-to-a-wave", null, true, 0],
    ]);
    assert.equal(phases[0]?.outcome, "Elegir entre fuerzas y energía, y decir qué se pierde y dónde.");
    assert.deepEqual(phases[0]?.steps.slice(0, 2), [
      { activity: "activity:physics.what-is-a-force", optional: false, note: null, skipIf: null,
        resources: [{ edition: "edition:feynman-lectures-1/english", parts: ["part:feynman-lectures-1/english/ch12"], role: "core", note: null }] },
      { activity: "activity:physics.growth-and-drag", optional: false, note: null, skipIf: "podés deducir la velocidad límite de un cuerpo que cae en el aire.",
        resources: [
          { edition: "edition:simmons-differential-equations/third-english", role: "core", note: null,
            parts: ["s1", "s2", "s3", "s4", "s5"].map((id) => `part:simmons-differential-equations/third-english/${id}`) },
          { edition: "edition:simmons-differential-equations/third-english", role: "supplementary", parts: ["part:simmons-differential-equations/third-english/s6"],
            note: "Usa la conservación de la energía para hallar la curva de descenso más rápido." },
        ] },
    ]);
    assert.deepEqual([second.isPlanned, second.steps, second.phases, second.resources.length], [true, [], [], 6]);
    assert.deepEqual(second.resources[1], {
      edition: "edition:griffiths-electrodynamics/fifth", role: "core", note: "Primera pasada física.", parts: ["ch1", "ch2", "ch3"].map((id) => `part:griffiths-electrodynamics/fifth/${id}`),
    });
    // The problem comes after what is read before it, and is called by its name and not by all that it asks.
    const names = new Map(titles.map(({ reference, title }) => [reference, title]));
    assert.equal(names.get(rope), "La cuerda que frena a un escalador");
    const order = titles.map(({ reference }) => reference);
    assert.ok(order.indexOf("part:feynman-lectures-1/english/ch14") < order.indexOf(rope) && order.indexOf(rope) < order.indexOf("part:griffiths-electrodynamics/fifth/ch1"));
  });

  it("does not change what a stage with steps of its own gives", async (t) => {
    const optional = { stages: [{ id: "start", title: "Start", destination: true, optional: true, steps: [{ activity: "physics.read", note: "Primero." }] }] };
    const files: Files = { ...base, "programs/physics/program.yaml": contentOf.program("physics", [], { route: optional }) };
    const { stages } = await outline(await served(t, files), "physics");
    assert.deepEqual(stages, [{
      id: "start", title: "Start", summary: null, purpose: null, whyHere: null, optional: true, destination: true, isPlanned: false, phases: [], resources: [],
      steps: [{ activity: "activity:physics.read", optional: false, note: "Primero.", skipIf: null,
        resources: [{ edition: "edition:book/first", parts: ["part:book/first/ch1"], role: "core", note: null }] }],
    }]);
  });

  it("covers in the study what its phases read, and their problems", async (t) => {
    const service = await served(t, plan);
    const page: Fields = { field: "reading", reference: "part:feynman-lectures-1/english/ch12", value: { status: "in-progress", page: "12-3" } };
    // "I know it already": it is neither pending nor read, and the chapter stays without anything recorded.
    const skipped: Fields = { field: "activity", reference: "activity:physics.partial-derivatives", value: { status: "skipped" } };
    await send(service, 1, page, skipped);
    const { activities, parts, problems } = await opening(service, "career");
    assert.equal(activities.length, 6);
    assert.deepEqual(activities.filter(({ value }) => value !== null).map(({ reference, value }) => [reference, value]), [[skipped["reference"], { status: "skipped" }]]);
    assert.deepEqual(parts.filter(({ value }) => value !== null).map(({ reference, value }) => [reference, value]), [[page["reference"], page["value"]]]);
    assert.deepEqual(problems, [{ reference: rope, value: null, carriedFrom: [], restartedAt: null }]);
  });
});
