import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { z } from "zod";
import { recordAnswer } from "../src/protocol.ts";
import { changeId, stamp } from "./fixtures.ts";
import { files, opening, read, text, undo, type Fields } from "./programs.ts";
import { failure, served, type Served } from "./served.ts";

const doubt = (words: string): Fields => ({ kind: "doubt", text: words, resolved: false });
/** Change number `number` of text 1, made with the one that another change left in view. */
const change = (number: number, words: string | null, basedOn: number | null): Fields => ({
  ...stamp(number), ...text(read, 1, doubt("")), value: words === null ? null : doubt(words), basedOn: basedOn === null ? null : changeId(basedOn),
});
const first = String(text(read, 1, {})["writing"]);

type Change = z.infer<typeof recordAnswer>["change"];
/** Sends a change and gives where it was kept. */
async function store({ post }: Served, sent: Fields, status = 201): Promise<{ writing: string; apartFrom: string | null }> {
  const answer = await post("/api/1/changes", sent);
  assert.equal(answer.status, status, await answer.clone().text());
  const stored: Change = recordAnswer.parse(await answer.json()).change;
  assert.ok(stored.field === "writing");
  return { writing: stored.writing, apartFrom: stored.apartFrom };
}

const shown = async (service: Served) => (await opening(service)).writings.map(({ writing, value, changeId: version, apartFrom }) => [writing, value.text, version, apartFrom]);
const words = async (service: Served) => (await opening(service)).writings.map(({ value }) => value.text).sort();

