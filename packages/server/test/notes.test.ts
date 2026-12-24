import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { exportStudy, makeBackups, restoreBackup } from "../src/index.ts";
import { historyAnswer, programAnswer, writingsAnswer } from "../src/protocol.ts";
import { files as filesIn } from "./copies.ts";
import { changeId, changes, RECEIVED, stamp, type Outcome } from "./fixtures.ts";
import { plan, rope } from "./plan.ts";
import { files, opening, send, text, undo, type Fields } from "./programs.ts";
import { failure, served, type Served } from "./served.ts";

const force = "activity:physics.what-is-a-force";
const phase = "phase:career/what-a-force-does";
const career = "program:career";
const note = (reference: string, id: number, words: string, rest: Fields = {}): Fields => text(reference, id, { kind: "note", text: words, ...rest });

const about = async ({ get }: Served, reference: string) =>
  writingsAnswer.parse(await (await get(`/api/1/writings?about=${reference}`)).json()).writings.map(({ shownAt, value }) => [shownAt, value.kind, value.text]);

function exported({ dataDirectory }: Served): string {
  const folder = join(dataDirectory, "..", "export");
  exportStudy({ dataDirectory, folder });
  return readFileSync(join(folder, "escritos.md"), "utf8");
}

/** Puts another phase in the place of the first one, or only another name if nothing says what became of it. */
async function renamePhase({ write, service }: Served, ...ledger: Outcome[]): Promise<void> {
  write({ "program.yaml": String(plan["program.yaml"]).replace("id: what-a-force-does", "id: forces"), "changes.yaml": changes(...ledger) });
  assert.deepEqual(await service.study.content.refresh(), { status: "rebuilt" });
}

describe("a note", () => {
  it("is about a reading, a problem, a phase or a whole programme, and is given with it", async (t) => {
    const service = await served(t, plan);
    const page = { where: "part:feynman-lectures-1/english/ch12", page: "12-3" };
    const notes = [
      note(force, 1, "La fuerza es $\\vec F = m\\,\\vec a$.", { place: page }), note(rope, 2, "Conviene la energía."),
      note(phase, 3, "$$\\oint \\vec F\\cdot d\\vec r = 0$$"), note(career, 4, "Volver a esto."),
    ];
    await send(service, 1, ...notes);
    const { writings, unplaced } = await opening(service, "career");
    assert.deepEqual(writings.map(({ reference, shownAt, value }) => [reference, shownAt, value]), notes.map(({ reference, value }) => [reference, reference, value]));
    assert.deepEqual(unplaced, []);
    for (const { reference, value } of writings) assert.deepEqual(await about(service, reference), [[reference, "note", value.text]]);
    const { changes: history } = historyAnswer.parse(await (await service.get("/api/1/history")).json());
    assert.deepEqual(history.map(({ title, isTitleSure }) => [title, isTitleSure]),
      ["Física y Matemática", "Qué hace una fuerza", "La cuerda que frena a un escalador", "Características de la fuerza"].map((title) => [title, true]));
  });

  it("can be read outside of the application, under what it is about and with its formulas as they were written", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, note(phase, 1, "Sólo si es conservativa:\n\n$$\\oint \\vec F\\cdot d\\vec r = 0$$"), note(career, 2, "Volver a esto."));
    const writings = exported(service);
    assert.match(writings, /^## Qué hace una fuerza\n\n`phase:career\/what-a-force-does`\n\n### Nota, 2027-01-15 08:00 UTC\n\n> Sólo si es conservativa:\n>\n> \$\$\\oint \\vec F\\cdot d\\vec r = 0\$\$\n/m);
    assert.match(writings, /^## Física y Matemática\n\n`program:career`\n\n### Nota, /m);
    const guide = readFileSync(join(service.dataDirectory, "..", "export", "LEEME.md"), "utf8");
    assert.match(guide, /`escritos\.md`: mis notas, /);
  });

  it("keeps both versions when two devices write it, is not deleted unseen, and comes back after deleting it", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, note(phase, 1, "una"), note(phase, 1, "desde la compu"), { ...note(phase, 1, "desde el celular"), basedOn: changeId(1) });
    const words = async () => (await about(service, phase)).map(([, , said]) => said);
    assert.deepEqual(await words(), ["desde la compu", "desde el celular"]);
    const { value: _gone, ...rest } = note(phase, 1, "");
    await failure(await service.post("/api/1/changes", { ...stamp(4), ...rest, basedOn: changeId(1), value: null }), 409, "changed-later");
    await send(service, 4, { ...rest, value: null });
    assert.deepEqual(await words(), ["desde el celular"]);
    await undo(service, 5, 4);
    assert.deepEqual(await words(), ["desde la compu", "desde el celular"]);
    assert.match(exported(service), /### Nota, [^\n]* \(versión 2 de 2\)/);
  });

  it("goes in the copies, and is the same after putting one back in an empty folder", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, note(phase, 1, "$x^2$"), note(career, 2, "b"));
    const { main } = makeBackups({ dataDirectory: service.dataDirectory, now: () => RECEIVED });
    assert.ok(main.status === "made");
    const at = (name: string) => join(service.dataDirectory, "..", name);
    restoreBackup({ file: join(service.dataDirectory, "backups", main.file), dataDirectory: at("other"), now: () => RECEIVED });
    exportStudy({ dataDirectory: service.dataDirectory, folder: at("one") });
    exportStudy({ dataDirectory: at("other"), folder: at("two") });
    // Without the content next to it, it has the words that there were.
    assert.deepEqual(filesIn(at("two")), filesIn(at("one")));
    assert.match(filesIn(at("two"))["escritos.md"] ?? "", /> \$x\^2\$/);
  });

  it("does not change what a programme gives of its titles", async (t) => {
    const { get } = await served(t, plan);
    const { program } = programAnswer.parse(await (await get("/api/1/programs/career")).json());
    assert.deepEqual(program.titles.filter(({ reference }) => /^(?:phase|program):/.test(reference)), []);
  });

  const invalid: [string, Fields, number, string][] = [
    ["about what is asked", note("prompt:physics.read/guess", 1, "a"), 400, "invalid-request"],
    ["about a concept", note("concept:force", 1, "a"), 400, "invalid-request"],
    ["about a phase that does not exist", note("phase:physics/other", 1, "a"), 404, "unknown-reference"],
    ["that is resolved", note("activity:physics.read", 1, "a", { resolved: true }), 400, "invalid-request"],
    ["that is blank", note("activity:physics.read", 1, " \n"), 400, "invalid-request"],
  ];
  for (const [name, change, status, code] of invalid) {
    it(`is refused ${name}, and nothing is stored`, async (t) => {
      const service = await served(t, files);
      await failure(await service.post("/api/1/changes", { ...stamp(1), basedOn: null, ...change }), status, code);
      assert.deepEqual(service.service.study.history(), []);
    });
  }

  it("is the only kind that a phase or a programme has", async (t) => {
    const { post, service } = await served(t, files);
    for (const kind of ["explanation", "answer", "prediction"]) {
      await failure(await post("/api/1/changes", { ...stamp(1), basedOn: null, ...text("program:physics", 1, { kind, text: "a" }) }), 400, "invalid-request");
    }
    assert.deepEqual(service.study.history(), []);
  });
});

