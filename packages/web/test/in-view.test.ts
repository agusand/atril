import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { before, describe, it, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { loadContentDirectory } from "academic-content";
import { fingerprintOf } from "server/content-fingerprint";
import type { Keeper } from "../src/saving/keeper.ts";
import { utcOffsetAt } from "../src/saving/local-time.ts";
import { plainWords } from "../src/saving/plain-words.ts";
import type { SessionEvent, SessionState } from "../src/study/session-state.ts";
import type { Program, StudySession } from "../src/study/study-session.ts";
import { contentOf, get, sessionsOf } from "./repository.ts";
import { browser, desk, until, type Desk } from "./study-service.ts";

const contentDirectory = fileURLToPath(new URL("../../../content", import.meta.url));
let programs: Program[];
let hamilton: StudySession;
let noether: StudySession;
let closing: StudySession;
let free: string;
let fingerprint: string;
before(async () => {
  const built = sessionsOf(await contentOf("content"));
  programs = built.programs;
  hamilton = get(built.sessions, "variational.hamilton-principle");
  noether = get(built.sessions, "variational.noether-theorem");
  closing = get(built.sessions, "variational.unit-closing");
  free = hamilton.prompts.try[0]?.reference ?? "";
  fingerprint = await fingerprintOf(contentDirectory);
});
const write = (about: string, text: string): SessionEvent => ({ type: "write", about, text });
const of = (tab: Keeper, session = hamilton): SessionState => {
  const state = tab.view.studies[session.activity];
  assert.ok(state !== undefined, "nothing is known about it");
  return state;
};
const saved = (tab: Keeper): Promise<void> => until("everything saved", () => tab.view.saving === "saved" && tab.view.waiting.length === 0);
/** What is in the journal about something, the oldest first. */
const journal = (place: Desk, reference: string) => place.service().study.history({ reference }).toReversed();
const said = (place: Desk, reference: string): string[] => journal(place, reference).flatMap((change) => {
  if (change.field === "writing") return [change.newValue?.text ?? "nothing"];
  return change.field === "session" && change.detail === "answer" ? ["(seen)"] : [];
});

/** Puts the person in another place of the world until the test ends. */
function live(t: TestContext, zone: string): (other: string) => void {
  const { TZ } = process.env;
  t.after(() => { if (TZ === undefined) delete process.env["TZ"]; else process.env["TZ"] = TZ; });
  process.env["TZ"] = zone;
  return (other) => { process.env["TZ"] = other; };
}

describe("the local time of the person", () => {
  it("is that of when each change was made, also if it is sent from another place, and again", async (t) => {
    const travel = live(t, "America/Argentina/Buenos_Aires");
    const place = await desk(t, programs);
    let isCut = false;
    const statuses: number[] = [];
    const wire: Desk["wire"] = { through: async (request, method) => {
      const response = await request();
      if (method !== "POST") return response;
      // The first one is stored, but nobody hears it.
      if (statuses.push(response.status) === 1) throw new TypeError("fetch failed");
      return response;
    } };
    const tab = await place.tab(browser(), { isCut: () => isCut, wire });
    isCut = true;
    tab.record(hamilton, write(free, "en casa"));
    await until("offline", () => tab.view.saving === "offline");
    travel("Asia/Kathmandu");
    isCut = false;
    await saved(tab);
    assert.deepEqual(journal(place, free).map(({ utcOffset }) => utcOffset), [-180]);
    tab.record(hamilton, { type: "judge", judgement: "review" });
    await saved(tab);
    assert.equal(journal(place, `activity:${hamilton.activity}`).at(-1)?.utcOffset, 345);
    // The one that was sent twice was the same: another one with its identifier would be refused.
    assert.ok(statuses.includes(200) && statuses.every((status) => status < 300), String(statuses));
  });

  it("is not said when it is one that the study does not take", (t) => {
    live(t, "Africa/Monrovia");
    // Until 1972 its clocks were 44 minutes and a half behind.
    assert.deepEqual([utcOffsetAt(0), utcOffsetAt(Date.parse("2026-12-24"))], [null, 0]);
  });

  it("is not made up for what waited since before it was said", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const id = "001798000000000-7b0c2c3e-9d0b-4c43-9c1c-2f5f3b1f6a10";
    mine.paper.set(`atril/change/${id}`, JSON.stringify({
      format: 2, id, changeId: "7b0c2c3e-9d0b-4c43-9c1c-2f5f3b1f6a10", occurredAt: Date.now(), base: null, basedOn: null, contentFingerprint: null, wasSent: false, problem: null,
      fact: { field: "writing", reference: free, writing: "7b0c2c3e-9d0b-4c43-9c1c-2f5f3b1f6a11", value: { kind: "prediction", text: "esperaba acá" } },
    }));
    const tab = await place.tab(mine);
    await saved(tab);
    assert.deepEqual(journal(place, free).map(({ utcOffset }) => utcOffset), [null]);
    assert.equal(of(tab).written[free], "esperaba acá");
  });

  it("goes with a text to where it is read later, and to the study where it is brought back", async (t) => {
    const travel = live(t, "America/Argentina/Buenos_Aires");
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    await place.stop();
    place.remember();
    await place.start();
    tab.record(hamilton, write(free, "de noche"));
    await saved(tab);
    const at = of(tab).writtenAt[free];
    await place.stop();
    place.putBack();
    await place.start();
    travel("Asia/Kathmandu");
    await tab.wake();
    await tab.bringBack();
    await saved(tab);
    assert.deepEqual(journal(place, free).map(({ occurredAt, utcOffset }) => [occurredAt, utcOffset]), [[at, -180]]);
    tab.record(hamilton, { type: "start-again" });
    assert.deepEqual(of(tab).earlier.map(({ text, utcOffset }) => [text, utcOffset]), [["de noche", -180]]);
    await saved(tab);
    assert.deepEqual(of(await place.tab(browser())).earlier.map(({ text, utcOffset }) => [text, utcOffset]), [["de noche", -180]]);
  });
});

