import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { exportStudy } from "../src/index.ts";
import { historyAnswer, suggestionsAnswer, writingsAnswer } from "../src/protocol.ts";
import { changeId, changes, RECEIVED, stamp } from "./fixtures.ts";
import { plan, rope } from "./plan.ts";
import { opening, send, text, undo, type Fields } from "./programs.ts";
import { failure, served, type Served } from "./served.ts";

const MINUTE = 60_000;
const at = (minute: number) => ({ occurredAt: RECEIVED + minute * MINUTE });
const status = (value: string, minute = 0, reference = rope): Fields => ({ field: "problem", reference, value: { status: value }, ...at(minute) });
const detail = (name: string, value: Fields | null, minute = 0, reference = rope): Fields => ({ field: "session", reference, detail: name, value, ...at(minute) });
const hint = (number: number, minute: number) => detail("hint", { hint: number }, minute);
const solution = (minute: number) => detail("answer", { seen: true }, minute);
const answer = (words: string, minute: number, id = 1): Fields => ({ ...text(rope, id, { kind: "answer", text: words }), ...at(minute) });

const study = (service: Served) => opening(service, "career");
const value = async (service: Served) => (await study(service)).problems[0]?.value;
const sessions = async (service: Served) => (await study(service)).sessions.map(({ detail: name, value: said, occurredAt }) => [name, said, (occurredAt - RECEIVED) / MINUTE]);

function exported({ dataDirectory }: Served, name = "export"): (file: string) => string {
  const folder = join(dataDirectory, "..", name);
  exportStudy({ dataDirectory, folder });
  return (file) => readFileSync(join(folder, file), "utf8");
}

/** Puts something else in the place of the problem. */
async function replace({ write, service }: Served, equivalence: string) {
  const program = String(plan["program.yaml"]);
  const problem = String(plan["climbers-rope.yaml"]);
  write({
    "program.yaml": program.replace("closing: physics.climbers-rope", "closing: physics.new-rope"), "climbers-rope.yaml": undefined,
    "new-rope.yaml": problem.replace("id: physics.climbers-rope", "id: physics.new-rope"), "changes.yaml": changes({ from: rope, to: [["exercise:physics.new-rope", equivalence]] }),
  });
  assert.deepEqual(await service.study.content.refresh(), { status: "rebuilt" });
}

