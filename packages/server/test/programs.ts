import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { studyAnswer } from "../src/protocol.ts";
import { base, changeId, changes, contentOf, inView, secondProgram, stamp, type Files, type Outcome } from "./fixtures.ts";
import type { Served } from "./served.ts";

export type Fields = Record<string, unknown>;

export const read = "activity:physics.read";
export const guess = "prompt:physics.read/guess";
const exam = {
  format: 1, kind: "evaluation", id: "exam", title: "Oral", questions: [{ id: "why", type: "conceptual", prompt: "¿Por qué?" }],
};
const asks = (id: string, rest: Fields = {}) => contentOf.activity(id, {
  prompts: [{ id: "guess", role: "try", text: "¿Qué camino gana?" }, { id: "tell", role: "close", text: "Contalo." }], ...rest,
});
/** An activity that asks two things and has an evaluation, next to another program. */
export const files: Files = { ...base, ...secondProgram, "programs/physics/read.yaml": asks("physics.read", { evaluations: ["exam"] }), "exam.yaml": exam };

export const text = (reference: string, id: number, value: Fields): Fields =>
  ({ field: "writing", reference, writing: `00000000-0000-4000-9000-${String(id).padStart(12, "0")}`, value });

/** Sends each change as an application that shows the content in use. */
export async function send({ post, service }: Served, first: number, ...statements: readonly Fields[]): Promise<void> {
  const contentFingerprint = service.study.content.fingerprint();
  for (const [index, statement] of statements.entries()) {
    const answer = await post("/api/1/changes", { ...stamp(first + index), contentFingerprint, ...inView(service.study, statement), ...statement });
    assert.equal(answer.status, 201, await answer.text());
  }
}

export const undo = async ({ post }: Served, number: number, undoes: number) =>
  assert.equal((await post("/api/1/undos", { ...stamp(number), undoes: changeId(undoes) })).status, 201);

export const opening = async ({ get }: Served, program = "physics") => studyAnswer.parse(await (await get(`/api/1/programs/${program}/study`)).json());

/** Puts these activities in the physics program, without those that the ledger says that became others. */
export async function evolve({ write, service, contentDirectory }: Served, ids: readonly string[], ...ledger: readonly Outcome[]) {
  const gone = ledger.map(({ from }) => (from === read ? "programs/physics/read.yaml" : `${from.replace("activity:", "")}.yaml`));
  write({
    ...Object.fromEntries(gone.filter((name) => existsSync(join(contentDirectory, name))).map((name) => [name, undefined])),
    "programs/physics/program.yaml": contentOf.program("physics", ids), "changes.yaml": changes(...ledger),
    ...Object.fromEntries(ids.map((id) => [`${id}.yaml`, asks(id)])),
  });
  assert.deepEqual(await service.study.content.refresh(), { status: "rebuilt" });
}