describe("the content that was on the screen", () => {
  /** The content with the first question of Hamilton said in other words. */
  const reworded = async (t: TestContext): Promise<{ directory: string; programs: Program[]; fingerprint: string; before: string }> => {
    const directory = mkdtempSync(join(tmpdir(), "atril-content-"));
    t.after(() => rmSync(directory, { recursive: true, force: true }));
    cpSync(contentDirectory, directory, { recursive: true });
    const { activities } = await contentOf("content");
    const text = activities.get(hamilton.activity)?.prompts?.find(({ id }) => free.endsWith(`/${id}`))?.text.trim() ?? "";
    const file = join(directory, "programs", "physics-mathematics", "activities", "hamilton-principle.yaml");
    const first = text.split(/\s+/)[0] ?? "";
    const source = readFileSync(file, "utf8");
    assert.ok(source.includes(first));
    writeFileSync(file, source.replace(first, `Ahora: ${first}`));
    const result = await loadContentDirectory(directory);
    assert.ok(result.ok, JSON.stringify(result));
    return { directory, programs: sessionsOf(result.content).programs, fingerprint: await fingerprintOf(directory), before: text };
  };

  it("goes with each change, also with one that waited since an older application, and a text says what it answered", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    let isCut = false;
    const old = await place.tab(mine, { contentFingerprint: fingerprint, isCut: () => isCut });
    isCut = true;
    old.record(hamilton, write(free, "uno"));
    old.stop();
    const now = await reworded(t);
    await place.stop();
    await place.start(now.directory);
    isCut = false;
    const tab = await place.tab(mine, { programs: now.programs, contentFingerprint: now.fingerprint, pauses: { writing: 100_000 } });
    tab.record(hamilton, write(free, "uno y dos"));
    tab.leave();
    await saved(tab);
    // Also in the tab that sent them, without loading the page again.
    await until("what the question said", () => of(tab).askedBefore[free] !== undefined);
    assert.deepEqual(of(tab).askedBefore[free]?.map(({ title, isSure }) => [title, isSure]), [[now.before, true]]);
    const changes = journal(place, free);
    assert.deepEqual(changes.map(({ contentFingerprint, isTitleSure }) => [contentFingerprint, isTitleSure]), [[fingerprint, true], [now.fingerprint, true]]);
    const elsewhere = of(await place.tab(browser(), { programs: now.programs }));
    assert.deepEqual([elsewhere.written[free], elsewhere.askedBefore[free]?.map(({ title, isSure }) => [plainWords(title), isSure])], ["uno y dos", [[plainWords(now.before), true]]]);
    // It goes with the text to what was written before.
    tab.record(hamilton, { type: "start-again" });
    await saved(tab);
    assert.deepEqual(of(await place.tab(browser(), { programs: now.programs })).earlier.map(({ askedAs }) => askedAs.map(({ title }) => title)), [[now.before]]);
  });

  it("is that of the old tab for what one writes in it", async (t) => {
    const place = await desk(t, programs);
    const old = await place.tab(browser(), { contentFingerprint: fingerprint });
    const now = await reworded(t);
    await place.stop();
    await place.start(now.directory);
    await old.wake();
    old.record(hamilton, write(free, "con lo que veo"));
    await saved(old);
    assert.deepEqual(journal(place, free).map(({ contentFingerprint, isTitleSure }) => [contentFingerprint, isTitleSure]), [[fingerprint, true]]);
  });

  it("does not say that a question was another one to who is still seeing it, also after saying that one knows", async (t) => {
    const place = await desk(t, programs);
    const old = await place.tab(browser(), { contentFingerprint: fingerprint });
    old.record(hamilton, write(free, "con lo que veo"));
    await saved(old);
    const now = await reworded(t);
    await place.stop();
    await place.start(now.directory);
    await old.wake();
    assert.deepEqual([old.view.isOutdated, of(old).askedBefore], [true, {}]);
    old.willReload();
    old.record(hamilton, { type: "start-again" });
    await saved(old);
    assert.deepEqual(of(old).earlier.map(({ askedAs }) => askedAs), [[]]);
    const loaded = await place.tab(browser(), { programs: now.programs, contentFingerprint: now.fingerprint });
    assert.deepEqual(of(loaded).earlier.map(({ askedAs }) => askedAs.length), [1]);
  });

  it("is not said of what was done with nobody knows which: a text that is brought back, and what an older application kept", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    mine.paper.set(`atril/desk/${hamilton.activity}`, JSON.stringify({
      round: 0, act: null, place: null, recalled: {}, onPaper: [free], drafts: [], spoken: [], figures: {}, opened: [], judgement: null, chosen: {},
    }));
    const tab = await place.tab(mine, { contentFingerprint: fingerprint });
    await saved(tab);
    assert.deepEqual(journal(place, free).map(({ contentFingerprint }) => contentFingerprint), [null]);
    await place.stop();
    place.remember();
    await place.start();
    const guide = hamilton.prompts.guide[0]?.reference ?? "";
    tab.record(hamilton, write(guide, "se pierde"));
    await saved(tab);
    assert.equal(journal(place, guide)[0]?.contentFingerprint, fingerprint);
    await place.stop();
    place.putBack();
    await place.start();
    await tab.wake();
    await tab.bringBack();
    await saved(tab);
    assert.deepEqual(journal(place, guide).map(({ contentFingerprint }) => contentFingerprint), [null]);
  });
});