describe("a problem that is solved on paper", () => {
  it("can be begun, put off, done and undone, and begins again", async (t) => {
    const service = await served(t, plan);
    assert.equal(await value(service), null);
    for (const [index, said] of ["in-progress", "postponed", "in-progress", "done"].entries()) {
      await send(service, index + 1, status(said, index));
      assert.deepEqual(await value(service), { status: said });
    }
    await undo(service, 5, 4);
    assert.deepEqual(await value(service), { status: "in-progress" });
    await send(service, 6, status("pending", 9));
    assert.equal((await study(service)).problems[0]?.restartedAt, at(9).occurredAt);
  });

  it("is done without being well done: how it went is said apart, and neither changes the other", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, status("done"));
    assert.deepEqual(await sessions(service), []);
    await send(service, 2, detail("outcome", { outcome: "needs-review" }, 1), status("in-progress", 2));
    assert.deepEqual([await value(service), await sessions(service)], [{ status: "in-progress" }, [["outcome", { outcome: "needs-review" }, 1]]]);
    assert.deepEqual((await study(service)).activities.filter((activity) => activity.value !== null), []);
  });

  it("says which hints and whether the solution were opened, each since the first time, whatever arrives first", async (t) => {
    const all = [hint(1, 2), hint(1, 6), hint(2, 4), solution(8), solution(9)];
    for (const order of [[0, 1, 2, 3, 4], [4, 1, 3, 2, 0]]) {
      const service = await served(t, plan);
      await send(service, 1, ...order.map((index) => all[index] ?? {}));
      assert.deepEqual(await sessions(service), [["hint", { hint: 1 }, 2], ["hint", { hint: 2 }, 4], ["answer", { seen: true }, 8]]);
      // Begun again, what was opened before belongs to the other time.
      await send(service, 6, status("pending", 20), hint(1, 22), hint(1, 25));
      assert.deepEqual(await sessions(service), [["hint", { hint: 1 }, 22], ["hint", { hint: 2 }, 4], ["answer", { seen: true }, 8]]);
      await send(service, 9, detail("hint", null, 30));
      assert.deepEqual(await sessions(service), [["answer", { seen: true }, 8]]);
    }
  });

  it("keeps what came out and the doubts, which can be asked for alone", async (t) => {
    const service = await served(t, plan);
    const doubt = { ...text(rope, 2, { kind: "doubt", text: "¿Por qué tira de los dos lados?", resolved: false }), ...at(2) };
    await send(service, 1, answer("Me dio 5,2 kN. Me trabé en el 3.", 1), doubt);
    const { writings } = await study(service);
    assert.deepEqual(writings.map(({ reference, value: said }) => [reference, said.kind]), [[rope, "answer"], [rope, "doubt"]]);
    const alone = writingsAnswer.parse(await (await service.get(`/api/1/writings?about=${rope}`)).json());
    assert.deepEqual(alone.writings, writings);
  });

  const invalid: [string, Fields][] = [
    ["a status of an activity", status("completed")], ["a problem that is an activity", status("done", 0, "activity:physics.work-and-energy")],
    ["an activity that is a problem", { field: "activity", reference: rope, value: { status: "completed" } }], ["a hint without number", detail("hint", { hint: 0 })],
    ["a hint of an activity", detail("hint", { hint: 1 }, 0, "activity:physics.work-and-energy")], ["a moment of a session", detail("act", { act: "read" })],
    ["a prediction", text(rope, 1, { kind: "prediction", text: "a" })],
  ];
  it("refuses what does not fit, and stores nothing", async (t) => {
    const service = await served(t, plan);
    for (const [name, change] of invalid) {
      await t.test(name, async () => { await failure(await service.post("/api/1/changes", { ...stamp(1), basedOn: change["field"] === "writing" ? null : undefined, ...change }), 400, "invalid-request"); });
    }
    await failure(await service.post("/api/1/changes", { ...stamp(1), ...status("done", 0, "exercise:other") }), 404, "unknown-reference");
    assert.equal((await study(service)).seq, 0);
  });

  it("goes to another identifier, or waits for a decision where it is not the same", async (t) => {
    const recorded = [status("done"), detail("outcome", { outcome: "understood" }, 1), hint(1, 2), solution(3), answer("5,2 kN", 4)];
    const full = await served(t, plan);
    await send(full, 1, ...recorded);
    await replace(full, "full");
    const now = await study(full);
    assert.deepEqual(now.problems, [{ reference: "exercise:physics.new-rope", value: { status: "done" }, carriedFrom: [rope], restartedAt: null }]);
    assert.deepEqual([now.sessions.map(({ detail: name, carriedFrom }) => [name, ...carriedFrom]), now.writings.map(({ shownAt }) => shownAt)],
      [[["outcome", rope], ["hint", rope], ["answer", rope]], ["exercise:physics.new-rope"]]);

    const partial = await served(t, plan);
    await send(partial, 1, ...recorded);
    await replace(partial, "partial");
    const suggested = suggestionsAnswer.parse(await (await partial.get("/api/1/suggestions")).json()).suggestions;
    assert.deepEqual(suggested.map(({ field, reference }) => [field, reference]), [["problem", rope], ["session", rope], ["writing", rope]]);
    const waiting = await study(partial);
    assert.deepEqual([waiting.problems[0]?.value, waiting.sessions, waiting.writings], [null, [], []]);
    assert.deepEqual(waiting.unplaced.map(({ owners, title }) => [owners, title]), [[["exercise:physics.new-rope"], "La cuerda que frena a un escalador"]]);
    await send(partial, 6, { field: "succession", reference: rope, successor: "exercise:physics.new-rope", value: { decision: "accepted" } });
    assert.deepEqual([(await study(partial)).problems[0]?.value, (await study(partial)).writings.length], [{ status: "done" }, 1]);
  });

  it("keeps what it asked when it was solved, although its words change", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, answer("a", 1));
    service.write({ "climbers-rope.yaml": String(plan["climbers-rope.yaml"]).replace("Un escalador de 80 kg", "Un escalador de 60 kg") });
    assert.deepEqual(await service.service.study.content.refresh(), { status: "rebuilt" });
    const [writing] = (await study(service)).writings;
    assert.match(writing?.askedAs[0]?.title ?? "", /^La cuerda que frena a un escalador\n\nUn escalador de 80 kg/);
    const { changes: history } = historyAnswer.parse(await (await service.get(`/api/1/history?reference=${rope}`)).json());
    assert.deepEqual(history.map(({ changeId: id, title }) => [id, title]), [[changeId(1), "La cuerda que frena a un escalador"]]);
    const writings = exported(service)("escritos.md");
    assert.match(writings, /Lo que decía el problema:\n\n- Cuando lo escribí: «La cuerda que frena a un escalador Un escalador de 80 kg/);
    assert.match(writings, /^Lo que dice el problema: «Un escalador de 60 kg/m);
  });
});

describe("the export of a problem", () => {
  it("says what was done, how it went, what was opened and when it was written, each apart", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, status("done", 9), detail("outcome", { outcome: "needs-review" }, 9), hint(1, 2), hint(2, 4), solution(6), answer("Me dio 5,2 kN.", 5), answer("Después.", 8, 2),
      { field: "activity", reference: "activity:physics.partial-derivatives", value: { status: "skipped" } });
    const file = exported(service);
    const name = "- **La cuerda que frena a un escalador**";
    const lines = file("progreso.md").split("\n");
    const time = (minute: number) => `(2027-01-15 08:${String(minute + 1).padStart(2, "0")} UTC). \`${rope}\``;
    for (const line of [`${name}: hecho ${time(9)}`, `${name}: quiero repasarlo ${time(9)}`, `${name}: abrí la pista 1 ${time(2)}`, `${name}: abrí la pista 2 ${time(4)}`, `${name}: vi la solución ${time(6)}`]) {
      assert.ok(lines.includes(line), `${line} is not in ${lines.join("\n")}`);
    }
    assert.ok(lines.includes("## Problemas"));
    assert.match(file("progreso.md"), /Derivadas parciales\*\*: omitida/);
    const writings = file("escritos.md");
    assert.match(writings, /^## La cuerda que frena a un escalador\n\n`exercise:physics\.climbers-rope`\n\nLo que dice el problema: «Un escalador de 80 kg/m);
    assert.equal(writings.split("Un escalador de 80 kg").length, 2);
    assert.match(writings, /### Lo que me salió, o dónde me trabé, [^\n]*\n\nLo escribí antes de ver la solución\. La vi por primera vez el 2027-01-15 08:07 UTC\.\n\n> Me dio 5,2 kN\./);
    assert.match(writings, /Lo escribí después de ver la solución\. [^\n]*\n\n> Después\./);
    assert.match(file("LEEME.md"), /no que esté bien/);
  });
});
