import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { stepsOf } from "../src/study/route.ts";
import type { SessionEvent } from "../src/study/session-state.ts";
import { referenceOf, sessionOf } from "../src/study/studies.ts";
import type { Program, Step } from "../src/study/study-session.ts";
import { contentOf, sessionsOf } from "./repository.ts";
import { browser, desk, until, type Desk } from "./study-service.ts";

let programs: Program[];
let atoms: Step;
before(async () => {
  programs = sessionsOf(await contentOf("content")).programs;
  const [first] = stepsOf(programs);
  assert.ok(first !== undefined);
  atoms = first;
});

const [other, conversation] = ["77777777-7777-4777-8777-777777777777", "88888888-8888-4888-8888-888888888888"];
const note = (text: string): SessionEvent => ({ type: "note", id: crypto.randomUUID(), text });
const stamp = () => ({ changeId: crypto.randomUUID(), deviceId: other, occurredAt: Date.now() });

function say(place: Desk, text: string): void {
  const said = place.service().study.addMessage({ ...stamp(), field: "conversation", reference: referenceOf(atoms), conversation, value: { by: "person", text } });
  assert.ok(said.ok);
}

describe("what is said to the tutor is news of the journal, and not of the study", () => {
  const opened = async (t: Parameters<typeof desk>[0]) => {
    const place = await desk(t, programs);
    let loads = 0;
    place.wire.through = (request, _method, path) => {
      if (path.endsWith("/study")) loads += 1;
      return request();
    };
    const tab = await place.tab(browser());
    const saved = () => until("everything saved", () => tab.view.saving === "saved" && tab.view.waiting.length === 0);
    return { place, tab, saved, loads: () => loads };
  };

  it("does not load the study again, also with something of one's own in between", async (t) => {
    const { place, tab, saved, loads } = await opened(t);
    say(place, "una");
    await tab.wake();
    assert.equal(loads(), 1);
    say(place, "dos");
    tab.record(atoms, note("mía"));
    await saved();
    say(place, "tres");
    await tab.wake();
    assert.equal(loads(), 1);
    assert.deepEqual(sessionOf(atoms, tab.view.studies).notes.map(({ text }) => text), ["mía"]);
  });

  it("still brings what another device did among the messages", async (t) => {
    const { place, tab, saved, loads } = await opened(t);
    say(place, "una");
    const done = place.service().study.record({ ...stamp(), field: "writing", reference: referenceOf(atoms), writing: crypto.randomUUID(), basedOn: null, value: { kind: "note", text: "de otro" } });
    assert.ok(done.ok, JSON.stringify(done));
    tab.record(atoms, note("mía"));
    await saved();
    say(place, "dos");
    await tab.wake();
    assert.equal(loads(), 2);
    assert.deepEqual(sessionOf(atoms, tab.view.studies).notes.map(({ text }) => text).sort(), ["de otro", "mía"]);
  });

  it("still notices an older study in the place of the last one", async (t) => {
    const { place, tab, saved } = await opened(t);
    await place.stop();
    place.remember();
    await place.start();
    tab.record(atoms, note("la que falta"));
    await tab.wake();
    await saved();
    await place.stop();
    place.putBack();
    await place.start();
    for (const text of ["una", "dos", "tres"]) say(place, text);
    await tab.wake();
    assert.deepEqual(tab.view.left.map(({ text }) => text), ["la que falta"]);
  });
});