describe("a text that is changed in two places", () => {
  it("is edited while the version in view is still the current one", async (t) => {
    const service = await served(t, files);
    assert.deepEqual(await store(service, change(1, "a", null)), { writing: first, apartFrom: null });
    assert.deepEqual(await shown(service), [[first, "a", changeId(1), null]]);
    assert.deepEqual(await store(service, change(2, "b", 1)), { writing: first, apartFrom: null });
    assert.deepEqual(await shown(service), [[first, "b", changeId(2), null]]);
  });

  it("stays in both versions, each one a text, and the answer says where", async (t) => {
    const service = await served(t, files);
    await store(service, change(1, "a", null));
    await store(service, change(2, "de un aparato", 1));
    const kept = { writing: changeId(3), apartFrom: first };
    assert.deepEqual(await store(service, change(3, "del otro", 1)), kept);
    // The answer was lost, and it is sent again.
    assert.deepEqual(await store(service, change(3, "del otro", 1), 200), kept);
    assert.deepEqual(await shown(service), [[first, "de un aparato", changeId(2), null], [changeId(3), "del otro", changeId(3), first]]);
    // The device goes on without having read any answer, and later with it.
    assert.deepEqual(await store(service, change(4, "del otro, sigue", 3)), kept);
    assert.deepEqual(await store(service, { ...change(5, "del otro, sigue más", 4), writing: changeId(3) }), { writing: changeId(3), apartFrom: null });
    assert.deepEqual(await shown(service), [[first, "de un aparato", changeId(2), null], [changeId(3), "del otro, sigue más", changeId(5), first]]);
    assert.deepEqual(await store(service, change(4, "del otro, sigue", 3), 200), kept);
  });

  it("is not taken for the same change when its identifier comes with something else", async (t) => {
    const service = await served(t, files);
    await store(service, change(1, "a", null));
    await store(service, change(2, "b", 1));
    await store(service, change(3, "c", 1));
    for (const other of [change(3, "c", 2), change(3, "d", 1), { ...change(3, "c", 1), writing: changeId(9) }]) {
      await failure(await service.post("/api/1/changes", other), 409, "change-id-reused");
    }
  });

  it("can be undone in one version without touching the other", async (t) => {
    const service = await served(t, files);
    for (const sent of [change(1, "a", null), change(2, "b", 1), change(3, "c", 1)]) await store(service, sent);
    await undo(service, 4, 3);
    assert.deepEqual(await words(service), ["b"]);
    await undo(service, 5, 2);
    // What undoing brings back is the version that was there, with its own change.
    assert.deepEqual(await shown(service), [[first, "a", changeId(1), null]]);
    assert.deepEqual(await store(service, change(6, "d", 1)), { writing: first, apartFrom: null });
  });

  it("is not deleted when it says something that the person did not have in view", async (t) => {
    const service = await served(t, files);
    for (const sent of [change(1, "a", null), change(2, "b", 1)]) await store(service, sent);
    for (let times = 0; times < 2; times += 1) await failure(await service.post("/api/1/changes", change(3, null, 1)), 409, "changed-later");
    assert.deepEqual(await words(service), ["b"]);
    await store(service, change(4, null, 2));
    assert.deepEqual(await words(service), []);
    await failure(await service.post("/api/1/changes", change(5, null, 2)), 409, "nothing-recorded");
  });

  it("comes back when it was deleted in one place and edited in another", async (t) => {
    const service = await served(t, files);
    for (const sent of [change(1, "a", null), change(2, null, 1)]) await store(service, sent);
    assert.deepEqual(await store(service, change(3, "b", 1)), { writing: first, apartFrom: null });
    assert.deepEqual(await words(service), ["b"]);
  });

  it("is kept also when the study no longer has the version in view, as after putting back an older copy", async (t) => {
    const service = await served(t, files);
    assert.deepEqual(await store(service, change(5, "sin nada antes", 4)), { writing: first, apartFrom: null });
    assert.deepEqual(await store(service, change(7, "otra", 6)), { writing: changeId(7), apartFrom: first });
    assert.deepEqual(await words(service), ["otra", "sin nada antes"]);
  });

  it("does not follow a version of another text", async (t) => {
    const service = await served(t, files);
    await store(service, change(1, "a", null));
    await store(service, { ...change(2, "de otro", null), writing: changeId(8) });
    await store(service, change(3, "b", 2));
    assert.deepEqual(await words(service), ["a", "b", "de otro"]);
  });

  it("has to say what was in view", async (t) => {
    const service = await served(t, files);
    const { basedOn: _missing, ...silent } = change(1, "a", null);
    assert.match(await failure(await service.post("/api/1/changes", silent), 400, "invalid-request"), /basedOn/);
  });

  // What each device did without connection, on the text that change 1 left. The numbers do not depend on the order of arrival.
  const [ONE, OTHER] = [[2, 3, 4], [5, 6, 7]];
  const plans: { name: string; one: (string | null)[]; other: (string | null)[]; left: string[] }[] = [
    { name: "both edit", one: ["x1", "x2", "x3"], other: ["y1", "y2"], left: ["x3", "y2"] },
    { name: "one deletes and the other edits", one: [null], other: ["y1", "y2", "y3"], left: ["y3"] },
    { name: "one edits and deletes, and the other edits", one: ["x1", null], other: ["y1", "y2"], left: ["y2"] },
    { name: "one deletes and writes again, and the other edits", one: [null, "x2"], other: ["y1"], left: ["x2", "y1"] },
    { name: "both delete", one: [null], other: [null], left: [] },
  ];
  for (const { name, one, other, left } of plans) {
    it(`says the same in the end whatever arrives first, when ${name}`, async (t) => {
      const queueOf = (steps: readonly (string | null)[], numbers: readonly number[]) =>
        steps.map((step, index) => change(numbers[index] ?? 0, step, numbers[index - 1] ?? 1));
      for (const order of orders(queueOf(one, ONE), queueOf(other, OTHER))) {
        const service = await served(t, files);
        await store(service, change(1, "a", null));
        // Each one arrives, its answer is lost, and it is sent again.
        for (const sent of order) for (let times = 0; times < 2; times += 1) {
          const { status } = await service.post("/api/1/changes", sent);
          assert.ok([200, 201].includes(status) || (sent["value"] === null && status === 409), `${status}`);
        }
        assert.deepEqual(await words(service), left, JSON.stringify(order.map(({ value }) => value)));
      }
    });
  }
});

/** Every way in which two queues can arrive, each one in its own order. */
function orders(one: readonly Fields[], other: readonly Fields[]): Fields[][] {
  const [a, ...restOfOne] = one;
  const [b, ...restOfOther] = other;
  if (a === undefined || b === undefined) return [[...one, ...other]];
  return [...orders(restOfOne, other).map((rest) => [a, ...rest]), ...orders(one, restOfOther).map((rest) => [b, ...rest])];
}