describe("a note of a phase whose identifier changed", () => {
  const forces = "phase:career/forces";
  it("goes along with a whole and equivalent successor", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, note(phase, 1, "a"));
    await renamePhase(service, { from: phase, to: [[forces, "full"]] });
    const { writings } = await opening(service, "career");
    assert.deepEqual(writings.map(({ reference, shownAt }) => [reference, shownAt]), [[phase, forces]]);
  });

  it("waits next to another one until the learner decides", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, note(phase, 1, "a"));
    await renamePhase(service, { from: phase, to: [[forces, "partial"]] });
    const waiting = await opening(service, "career");
    assert.deepEqual([waiting.writings, waiting.unplaced.map(({ owners, title }) => [owners, title])], [[], [[[forces], "Qué hace una fuerza"]]]);
    await send(service, 2, { field: "succession", reference: phase, successor: forces, value: { decision: "accepted" } });
    assert.deepEqual(await about(service, forces), [[forces, "note", "a"]]);
  });

  it("is decided about in the same way when it is of a whole programme", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, note(career, 1, "a"));
    const physics = "program:physics";
    service.write({ "program.yaml": String(plan["program.yaml"]).replace("id: career", "id: physics").replaceAll("stage:career/", "stage:physics/"), "changes.yaml": changes({ from: career, to: [[physics, "partial"]] }) });
    assert.deepEqual(await service.service.study.content.refresh(), { status: "rebuilt" });
    assert.deepEqual((await opening(service, "physics")).unplaced.map(({ owners }) => owners), [[physics]]);
    await send(service, 2, { field: "succession", reference: career, successor: physics, value: { decision: "accepted" } });
    assert.deepEqual(await about(service, physics), [[physics, "note", "a"]]);
  });

  it("waits in its programme when nothing took its place", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, note(phase, 1, "a"));
    await renamePhase(service, { from: phase, to: [] });
    assert.deepEqual((await opening(service, "career")).unplaced.map(({ owners, reason }) => [owners, reason]), [[[career], "retired"]]);
    await send(service, 2, { field: "succession", reference: phase, successor: null, value: { decision: "declined" } });
    assert.deepEqual((await opening(service, "career")).unplaced, []);
  });
});