describe("the first time that an answer was seen", () => {
  it("is between what was written before and after it, however quickly one writes and whether there is connection or not", async (t) => {
    for (const isOffline of [false, true]) {
      const place = await desk(t, programs);
      let isCut = false;
      const tab = await place.tab(browser(), { isCut: () => isCut });
      isCut = isOffline;
      tab.record(hamilton, write(free, "antes"));
      tab.record(hamilton, { type: "open", about: free });
      tab.record(hamilton, write(free, "antes y después"));
      if (isOffline) await until("offline", () => tab.view.saving === "offline");
      isCut = false;
      await saved(tab);
      assert.deepEqual(said(place, free), ["antes", "(seen)", "antes y después"]);
      const times = journal(place, free).map(({ occurredAt }) => occurredAt);
      assert.deepEqual(times, times.toSorted((a, b) => a - b));
    }
  });

  it("is known in each round of a step that was begun again without connection, with what was written before each time", async (t) => {
    const place = await desk(t, programs);
    let isCut = false;
    const tab = await place.tab(browser(), { isCut: () => isCut });
    isCut = true;
    const open: SessionEvent = { type: "open", about: free };
    for (const event of [write(free, "uno"), open, { type: "start-again" } as const, write(free, "dos"), open, write(free, "dos y tres")]) tab.record(hamilton, event);
    await until("offline", () => tab.view.saving === "offline");
    isCut = false;
    await saved(tab);
    assert.deepEqual(said(place, free), ["uno", "(seen)", "dos", "(seen)", "dos y tres"]);
    assert.deepEqual([of(tab).written[free], of(tab).earlier.map(({ text }) => text)], ["dos y tres", ["uno"]]);
  });

  it("is not lost either when the service cannot write for a while", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    let isOn = true;
    place.wire.through = (request, method) => (isOn && method === "POST"
      ? Promise.resolve(Response.json({ error: { code: "read-only", message: "It cannot be written." } }, { status: 503 })) : request());
    tab.record(hamilton, write(free, "antes"));
    await until("refused", () => tab.view.waiting.some(({ problem }) => problem === "read-only"));
    tab.record(hamilton, { type: "open", about: free });
    tab.record(hamilton, write(free, "antes y después"));
    await new Promise((resolve) => setTimeout(resolve, 150));
    isOn = false;
    tab.retry();
    await saved(tab);
    assert.deepEqual(said(place, free), ["antes", "(seen)", "antes y después"]);
    assert.deepEqual([of(tab).written[free], of(tab).others], ["antes y después", []]);
  });

  it("leaves one text when a version that was refused is thrown away and another one waits behind it", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(hamilton, write(free, "guardado"));
    await saved(tab);
    let isOn = true;
    place.wire.through = (request, method) => (isOn && method === "POST"
      ? Promise.resolve(Response.json({ error: { code: "read-only", message: "It cannot be written." } }, { status: 503 })) : request());
    tab.record(hamilton, write(free, "no se guarda"));
    const refused = () => tab.view.waiting.find(({ text, problem }) => text === "no se guarda" && problem === "read-only");
    await until("refused", () => refused() !== undefined);
    tab.record(hamilton, { type: "open", about: free });
    tab.record(hamilton, write(free, "el que sigue"));
    await until("refused again", () => refused() !== undefined);
    tab.discard(refused()?.id ?? "");
    isOn = false;
    tab.retry();
    await saved(tab);
    assert.deepEqual([of(tab).written[free], of(tab).others, tab.view.notice], ["el que sigue", [], null]);
    assert.deepEqual(said(place, free), ["guardado", "(seen)", "el que sigue"]);
  });

  it("is saved with what was written before and after it by trying once, when the clock was wrong", async (t) => {
    const place = await desk(t, programs);
    let wrong = 10 * 365 * 24 * 60 * 60 * 1000;
    const tab = await place.tab(browser(), { now: () => Date.now() + wrong });
    tab.record(hamilton, write(free, "antes"));
    await until("refused", () => tab.view.waiting.some(({ text, problem }) => text === "antes" && problem === "implausible-time"));
    tab.record(hamilton, { type: "open", about: free });
    tab.record(hamilton, write(free, "antes y después"));
    await until("all refused", () => tab.view.waiting.every(({ text, problem }) => text === "antes y después" || problem === "implausible-time"));
    wrong = 0;
    tab.retry();
    await saved(tab);
    assert.deepEqual(said(place, free), ["antes", "(seen)", "antes y después"]);
    assert.ok(journal(place, free).every(({ occurredAt }) => Math.abs(occurredAt - Date.now()) < 60_000));
    assert.deepEqual([of(tab).written[free], of(tab).others], ["antes y después", []]);
  });

  it("is said of everything that is asked, in the conversation and in a text of ours too, and of nothing else", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    const question = closing.evaluations[0]?.questions[0]?.reference ?? "";
    const [task, recall] = [noether.prompts.guide[0]?.reference ?? "", hamilton.prompts.recall[0]?.reference ?? ""];
    tab.record(closing, { type: "open", about: question });
    tab.record(closing, { type: "open", about: closing.evaluations[0]?.reference ?? "" });
    tab.record(noether, { type: "open", about: task });
    tab.record(hamilton, { type: "open", about: recall });
    tab.record(hamilton, { type: "open", about: "debrief" });
    await saved(tab);
    assert.deepEqual([question, task, recall].map((reference) => said(place, reference)), [["(seen)"], ["(seen)"], ["(seen)"]]);
    assert.equal(place.service().study.history({ limit: 100 }).filter((change) => change.field === "session" && change.detail === "answer").length, 3);
  });

  it("does not open it in another device, which says nothing new, until one begins again", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const [one, two] = [await place.tab(mine), await place.tab(browser())];
    one.record(hamilton, { type: "open", about: free });
    await saved(one);
    await two.wake();
    assert.deepEqual([of(one).opened, of(two).opened], [[free], []]);
    assert.deepEqual([of(one).seen, of(two).seen], [[free], [free]]);
    two.record(hamilton, { type: "open", about: free });
    await saved(two);
    assert.deepEqual([of(two).opened, said(place, free)], [[free], ["(seen)"]]);
    one.stop();
    assert.deepEqual(of(await place.tab(mine)).opened, [free]);
    two.record(hamilton, { type: "start-again" });
    assert.deepEqual(of(two).opened, []);
    two.record(hamilton, { type: "open", about: free });
    await saved(two);
    assert.deepEqual(said(place, free), ["(seen)", "(seen)"]);
  });

  it("comes back with its own time to the study that did not have it", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    await place.stop();
    place.remember();
    await place.start();
    tab.record(hamilton, write(free, "antes"));
    tab.record(hamilton, { type: "open", about: free });
    await saved(tab);
    const times = journal(place, free).map(({ occurredAt }) => occurredAt);
    await place.stop();
    place.putBack();
    await place.start();
    await tab.wake();
    await tab.bringBack();
    await saved(tab);
    assert.deepEqual([said(place, free).toSorted(), journal(place, free).map(({ occurredAt }) => occurredAt).toSorted((a, b) => a - b)], [["(seen)", "antes"], times]);
  });
});
