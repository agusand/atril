import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadStudy } from "../src/saving/load.ts";
import { apply, missingFrom, nothingRecorded, textOf, type Records, type Text, type Unplaced } from "../src/saving/records.ts";
import type { StudyAnswer, StudyService } from "../src/saving/service.ts";
import type { Program } from "../src/study/study-session.ts";

const [writing, first, second] = ["00000000-0000-4000-8000-000000000001", "00000000-0000-4000-8000-000000000002", "00000000-0000-4000-8000-000000000003"];
const [reference, a, b] = ["prompt:some.activity/old", "prompt:some.activity/a", "prompt:some.activity/b"];
const value = (text: string) => ({ kind: "answer", text }) as const;
const placed = (shownAt: string): Text => ({ writing, reference, shownAt, value: value("antes"), at: 1, utcOffset: null, changeId: first, askedAs: [] });
const waiting: Unplaced = { writing, reference, value: value("antes"), at: 1, utcOffset: null, changeId: first, askedAs: [], owners: ["activity:some.activity"], title: "La pregunta", successors: [b], canDecide: true };
const edit = (text: string | null) => ({ fact: { field: "writing", reference, writing, value: text === null ? null : value(text) }, occurredAt: 2, changeId: second }) as const;

describe("a text that is in several places at once", () => {
  const split: Records = { ...nothingRecorded, texts: [placed(a), placed(b)], unplaced: [waiting] };

  it("is changed in all of them, so the next change is based on this one", () => {
    const after = apply(split, edit("después"));
    assert.deepEqual([...after.texts, ...after.unplaced].map((text) => [text.value.text, text.changeId, text.at]), Array(3).fill(["después", second, 2]));
    assert.deepEqual(after.texts.map(({ shownAt }) => shownAt), [a, b]);
    assert.equal(textOf(after, writing)?.changeId, second);
  });

  it("is deleted from all of them, and begins in what it is about", () => {
    const { texts, unplaced } = apply(split, edit(null));
    assert.deepEqual([texts, unplaced], [[], []]);
    assert.equal(apply(nothingRecorded, edit(null)), nothingRecorded);
    assert.deepEqual(apply(nothingRecorded, edit("nuevo")).texts, [{ ...placed(reference), value: value("nuevo"), at: 2, changeId: second }]);
  });
});

it("a text that waits is also something that one had in view, if an older study does not have it", () => {
  assert.deepEqual(missingFrom(nothingRecorded, { ...nothingRecorded, unplaced: [waiting] }).map(({ fact }) => fact), [edit("antes").fact]);
});

it("a text that waits in two programs, or for two reasons, is one, with all its owners and successors", async () => {
  const unplaced = (owner: string, reason: "split" | "unknown", successors: readonly string[]): StudyAnswer["unplaced"][number] => ({
    field: "writing", writing, reference, value: value("antes"), occurredAt: 1, utcOffset: null, askedAs: [], changeId: first, apartFrom: null, owners: [owner], title: "La pregunta", reason,
    successors: successors.map((successor) => ({ reference: successor, equivalence: "partial" })),
  });
  const study = (id: string, texts: StudyAnswer["unplaced"]): [string, StudyAnswer] =>
    [id, { contentFingerprint: null, seq: 1, activities: [], parts: [], concepts: [], problems: [], sessions: [], writings: [], unplaced: texts }];
  const load = async (...studies: [string, StudyAnswer][]) => {
    const answers = new Map(studies);
    const service: StudyService = {
      content: () => Promise.resolve({ kind: "ok", value: { contentFingerprint: null, programs: [] } }),
      history: () => Promise.resolve({ kind: "ok", value: { changes: [] } }),
      study: (id) => {
        const answer = answers.get(id);
        return Promise.resolve(answer === undefined ? { kind: "lost" } : { kind: "ok", value: answer });
      },
      backups: () => Promise.resolve({ kind: "lost" }), know: () => Promise.resolve({ kind: "lost" }), send: () => Promise.resolve({ kind: "lost" }),
    };
    const loaded = await loadStudy(service, studies.map(([id]): Program => ({ id, title: id, description: "", stages: [], problems: [], outside: { steps: [], problems: [] } })));
    assert.ok(typeof loaded !== "string");
    return loaded.records;
  };
  const shared = await load(study("one", [unplaced("activity:shared", "split", [a])]), study("other", [unplaced("evaluation:shared", "split", [a, b])]));
  assert.deepEqual(shared.unplaced.map(({ owners, successors, canDecide }) => [owners, successors, canDecide]), [[["activity:shared", "evaluation:shared"], [a, b], true]]);
  const moved = apply(shared, { fact: { field: "succession", reference, successor: a, value: { decision: "accepted" } }, occurredAt: 2, changeId: second });
  assert.deepEqual([moved.texts.map(({ shownAt }) => shownAt), moved.unplaced], [[a], []]);
  const reasons = await load(study("one", [unplaced("activity:shared", "split", [a]), unplaced("activity:shared", "unknown", [])]));
  assert.deepEqual(reasons.unplaced.map(({ successors, canDecide }) => [successors, canDecide]), [[[a], false]]);
});
