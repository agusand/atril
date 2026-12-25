import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { progressAnswer, summaryAnswer } from "../src/protocol.ts";
import { studyContext } from "../src/tutor-context.ts";
import { contentOf, part, task, type Files } from "./fixtures.ts";
import { files, opening, send, text } from "./programs.ts";
import { served, type Served } from "./served.ts";

const [reading, problem] = ["activity:physics.left", "exercise:slope"];
/** What stays in the content when no program has it any more: a reading of another chapter, and a problem. */
const withLeft: Files = {
  ...files,
  "left.yaml": contentOf.activity("physics.left", { resources: [{ edition: "book/first", parts: ["ch2"] }], prompts: [{ id: "tell", role: "close", text: "Contalo." }] }),
  "slope.yaml": { format: 1, kind: "exercise", id: "slope", title: "La pendiente", origin: "original", statement: "¿Cuánto sube?" },
};
const marked = async (service: Served): Promise<void> => send(service, 1,
  task("physics.left", "completed"), part("book/first/ch2", { status: "read" }), { field: "problem", reference: problem, value: { status: "done" } },
  text("prompt:physics.left/tell", 1, { kind: "explanation", text: "Sube." }), text(reading, 2, { kind: "doubt", text: "¿Y si baja?", resolved: false }));

describe("what no program has any more", () => {
  it("comes with a program when it opens, with its mark, its chapters and its texts", async (t) => {
    const service = await served(t, withLeft);
    await marked(service);
    for (const program of ["physics", "software"]) {
      const { activities, parts, problems, writings } = await opening(service, program);
      assert.deepEqual(activities.at(-1), { reference: reading, value: { status: "completed" }, carriedFrom: [], restartedAt: null });
      assert.deepEqual(parts.at(-1), { reference: "part:book/first/ch2", value: { status: "read" }, carriedFrom: [] });
      assert.deepEqual(problems, [{ reference: problem, value: { status: "done" }, carriedFrom: [], restartedAt: null }]);
      assert.deepEqual(writings.map(({ value }) => value.text), ["Sube.", "¿Y si baja?"]);
    }
  });

  it("counts for nothing else: neither the progress nor what was done has it", async (t) => {
    const service = await served(t, withLeft);
    const ask = async (): Promise<unknown[]> => {
      const progress = progressAnswer.parse(await (await service.get("/api/1/programs/physics/progress")).json());
      return [progress, summaryAnswer.parse(await (await service.get("/api/1/summary?since=0")).json()).programs, studyContext({ program: "physics", about: "program:physics" }, service.service.study)];
    };
    const before = await ask();
    await marked(service);
    assert.deepEqual(await ask(), before);
  });

  it("can be asked to the tutor", async (t) => {
    const service = await served(t, withLeft);
    await marked(service);
    const ask = (about: string) => studyContext({ program: "physics", about }, service.service.study);
    assert.deepEqual([ask(reading)?.reading, ask(reading)?.doubts, ask(problem)?.problem?.statement, ask("activity:software.build")], ["physics.left", ["¿Y si baja?"], "¿Cuánto sube?", undefined]);
  });
});
