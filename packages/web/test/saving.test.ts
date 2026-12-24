import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { before, describe, it, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { loadContentDirectory } from "academic-content";
import type { Keeper } from "../src/saving/keeper.ts";
import { stepsOf } from "../src/study/route.ts";
import { placesOf, type SessionEvent, type SessionState } from "../src/study/session-state.ts";
import type { Program, Step, StudySession } from "../src/study/study-session.ts";
import { contentOf, get, sessionsOf } from "./repository.ts";
import { browser, desk, until, type Desk } from "./study-service.ts";

let programs: Program[];
let hamilton: StudySession;
let closing: StudySession;
let noether: StudySession;
let free: string;
let force: string;
let guide: string;
let tell: string;
before(async () => {
  const built = sessionsOf(await contentOf("content"));
  programs = built.programs;
  hamilton = get(built.sessions, "variational.hamilton-principle");
  noether = get(built.sessions, "variational.noether-theorem");
  closing = get(built.sessions, "variational.unit-closing");
  [free = "", force = ""] = hamilton.prompts.try.map(({ reference }) => reference);
  guide = hamilton.prompts.guide[0]?.reference ?? "";
  tell = hamilton.prompts.close[0]?.reference ?? "";
});
const page = (number: number): string => placesOf(hamilton)[number - 34] ?? "";
const write = (about: string, text: string): SessionEvent => ({ type: "write", about, text });
const doubt = (place: string, text: string): SessionEvent => ({ type: "doubt", place, text });
const goTo = (place: string): SessionEvent => ({ type: "go-to", place });
const all = (tab: Keeper, session: StudySession, ...events: readonly SessionEvent[]): void => events.forEach((event) => tab.record(session, event));
const of = (tab: Keeper, session: Step = hamilton): SessionState => {
  const state = tab.view.studies[session.activity];
  assert.ok(state !== undefined, "nothing is known about it");
  return state;
};
const saved = (tab: Keeper): Promise<void> => until("everything saved", () => tab.view.saving === "saved" && tab.view.waiting.length === 0);

describe("a study that is saved", () => {
  it("is all there after a complete session, with the service started again and in a browser that knows nothing", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const tab = await place.tab(mine);
    all(tab, hamilton, { type: "enter", act: "retomar" }, { type: "recall", about: hamilton.prompts.recall[0]?.reference ?? "", answer: "no" },
      { type: "enter", act: "intentar" }, write(free, "la uniforme"), { type: "confirm", about: free }, { type: "confirm", about: force, onPaper: true },
      { type: "enter", act: "leer" }, goTo(page(35)), goTo(page(36)), goTo(page(37)), doubt(page(37), "¿por qué?"), write(guide, "en (2.18)"), goTo(page(45)), doubt(page(45), "¿y si no?"),
      { type: "enter", act: "reconstruir" }, write(tell, "la acción\nes estacionaria"), { type: "open", about: free }, { type: "judge", judgement: "review" }, { type: "enter", act: "terminar" }, { type: "close" });
    all(tab, closing, write(closing.evaluations[0]?.questions[0]?.reference ?? "", "que es estacionaria"));
    await saved(tab);
    const [before, other] = [of(tab), of(tab, closing)];
    tab.stop();
    await place.stop();
    await place.start();

    const again = await place.tab(mine);
    assert.deepEqual(of(again), before);
    assert.deepEqual(of(again, closing), other);
    assert.equal(again.view.lasts[programs[0]?.id ?? ""], closing.activity);

    // Only the figures and which answers are open belong to the screen.
    const elsewhere = of(await place.tab(browser()));
    assert.deepEqual({ ...elsewhere, figures: null, opened: null }, { ...before, figures: null, opened: null });
  });

  it("knows in any device where one is in a text of ours, where each doubt came up, and what was said aloud", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    const places = placesOf(noether);
    const task = noether.prompts.guide[1]?.reference ?? "";
    all(tab, noether, goTo(places[1] ?? ""), doubt(places[1] ?? "", "¿y la otra hipótesis?"), goTo(task), doubt(task, "¿qué me piden?"), { type: "spoke", about: noether.prompts.close[0]?.reference ?? "" });
    await saved(tab);
    const elsewhere = of(await place.tab(browser()), noether);
    assert.deepEqual([elsewhere.place, elsewhere.doubts.map(({ place: where, text }) => [where, text]), elsewhere.spoken],
      [task, [[places[1], "¿y la otra hipótesis?"], [task, "¿qué me piden?"]], [noether.prompts.close[0]?.reference]]);
  });

  it("says which content was on the screen, and when the application is older than the service", async (t) => {
    const place = await desk(t, programs);
    const contentFingerprint = place.service().study.content.fingerprint() ?? null;
    const tab = await place.tab(browser(), { contentFingerprint });
    tab.record(hamilton, write(free, "con este contenido"));
    await saved(tab);
    assert.equal(place.service().study.history({ reference: free })[0]?.contentFingerprint, contentFingerprint);
    assert.equal(tab.view.isOutdated, false);
    const mine = browser();
    const old = await place.tab(mine, { contentFingerprint: "0".repeat(64) });
    assert.equal(old.view.isOutdated, true);
    // Loading it again did not help: it is not said for ever.
    old.stop();
    old.willReload();
    assert.equal((await place.tab(mine, { contentFingerprint: "0".repeat(64) })).view.isOutdated, false);
  });

  it("brings over what a browser kept before the service had a place for it", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const recalled = hamilton.prompts.recall[0]?.reference ?? "";
    mine.paper.set(`atril/desk/${hamilton.activity}`, JSON.stringify({
      round: 0, act: "reconstruir", place: page(41), basis: page(34), recalled: { [recalled]: "no" }, onPaper: [force], drafts: [], spoken: [tell], figures: {}, opened: [free],
      judgement: "review", chosen: {}, doubtPlaces: {},
    }));
    const id = "001798000000000-7b0c2c3e-9d0b-4c43-9c1c-2f5f3b1f6a10";
    mine.paper.set(`atril/change/${id}`, JSON.stringify({
      format: 1, id, changeId: "7b0c2c3e-9d0b-4c43-9c1c-2f5f3b1f6a10", occurredAt: Date.now(), base: null, undoes: null, wasSent: false, problem: null,
      fact: { field: "writing", reference: free, writing: "7b0c2c3e-9d0b-4c43-9c1c-2f5f3b1f6a11", value: { kind: "prediction", text: "esperaba acá" } },
    }));
    const tab = await place.tab(mine);
    await saved(tab);
    const elsewhere = of(await place.tab(browser()));
    assert.deepEqual([elsewhere.act, elsewhere.place, elsewhere.recalled, elsewhere.spoken, elsewhere.judgement, elsewhere.written[free], elsewhere.confirmed],
      ["reconstruir", page(41), { [recalled]: "no" }, [tell], "review", "esperaba acá", [free, force]]);
    assert.deepEqual(of(tab).opened, [free]);
    // Only once: what is changed later is not brought back.
    tab.record(hamilton, { type: "judge", judgement: "review" });
    await saved(tab);
    tab.stop();
    assert.equal(of(await place.tab(mine)).judgement, null);
  });

  it("records reading and understanding apart: turning pages says only how far one read", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    const parts = () => place.service().study.progressOf(programs[0]?.id ?? "")?.parts.filter(({ value }) => value !== null).map(({ reference, value }) => [reference.split("/").at(-1), value]);
    all(tab, hamilton, goTo(page(35)), goTo(page(36)), goTo(page(37)));
    await saved(tab);
    assert.deepEqual(parts(), [["ch02-s1", { status: "read" }], ["ch02-s2", { status: "in-progress", page: "37" }]]);
    all(tab, hamilton, goTo(page(45)), { type: "close" }, { type: "reopen" }, goTo(page(34)));
    await saved(tab);
    // What was read stays read when one goes back to look at it.
    assert.deepEqual(parts(), [["ch02-s1", { status: "read" }], ["ch02-s2", { status: "partially-read", page: "37" }], ["ch02-s3", { status: "read" }]]);
    assert.ok(place.service().study.progressOf(programs[0]?.id ?? "")?.concepts.every(({ value }) => value === null));
  });

  it("sends a text when one pauses, and not with every letter", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    for (const text of ["l", "la", "la u", "la un"]) tab.record(hamilton, write(free, text));
    await saved(tab);
    tab.record(hamilton, write(free, "la uniforme"));
    await saved(tab);
    assert.deepEqual(place.service().study.history({ reference: free }).map(({ newValue }) => newValue), [
      { kind: "prediction", text: "la uniforme" }, { kind: "prediction", text: "la un" },
    ]);
  });
});

describe("when something goes wrong", () => {
  it("cutting the service in the middle of writing loses nothing, also closing the tab meanwhile", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const tab = await place.tab(mine);
    tab.record(hamilton, write(free, "antes"));
    await saved(tab);
    await place.stop();
    tab.record(hamilton, write(free, "antes y durante"));
    tab.record(hamilton, doubt(page(40), "¿se guarda?"));
    await until("it says that there is no connection", () => tab.view.saving === "offline");
    tab.stop();
    const reopened = place.tab(mine);
    await until("waiting", () => mine.size() > 0);
    await place.start();
    const next = await reopened;
    await until("open", () => next.view.phase === "ready");
    await saved(next);
    assert.deepEqual([of(next).written[free], of(next).doubts.map(({ text }) => text), mine.size()], ["antes y durante", ["¿se guarda?"], 0]);
    assert.equal(place.service().study.writings(`activity:${hamilton.activity}`).length, 2);
  });

  it("a change whose answer was lost is sent again and is stored once", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    let lost = 0;
    place.wire.through = async (request, method) => {
      const answer = await request();
      if (method === "POST" && lost++ < 3) throw new TypeError("fetch failed");
      return answer;
    };
    tab.record(hamilton, write(free, "una vez"));
    await saved(tab);
    assert.ok(lost > 3);
    assert.equal(place.service().study.history({ reference: free }).length, 1);
    assert.deepEqual(of(tab).others, []);
  });

  it("waits while the service is busy", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    let busy = 3;
    place.wire.through = (request, method) => (method === "POST" && busy-- > 0
      ? Promise.resolve(Response.json({ error: { code: "locked", message: "The data is busy." } }, { status: 503 })) : request());
    tab.record(hamilton, write(free, "paciencia"));
    await saved(tab);
    assert.equal(place.service().study.writings(`activity:${hamilton.activity}`)[0]?.value.text, "paciencia");
  });

  it("a change that will never be accepted stays, is told, and does not stop the others", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const tab = await place.tab(mine);
    const long = "a".repeat(20_001);
    tab.record(hamilton, write(free, long));
    tab.record(hamilton, write(force, "corto"));
    await until("told", () => tab.view.saving === "attention");
    await until("the other one arrived", () => place.service().study.history({ reference: force }).length === 1);
    await until("only that one waits", () => tab.view.waiting.length === 1);
    assert.deepEqual(tab.view.waiting.map(({ about, text, problem }) => [about, text, problem]), [[free, long, "invalid-request"]]);
    assert.equal(of(tab).written[free], long);
    tab.stop();
    const again = await place.tab(mine);
    assert.equal(of(again).written[free], long);
    // Correcting it is enough.
    again.record(hamilton, write(free, "a"));
    await saved(again);
    assert.equal(place.service().study.history({ reference: free }).length, 1);
  });

  it("one that is thrown away is only the one that the person chose", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(hamilton, write(free, "a".repeat(20_001)));
    await until("told", () => tab.view.saving === "attention");
    tab.discard(tab.view.waiting[0]?.id ?? "");
    await saved(tab);
    assert.equal(of(tab).written[free], undefined);
  });

  it("a clock that was wrong: with the right one, the change is sent again with its new time", async (t) => {
    const place = await desk(t, programs);
    let wrong = 5 * 365 * 24 * 60 * 60 * 1000;
    const tab = await place.tab(browser(), { now: () => Date.now() + wrong });
    tab.record(hamilton, write(free, "del futuro"));
    await until("told", () => tab.view.waiting.length > 0 && tab.view.waiting.every(({ problem }) => problem === "implausible-time"));
    wrong = 0;
    tab.retry();
    await saved(tab);
    assert.equal(place.service().study.history({ reference: free }).length, 1);
    tab.record(hamilton, write(force, "ya con la hora buena"));
    await saved(tab);
    assert.equal(place.service().study.history({ reference: force }).length, 1);
  });

  it("trying again while a refused change travels counts for that one too", async (t) => {
    const place = await desk(t, programs);
    let [wrong, isHeld, release] = [5 * 365 * 24 * 60 * 60 * 1000, false, (): void => {}];
    const held = new Promise<void>((resolve) => { release = resolve; });
    const tab = await place.tab(browser(), { now: () => Date.now() + wrong });
    tab.record(hamilton, write(free, "del futuro"));
    await until("told", () => tab.view.waiting.length > 0 && tab.view.waiting.every(({ problem }) => problem === "implausible-time"));
    place.wire.through = async (request, method) => {
      if (method === "POST" && !isHeld) {
        isHeld = true;
        await held;
      }
      return request();
    };
    await until("travelling", () => isHeld);
    wrong = 0;
    tab.retry();
    release();
    await saved(tab);
    assert.equal(place.service().study.history({ reference: free }).length, 1);
  });

  /** A service that cannot write, and how many changes it was sent. */
  const readOnly = (place: Desk): { isOn: boolean; posts: number } => {
    const state = { isOn: true, posts: 0 };
    place.wire.through = (request, method) => {
      if (method !== "POST") return request();
      state.posts++;
      return state.isOn ? Promise.resolve(Response.json({ error: { code: "read-only", message: "It cannot be written." } }, { status: 503 })) : request();
    };
    return state;
  };

  it("what waits with the time of a wrong clock does not give its time to what is done later with the right one", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const wrong = await place.tab(mine, { now: () => Date.now() + 10 * 365 * 24 * 60 * 60 * 1000 });
    wrong.record(hamilton, write(free, "con el reloj mal"));
    await until("refused", () => wrong.view.waiting.length > 0 && wrong.view.waiting.every(({ problem }) => problem === "implausible-time"));
    wrong.stop();
    const right = await place.tab(mine);
    right.record(hamilton, { type: "judge", judgement: "review" });
    await until("the judgement is saved", () => place.service().study.history({ reference: `activity:${hamilton.activity}` }).some((change) => change.field === "session" && change.detail === "outcome"));
  });

  it("trying again goes at once, without waiting for the pause", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser(), { pauses: { between: [15, 30_000] } });
    const service = readOnly(place);
    tab.record(hamilton, write(free, "ahora sí"));
    await until("told", () => tab.view.waiting.some(({ problem }) => problem === "read-only"));
    service.isOn = false;
    tab.retry();
    await saved(tab);
    assert.equal(place.service().study.history({ reference: free }).length, 1);
  });

  it("what is written while a refused change is tried again is not lost when that one is accepted", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    // With the step already begun, the text is the first thing that is sent.
    tab.record(hamilton, { type: "judge", judgement: "review" });
    await saved(tab);
    let posts = 0;
    place.wire.through = async (request, method) => {
      if (method !== "POST") return request();
      posts++;
      if (posts === 1) return Response.json({ error: { code: "read-only", message: "It cannot be written." } }, { status: 503 });
      const answer = await request();
      if (posts === 2) tab.record(hamilton, write(free, "uno y dos"));
      return answer;
    };
    tab.record(hamilton, write(free, "uno"));
    await until("tried again", () => posts >= 2);
    await saved(tab);
    assert.deepEqual([of(tab).written[free], of(tab).others], ["uno y dos", []]);
    assert.equal(place.service().study.writings(`activity:${hamilton.activity}`)[0]?.value.text, "uno y dos");
  });

  it("what is written after a refused change was tried again and its answer was lost goes on in the same text", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    // With the step already begun, the text is the first thing that is sent.
    tab.record(hamilton, { type: "judge", judgement: "review" });
    await saved(tab);
    let [posts, failed, isCut] = [0, 0, true];
    place.wire.through = async (request, method) => {
      if (method === "POST") posts++;
      if (!isCut || posts === 0) return request();
      if (method === "POST" && posts === 1) return Response.json({ error: { code: "read-only", message: "It cannot be written." } }, { status: 503 });
      // The second time it is stored, but nobody hears it. Then there is no connection.
      if (method === "POST" && posts === 2) await request();
      else failed++;
      throw new TypeError("fetch failed");
    };
    tab.record(hamilton, write(free, "uno"));
    await until("tried again, and without connection", () => posts === 2 && failed > 0);
    tab.record(hamilton, write(free, "uno y dos"));
    isCut = false;
    await saved(tab);
    assert.deepEqual([of(tab).written[free], of(tab).others], ["uno y dos", []]);
    assert.deepEqual(place.service().study.writings(free).map(({ value }) => value.text), ["uno y dos"]);
  });

  it("what is written while a refused change is tried again goes on in the same text, also when the answer is lost", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    // With the step already begun, the text is the first thing that is sent.
    tab.record(hamilton, { type: "judge", judgement: "review" });
    await saved(tab);
    let posts = 0;
    place.wire.through = async (request, method) => {
      if (method !== "POST" || ++posts > 2) return request();
      if (posts === 1) return Response.json({ error: { code: "read-only", message: "It cannot be written." } }, { status: 503 });
      await request();
      tab.record(hamilton, write(free, "uno y dos"));
      throw new TypeError("fetch failed");
    };
    tab.record(hamilton, write(free, "uno"));
    await until("tried again", () => posts >= 2);
    await saved(tab);
    assert.deepEqual([of(tab).written[free], of(tab).others], ["uno y dos", []]);
    assert.deepEqual(place.service().study.writings(free).map(({ value }) => value.text), ["uno y dos"]);
  });

  it("a refusal that speaks of the service is not asked again for each change", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser(), { pauses: { between: [15, 400] } });
    const service = readOnly(place);
    all(tab, hamilton, write(free, "uno"), write(force, "dos"), write(guide, "tres"), { type: "judge", judgement: "review" });
    await until("told", () => tab.view.saving === "attention");
    await new Promise((resolve) => setTimeout(resolve, 150));
    assert.deepEqual([service.posts, tab.view.waiting.filter(({ problem }) => problem !== null).length], [1, 1]);
    service.isOn = false;
    await saved(tab);
  });

  it("a change that waits behind a refused one about the same thing does not make it try without pause", async (t) => {
    const place = await desk(t, programs);
    let turns = 0;
    const tab = await place.tab(browser(), { pauses: { between: [15, 400] }, onTurn: () => { turns++; } });
    let isFirst = true;
    place.wire.through = (request, method) => {
      if (method !== "POST" || !isFirst) return request();
      isFirst = false;
      return Promise.resolve(Response.json({ error: { code: "implausible-time", message: "It has an impossible time." } }, { status: 422 }));
    };
    tab.record(hamilton, { type: "judge", judgement: "review" });
    await until("told", () => tab.view.waiting.some(({ problem }) => problem === "implausible-time"));
    tab.record(hamilton, { type: "close" });
    turns = 0;
    await new Promise((resolve) => setTimeout(resolve, 150));
    assert.ok(turns <= 5, `${turns} turns`);
    await saved(tab);
    assert.equal(of(tab).closed, "halfway");
  });

  it("nothing goes on after stopping while it opened", async (t) => {
    const place = await desk(t, programs);
    const every = t.mock.method(globalThis, "setInterval");
    const tab = await place.tab(browser(), {
      before: (keeper) => { place.wire.through = (request) => { keeper.stop(); return request(); }; }, pauses: { checking: 987_654 },
    });
    assert.deepEqual([tab.view.phase, every.mock.calls.filter(({ arguments: [, pause] }) => pause === 987_654).length], ["opening", 0]);
  });

  it("a service that fails again and again is told, also if one comes back to the page meanwhile, and nothing is lost", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    let fails = true;
    place.wire.through = (request, method) => (fails && method === "POST" ? Promise.resolve(Response.json({ error: { code: "internal", message: "Something failed." } }, { status: 500 })) : request());
    tab.record(hamilton, write(free, "insistir"));
    for (let i = 0; i < 6; i++) await tab.wake();
    assert.deepEqual([tab.view.saving, tab.view.isBroken], ["attention", true]);
    fails = false;
    await saved(tab);
    assert.equal(place.service().study.history({ reference: free }).length, 1);
  });

  it("a mark that is refused for good does not stop the next ones about the same step", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    let isFirst = true;
    place.wire.through = (request, method) => {
      if (method !== "POST" || !isFirst) return request();
      isFirst = false;
      return Promise.resolve(Response.json({ error: { code: "invalid-request", message: "No." } }, { status: 400 }));
    };
    tab.record(hamilton, { type: "open", about: free });
    await until("refused", () => tab.view.saving === "attention");
    tab.record(hamilton, { type: "close" });
    await until("closed", () => place.service().study.progressOf(programs[0]?.id ?? "")?.activities.some(({ value }) => value?.status === "partially-completed") ?? false);
  });

  it("a browser without room goes on sending, and only without connection it is something to tell", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    mine.vault = null;
    let isCut = false;
    const tab = await place.tab(mine, { isCut: () => isCut });
    mine.isFull = true;
    tab.record(hamilton, write(free, "sin lugar"));
    assert.deepEqual([tab.view.saving, tab.view.isShelfFull], ["saving", true]);
    await saved(tab);
    assert.equal(place.service().study.history({ reference: free }).length, 1);
    isCut = true;
    tab.record(hamilton, write(free, "sin lugar ni conexión"));
    await until("told", () => tab.view.saving === "attention" && tab.view.isShelfFull);
    isCut = false;
    await saved(tab);
  });

  it("a browser that lets nothing be kept opens all the same, and saves", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    [mine.isForbidden, mine.vault] = [true, null];
    const tab = await place.tab(mine);
    all(tab, hamilton, write(free, "prohibido guardar"), { type: "judge", judgement: "review" });
    await saved(tab);
    assert.deepEqual([place.service().study.history({ reference: free }).length, of(tab).judgement], [1, "review"]);
  });

  it("a name of this device that was damaged is changed, also for what it had made refuse", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    mine.paper.set("atril/device", "no soy un nombre");
    const tab = await place.tab(mine);
    tab.record(hamilton, write(free, "con otro nombre"));
    await saved(tab);
    assert.equal(place.service().study.history({ reference: free }).length, 1);
  });

  it("without any service the application works and saves nothing, and says it", async (t) => {
    const place = await desk(t, programs);
    place.wire.through = () => Promise.resolve(new Response("<!doctype html>", { status: 200, headers: { "content-type": "text/html" } }));
    const mine = browser();
    const tab = await place.tab(mine);
    tab.record(hamilton, write(free, "a la nada"));
    assert.deepEqual([tab.view.phase, tab.view.saving, of(tab).written[free], mine.size()], ["ready", "none", "a la nada", 0]);
  });
});

describe("two places at once", () => {
  it("two tabs of a browser show the same without asking for anything", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const [one, two] = [await place.tab(mine), await place.tab(mine)];
    one.record(hamilton, write(guide, "desde una"));
    two.sync();
    assert.equal(of(two).written[guide], "desde una");
    two.record(hamilton, write(guide, "desde la otra"));
    await saved(two);
    one.sync();
    await until("the first one knows", () => one.view.studies[hamilton.activity]?.written[guide] === "desde la otra");
    assert.deepEqual([of(one).others, of(two).others], [[], []]);
  });

  it("the same text edited in two devices: both stay, and each device shows both", async (t) => {
    const place = await desk(t, programs);
    const computer = await place.tab(browser());
    computer.record(hamilton, write(guide, "al principio"));
    await saved(computer);
    const phone = await place.tab(browser());
    phone.record(hamilton, write(guide, "en el teléfono"));
    await saved(phone);
    computer.record(hamilton, write(guide, "en la computadora"));
    await until("told", () => of(computer).others.length === 1);
    await saved(computer);
    assert.deepEqual([of(computer).written[guide], of(computer).others.map(({ text }) => text)], ["en la computadora", ["en el teléfono"]]);
    assert.equal(computer.view.notice, "kept-both");
    // Each device goes on with its own, so nothing changes under the hands of the person.
    await phone.wake();
    assert.deepEqual([of(phone).written[guide], of(phone).others.map(({ text }) => text)], ["en el teléfono", ["en la computadora"]]);
    all(phone, hamilton, write(guide, "en el teléfono, más"));
    await saved(phone);
    await computer.wake();
    assert.deepEqual([of(computer).written[guide], of(computer).others.map(({ text }) => text)], ["en la computadora", ["en el teléfono, más"]]);
    // It is the person who takes one away, and then both show the same.
    computer.record(hamilton, { type: "leave-out", id: of(computer).others[0]?.id ?? "" });
    await saved(computer);
    await phone.wake();
    assert.deepEqual([of(phone).written[guide], of(phone).others], ["en la computadora", []]);
  });

  const cuts = {
    "before sending": () => Promise.reject(new TypeError("fetch failed")),
    "before the answer": async (request: () => Promise<Response>) => { await request(); throw new TypeError("fetch failed"); },
    "before reading it": async (request: () => Promise<Response>) => { await request(); return new Response('{"applied":tr', { headers: { "content-type": "application/json" } }); },
  } as const;
  for (const [instant, cut] of Object.entries(cuts)) {
    for (const isClosed of [false, true]) {
      it(`an old text never goes over a new one when the cut is ${instant}${isClosed ? " and the page closes" : ""}`, async (t) => {
        const place = await desk(t, programs);
        const [mine, other] = [browser(), browser()];
        const wire: Desk["wire"] = { through: (request) => request() };
        const old = await place.tab(mine, { wire });
        old.record(hamilton, write(guide, "al principio"));
        await saved(old);
        const later = await place.tab(other);
        let isCut = true;
        wire.through = (request, method) => (!isCut ? request() : method === "POST" ? cut(request) : Promise.reject(new TypeError("fetch failed")));
        old.record(hamilton, write(guide, "viejo, sin conexión"));
        await until("cut", () => old.view.saving === "offline");
        later.record(hamilton, write(guide, "nuevo"));
        await saved(later);
        later.record(hamilton, write(guide, "nuevo, y sigue"));
        await saved(later);
        let here = old;
        if (isClosed) old.stop();
        isCut = false;
        if (isClosed) here = await place.tab(mine);
        await saved(here);
        for (const tab of [here, later]) {
          await tab.wake();
          assert.deepEqual([of(tab).written[guide], ...of(tab).others.map(({ text }) => text)].sort(), ["nuevo, y sigue", "viejo, sin conexión"]);
        }
        const elsewhere = of(await place.tab(browser()));
        assert.deepEqual([elsewhere.written[guide], ...elsewhere.others.map(({ text }) => text)].sort(), ["nuevo, y sigue", "viejo, sin conexión"]);
        // And each one goes on with its own.
        here.record(hamilton, write(guide, "viejo, y ahora sigue"));
        await saved(here);
        await later.wake();
        assert.deepEqual(of(later).others.map(({ text }) => text), ["viejo, y ahora sigue"]);
      });
    }
  }

  it("what was written on after a conflict goes on in the same text", async (t) => {
    const place = await desk(t, programs);
    const [computer, phone] = [await place.tab(browser()), await place.tab(browser())];
    computer.record(hamilton, write(guide, "uno"));
    await saved(computer);
    await phone.wake();
    phone.record(hamilton, write(guide, "dos"));
    await saved(phone);
    place.wire.through = async (request, method) => {
      const answer = await request();
      if (method === "POST") { place.wire.through = (next) => next(); computer.record(hamilton, write(guide, "tres y más")); }
      return answer;
    };
    computer.record(hamilton, write(guide, "tres"));
    await until("both", () => of(computer).others.length === 1);
    await saved(computer);
    await computer.wake();
    assert.deepEqual([of(computer).written[guide], of(computer).others.map(({ text }) => text)], ["tres y más", ["dos"]]);
  });

  it("an old tab learns what changed before one writes in it", async (t) => {
    const place = await desk(t, programs);
    const old = await place.tab(browser());
    old.record(hamilton, write(guide, "viejo"));
    await saved(old);
    const now = await place.tab(browser());
    all(now, hamilton, write(guide, "nuevo"), goTo(page(40)));
    await saved(now);
    await old.wake();
    assert.deepEqual([of(old).written[guide], of(old).place], ["nuevo", page(40)]);
  });

  it("a page turned long ago without connection does not take back the one of today", async (t) => {
    const place = await desk(t, programs);
    let cut = false;
    const [phone, computer] = [await place.tab(browser(), { isCut: () => cut }), await place.tab(browser())];
    cut = true;
    phone.record(hamilton, goTo(page(38)));
    await until("offline", () => phone.view.saving === "offline");
    computer.record(hamilton, goTo(page(41)));
    await saved(computer);
    cut = false;
    await saved(phone);
    await until("it follows the later one", () => of(phone).place === page(41));
    assert.equal(phone.view.notice, "went-on-elsewhere");
    await computer.wake();
    assert.equal(of(computer).place, page(41));
  });

  it("the failures of a time without connection say nothing once a later page of another device leaves nothing to send", async (t) => {
    const place = await desk(t, programs);
    let cut = false;
    const [phone, computer] = [await place.tab(browser(), { isCut: () => cut }), await place.tab(browser())];
    // The step is already begun, so what waits is only how far one read, and the computer goes further in the same section.
    phone.record(hamilton, goTo(page(36)));
    await saved(phone);
    await computer.wake();
    cut = true;
    phone.record(hamilton, goTo(page(37)));
    await until("offline", () => phone.view.saving === "offline");
    for (let i = 0; i < 6; i++) await phone.wake();
    computer.record(hamilton, goTo(page(38)));
    await saved(computer);
    cut = false;
    await phone.wake();
    await until("nothing waits", () => phone.view.waiting.length === 0);
    assert.deepEqual([phone.view.saving, phone.view.isBroken, phone.view.waiting], ["saved", false, []]);
  });

  it("a page turned while it is asked which one is later is not lost", async (t) => {
    const place = await desk(t, programs);
    let [cut, isHeld, release] = [false, false, (): void => {}];
    const held = new Promise<void>((resolve) => { release = resolve; });
    const wire: Desk["wire"] = {
      through: async (request, _method, path) => {
        if (path.includes("/history?reference=") && !isHeld) {
          isHeld = true;
          await held;
        }
        return request();
      },
    };
    const [phone, computer] = [await place.tab(browser(), { isCut: () => cut, wire }), await place.tab(browser())];
    cut = true;
    phone.record(hamilton, goTo(page(38)));
    await until("offline", () => phone.view.saving === "offline");
    // The first one may be stored, so this one waits behind it and was never sent.
    phone.record(hamilton, goTo(page(39)));
    computer.record(hamilton, goTo(page(41)));
    await saved(computer);
    cut = false;
    await until("asking", () => isHeld);
    phone.record(hamilton, goTo(page(40)));
    release();
    await saved(phone);
    assert.equal(of(phone).place, page(40));
    assert.equal(of(await place.tab(browser())).place, page(40));
  });

  it("how it went long ago does not go over how it went later, however much was done since", async (t) => {
    const place = await desk(t, programs);
    let cut = false;
    const [phone, computer] = [await place.tab(browser(), { isCut: () => cut }), await place.tab(browser())];
    cut = true;
    phone.record(hamilton, { type: "judge", judgement: "understood" });
    await until("offline", () => phone.view.saving === "offline");
    computer.record(hamilton, { type: "judge", judgement: "review" });
    await saved(computer);
    const [deviceId, start] = [crypto.randomUUID(), Date.now()];
    for (let i = 0; i < 510; i++) {
      const value = { where: "part:goldstein-classical-mechanics/third/ch02-s1", page: String(34 + (i % 2)) };
      assert.ok(place.service().study.record({ changeId: crypto.randomUUID(), deviceId, occurredAt: start + i, field: "session", reference: `activity:${hamilton.activity}`, detail: "place", value }).ok);
    }
    cut = false;
    await saved(phone);
    assert.equal(of(phone).judgement, "review");
    await computer.wake();
    assert.equal(of(computer).judgement, "review");
  });

  it("how it went does not go over how it went later when asking which one is later fails", async (t) => {
    const place = await desk(t, programs);
    let [isRefused, failures] = [false, 0];
    const wire: Desk["wire"] = {
      through: (request, method, path) => {
        if (method === "POST" && isRefused) return Promise.resolve(Response.json({ error: { code: "read-only", message: "It cannot be written." } }, { status: 503 }));
        if (!path.includes("/history?reference=") || failures > 0) return request();
        failures++;
        return Promise.reject(new TypeError("fetch failed"));
      },
    };
    const [one, two] = [await place.tab(browser(), { wire }), await place.tab(browser())];
    one.record(hamilton, goTo(page(36)));
    await saved(one);
    await two.wake();
    isRefused = true;
    one.record(hamilton, { type: "judge", judgement: "review" });
    await until("refused", () => one.view.waiting.some(({ problem }) => problem === "read-only"));
    all(two, hamilton, { type: "judge", judgement: "understood" }, write(guide, "del otro"));
    await saved(two);
    await one.wake();
    assert.equal(failures, 1);
    isRefused = false;
    await one.wake();
    await saved(one);
    await two.wake();
    assert.deepEqual([one, two].map((tab) => [of(tab).judgement, of(tab).written[guide]]), [["understood", "del otro"], ["understood", "del otro"]]);
  });

  it("says it when a mark made without connection does not stay, because the clock was behind", async (t) => {
    const place = await desk(t, programs);
    let cut = false;
    const phone = await place.tab(browser(), { isCut: () => cut, now: () => Date.now() - 20 * 60 * 60 * 1000 });
    const computer = await place.tab(browser());
    cut = true;
    computer.record(hamilton, { type: "judge", judgement: "review" });
    await saved(computer);
    phone.record(hamilton, { type: "judge", judgement: "understood" });
    await until("offline", () => phone.view.saving === "offline");
    cut = false;
    await saved(phone);
    assert.deepEqual([of(phone).judgement, phone.view.notice], ["review", "mark-elsewhere"]);
  });

  it("says that a mark did not stay also when a page that was turned after it does not stay either", async (t) => {
    const place = await desk(t, programs);
    let cut = false;
    const [phone, computer] = [await place.tab(browser(), { isCut: () => cut }), await place.tab(browser())];
    cut = true;
    all(phone, hamilton, { type: "judge", judgement: "understood" }, goTo(page(38)));
    await until("offline", () => phone.view.saving === "offline");
    all(computer, hamilton, { type: "judge", judgement: "review" }, goTo(page(41)));
    await saved(computer);
    cut = false;
    await saved(phone);
    assert.deepEqual([of(phone).judgement, of(phone).place, phone.view.notice], ["review", page(41), "mark-elsewhere"]);
  });

  it("a text deleted here while it was edited there comes back", async (t) => {
    const place = await desk(t, programs);
    const [one, two] = [await place.tab(browser()), await place.tab(browser())];
    one.record(hamilton, write(guide, "algo"));
    await saved(one);
    await two.wake();
    two.record(hamilton, write(guide, "algo más"));
    await saved(two);
    one.record(hamilton, write(guide, ""));
    await saved(one);
    await until("back", () => one.view.studies[hamilton.activity]?.written[guide] === "algo más");
  });
});

describe("beginning a step again", () => {
  it("leaves it empty in every device, also when the clock of the one that wrote before was ahead", async (t) => {
    const place = await desk(t, programs);
    const phone = await place.tab(browser(), { now: () => Date.now() + 60 * 60 * 1000 });
    all(phone, hamilton, write(guide, "del teléfono"), { type: "judge", judgement: "review" });
    await saved(phone);
    const computer = await place.tab(browser());
    computer.record(hamilton, { type: "start-again" });
    await saved(computer);
    for (const tab of [computer, await place.tab(browser())]) {
      const { written, judgement, begun, earlier } = of(tab);
      assert.deepEqual([written, judgement, begun, earlier.map(({ text }) => text)], [{}, null, false, ["del teléfono"]]);
    }
  });

  it("leaves everything recorded, and shows what was written before as such in any device", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const tab = await place.tab(mine);
    all(tab, hamilton, write(free, "la primera vez"), { type: "confirm", about: free }, goTo(page(40)), doubt(page(40), "¿por qué?"), { type: "judge", judgement: "review" }, { type: "close" });
    await saved(tab);
    tab.record(hamilton, { type: "start-again" });
    assert.deepEqual([of(tab).written, of(tab).doubts, of(tab).begun, of(tab).place, of(tab).earlier.length], [{}, [], false, page(34), 2]);
    tab.record(hamilton, write(free, "la segunda"));
    await saved(tab);
    tab.stop();
    for (const kept of [mine, browser()]) {
      const state = of(await place.tab(kept));
      assert.deepEqual([state.written[free], state.judgement, state.earlier.map(({ about, text }) => [about, text])],
        ["la segunda", null, [[free, "la primera vez"], [page(40), "¿por qué?"]]]);
    }
    assert.equal(place.service().study.writings(`activity:${hamilton.activity}`).length, 3);
  });
});

describe("what waits in the browser", () => {
  it("survives a crash of the browser without connection, with everything around it", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const tab = await place.tab(mine);
    mine.flush();
    tab.stop();
    let isCut = false;
    const before = await place.tab(mine, { isCut: () => isCut });
    isCut = true;
    all(before, hamilton, write(free, "antes de que se cayera"), { type: "judge", judgement: "review" });
    const state = of(before);
    await new Promise((resolve) => setTimeout(resolve, 100));
    before.stop();
    mine.crash();
    const after = await place.tab(mine);
    assert.deepEqual(of(after), state);
    await saved(after);
    assert.equal(place.service().study.history({ reference: free }).length, 1);
  });

  it("comes back also when the browser takes long to say what it has, and is never called saved meanwhile", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    let isCut = false;
    const tab = await place.tab(mine, { isCut: () => isCut });
    mine.flush();
    isCut = true;
    tab.record(hamilton, write(free, "tarda en volver"));
    await new Promise((resolve) => setTimeout(resolve, 100));
    tab.stop();
    mine.crash();
    mine.readingMs = 1500;
    const after = await place.tab(mine);
    assert.deepEqual([after.view.phase, after.view.saving, after.view.studies[hamilton.activity]?.written[free]], ["ready", "saving", undefined]);
    // If it goes on, there is something that the person can do.
    await until("told", () => after.view.saving === "attention" && after.view.isShelfSilent);
    // One goes on meanwhile.
    after.record(hamilton, write(force, "mientras tanto"));
    await until("back", () => after.view.studies[hamilton.activity]?.written[free] === "tarda en volver");
    await saved(after);
    assert.deepEqual([of(after).written[force], place.service().study.history({ reference: free }).length], ["mientras tanto", 1]);
  });

  it("does not come back from a crash if it was already saved: an old text never goes over a new one", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    let isCut = false;
    const tab = await place.tab(mine, { isCut: () => isCut });
    isCut = true;
    tab.record(hamilton, write(guide, "viejo"));
    mine.flush();
    isCut = false;
    tab.record(hamilton, write(guide, "nuevo"));
    await saved(tab);
    await new Promise((resolve) => setTimeout(resolve, 100));
    tab.stop();
    mine.crash();
    const again = await place.tab(mine);
    await saved(again);
    assert.deepEqual([of(again).written[guide], of(again).others], ["nuevo", []]);
    assert.deepEqual(place.service().study.writings(`activity:${hamilton.activity}`).map(({ value }) => value.text), ["nuevo"]);
  });

  it("holds when the tab is closed right after a letter", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    mine.isVaultSlow = true;
    const tab = await place.tab(mine);
    tab.record(hamilton, write(free, "la última letr"));
    tab.stop();
    const again = await place.tab(mine);
    assert.equal(of(again).written[free], "la última letr");
  });

  it("is brought over from how it was kept before", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const id = "001798000000000-7b0c2c3e-9d0b-4c43-9c1c-2f5f3b1f6a10";
    mine.paper.set(`atril/change/${id}`, JSON.stringify({
      id, changeId: "7b0c2c3e-9d0b-4c43-9c1c-2f5f3b1f6a10", occurredAt: Date.now(), base: null, undoes: null, wasSent: false, problem: null,
      fact: { field: "activity", reference: `activity:${hamilton.activity}`, value: { status: "in-progress" } },
    }));
    const tab = await place.tab(mine);
    await saved(tab);
    assert.equal(place.service().study.history({}).length, 1);
  });

  it("goes on waiting when somebody deletes the data of the browser, and is never called saved", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    let isCut = false;
    const tab = await place.tab(mine, { isCut: () => isCut });
    isCut = true;
    tab.record(hamilton, write(free, "no me pierdas"));
    await until("offline", () => tab.view.saving === "offline");
    mine.clear();
    tab.sync();
    await tab.wake();
    assert.deepEqual([tab.view.saving, of(tab).written[free], mine.size()], ["offline", "no me pierdas", 2]);
    isCut = false;
    await saved(tab);
    assert.equal(place.service().study.history({ reference: free }).length, 1);
  });

  it("is shown as it is when it cannot be read, until the person throws it away", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    mine.paper.set("atril/change/001-roto", '{"fact":{"text":"media frase');
    mine.paper.set("atril/change/002-otra", JSON.stringify({ format: 9, id: "002-otra", text: "de otra versión" }));
    const tab = await place.tab(mine);
    assert.equal(tab.view.saving, "attention");
    assert.deepEqual(tab.view.waiting.map(({ problem }) => problem), ["unreadable", "unreadable"]);
    assert.match(tab.view.waiting[0]?.text ?? "", /media frase/);
    assert.match(tab.view.waiting[1]?.text ?? "", /de otra versión/);
    tab.record(hamilton, write(free, "lo demás sigue"));
    await until("sent", () => place.service().study.history({ reference: free }).length === 1);
    for (const { id } of tab.view.waiting) tab.discard(id);
    await saved(tab);
    tab.stop();
    assert.equal((await place.tab(mine)).view.saving, "saved");
  });
});

describe("a text deleted by mistake", () => {
  const gone = (tab: Keeper): string[] => of(tab).erased.map(({ text }) => text);

  it("comes back as it was, also in the service, and until then it is offered", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    all(tab, hamilton, write(guide, "un párrafo entero"), doubt(page(37), "una duda"));
    await saved(tab);
    all(tab, hamilton, write(guide, ""), doubt(page(37), ""));
    assert.deepEqual([gone(tab), of(tab).written[guide], of(tab).doubts], [["un párrafo entero", "una duda"], undefined, []]);
    await saved(tab);
    // Reading on does not take it away.
    tab.record(hamilton, goTo(page(38)));
    await saved(tab);
    for (const { id } of of(tab).erased) tab.record(hamilton, { type: "restore", id });
    assert.deepEqual([gone(tab), of(tab).written[guide], of(tab).doubts.map(({ place: at, text }) => [at, text])], [[], "un párrafo entero", [[page(37), "una duda"]]]);
    await saved(tab);
    const elsewhere = of(await place.tab(browser()));
    assert.deepEqual([elsewhere.written[guide], elsewhere.doubts.map(({ text }) => text), elsewhere.others], ["un párrafo entero", ["una duda"], []]);
  });

  it("comes back whole when it was deleted letter by letter, and without connection", async (t) => {
    const place = await desk(t, programs);
    let isCut = false;
    const tab = await place.tab(browser(), { isCut: () => isCut });
    tab.record(hamilton, write(guide, "abc"));
    await saved(tab);
    isCut = true;
    all(tab, hamilton, write(guide, "abcd"), write(guide, "abc"), write(guide, "ab"), write(guide, "a"), write(guide, ""));
    assert.deepEqual(gone(tab), ["abcd"]);
    tab.record(hamilton, { type: "restore", id: of(tab).erased[0]?.id ?? "" });
    isCut = false;
    await tab.wake();
    await saved(tab);
    assert.equal(of(await place.tab(browser())).written[guide], "abcd");
  });

  it("comes back as it was in an attempt too: without confirming it", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    all(tab, hamilton, write(free, "me parece que"), write(free, ""));
    tab.record(hamilton, { type: "restore", id: of(tab).erased[0]?.id ?? "" });
    await saved(tab);
    assert.deepEqual([of(tab).written[free], of(tab).confirmed], ["me parece que", []]);
  });

  it("does not go over what was written since, and the other version that was taken away comes back too", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    all(tab, hamilton, write(guide, "primero"), write(guide, ""), write(guide, "segundo"));
    tab.record(hamilton, { type: "restore", id: of(tab).erased[0]?.id ?? "" });
    const both = (): string[] => [of(tab).written[guide] ?? "", ...of(tab).others.map(({ text }) => text)];
    assert.deepEqual(both(), ["segundo", "primero"]);
    await saved(tab);
    tab.record(hamilton, { type: "leave-out", id: of(tab).others[0]?.id ?? "" });
    assert.deepEqual([both(), gone(tab)], [["segundo"], ["primero"]]);
    await saved(tab);
    tab.record(hamilton, { type: "restore", id: of(tab).erased[0]?.id ?? "" });
    await saved(tab);
    assert.deepEqual([both(), gone(tab)], [["segundo", "primero"], []]);
    // Beginning again leaves everything in what was written before, and nothing to undo.
    all(tab, hamilton, write(guide, ""), { type: "start-again" });
    assert.deepEqual(gone(tab), []);
  });
});

describe("a study that is not the one there was", () => {
  it("offers what was on the screen when an older one takes its place, and saves it again if one wants", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(hamilton, write(guide, "del estudio viejo"));
    await saved(tab);
    await place.stop();
    place.remember();
    await place.start();
    all(tab, hamilton, write(guide, "del estudio nuevo"), doubt(page(37), "una duda"));
    all(tab, closing, write(closing.evaluations[0]?.questions[0]?.reference ?? "", "otro paso"));
    await saved(tab);
    await place.stop();
    place.putBack();
    await place.start();
    await tab.wake();
    assert.equal(of(tab).written[guide], "del estudio viejo");
    assert.deepEqual(tab.view.left.map(({ text }) => text).sort(), ["del estudio nuevo", "otro paso", "una duda"]);
    await tab.bringBack();
    await saved(tab);
    // The study has something else there, so nothing goes over it: both are seen.
    assert.deepEqual([tab.view.left, of(tab).written[guide], of(tab).others.map(({ text }) => text), of(tab).doubts.map(({ text }) => text)],
      [[], "del estudio viejo", ["del estudio nuevo"], ["una duda"]]);
    const elsewhere = await place.tab(browser());
    assert.equal(Object.values(of(elsewhere, closing).written)[0], "otro paso");
  });

  /** Where the text that is written after the older study took its place comes from. */
  const sources = ["the same page", "the same browser, after closing it", "another device"] as const;
  for (const source of sources) {
    it(`never puts what was on the screen over what was written later in ${source}`, async (t) => {
      const place = await desk(t, programs);
      const mine = browser();
      let tab = await place.tab(mine);
      tab.record(hamilton, write(guide, "Uno."));
      await saved(tab);
      await place.stop();
      place.remember();
      await place.start();
      tab.record(hamilton, write(guide, "Uno. Dos."));
      await saved(tab);
      await place.stop();
      place.putBack();
      await place.start();
      await tab.wake();
      assert.deepEqual(tab.view.left.map(({ text }) => text), ["Uno. Dos."]);
      if (source === "the same browser, after closing it") {
        tab.stop();
        tab = await place.tab(mine);
      }
      const writer = source === "another device" ? await place.tab(browser()) : tab;
      writer.record(hamilton, write(guide, "Uno. Tres, escrito después."));
      await saved(writer);
      await tab.wake();
      await tab.bringBack();
      await saved(tab);
      assert.deepEqual([of(tab).written[guide], of(tab).others.map(({ text }) => text), tab.view.left], ["Uno. Tres, escrito después.", ["Uno. Dos."], []]);
      const elsewhere = of(await place.tab(browser()));
      assert.deepEqual([elsewhere.written[guide], ...elsewhere.others.map(({ text }) => text)].sort(), ["Uno. Dos.", "Uno. Tres, escrito después."]);
      assert.deepEqual(place.service().study.writings(`activity:${hamilton.activity}`).map(({ value }) => value.text).sort(), ["Uno. Dos.", "Uno. Tres, escrito después."]);
    });
  }

  it("brings back only the marks that go over nothing done later", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    const recorded = () => {
      const { activities = [], parts = [] } = place.service().study.progressOf(programs[0]?.id ?? "") ?? {};
      return [...activities, ...parts].filter(({ value }) => value !== null).map(({ reference, value }) => [reference.split("/").at(-1), value]);
    };
    const recall = hamilton.prompts.recall[0]?.reference ?? "";
    tab.record(hamilton, write(guide, "Uno."));
    await saved(tab);
    await place.stop();
    place.remember();
    await place.start();
    all(tab, hamilton, write(guide, "Uno. Dos."), { type: "recall", about: recall, answer: "no" }, { type: "judge", judgement: "review" }, goTo(page(35)), { type: "close" });
    await saved(tab);
    await place.stop();
    place.putBack();
    await place.start();
    await tab.wake();
    all(tab, hamilton, { type: "judge", judgement: "understood" }, goTo(page(36)), goTo(page(45)), { type: "close" });
    await saved(tab);
    const later = [[`activity:${hamilton.activity}`, { status: "completed" }], ["ch02-s2", { status: "partially-read", page: "36" }], ["ch02-s3", { status: "read" }]];
    assert.deepEqual(recorded(), later);
    await tab.bringBack();
    await saved(tab);
    // The first section was read only in the study that was lost, so there it goes over nothing.
    assert.deepEqual(recorded(), later.toSpliced(1, 0, ["ch02-s1", { status: "read" }]));
    for (const { judgement, place: at, recalled } of [of(tab), of(await place.tab(browser()))]) assert.deepEqual([judgement, at, recalled], ["understood", page(45), { [recall]: "no" }]);
  });

  it("does not bring back a mark that was taken away later", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(hamilton, write(guide, "Uno."));
    await saved(tab);
    await place.stop();
    place.remember();
    await place.start();
    all(tab, hamilton, write(guide, "Uno. Dos."), { type: "judge", judgement: "review" });
    await saved(tab);
    await place.stop();
    place.putBack();
    await place.start();
    await tab.wake();
    tab.record(hamilton, { type: "judge", judgement: "understood" });
    await saved(tab);
    tab.record(hamilton, { type: "judge", judgement: "understood" });
    await saved(tab);
    await tab.bringBack();
    await saved(tab);
    assert.equal(of(tab).judgement, null);
    assert.equal(of(await place.tab(browser())).judgement, null);
  });

  it("is not offered any more once it was brought back in another device", async (t) => {
    const place = await desk(t, programs);
    const [one, two] = [await place.tab(browser()), await place.tab(browser())];
    one.record(hamilton, write(guide, "Uno."));
    await saved(one);
    await place.stop();
    place.remember();
    await place.start();
    one.record(hamilton, write(guide, "Uno. Dos."));
    await saved(one);
    await two.wake();
    await place.stop();
    place.putBack();
    await place.start();
    await one.wake();
    await two.wake();
    assert.deepEqual([one, two].map((tab) => tab.view.left.length), [1, 1]);
    await one.bringBack();
    await saved(one);
    await two.wake();
    assert.deepEqual(two.view.left, []);
    // Nor when what came back changes later.
    const id = of(one).others[0]?.id ?? "";
    const { reference, value } = place.service().study.writings(`activity:${hamilton.activity}`).find(({ writing }) => writing === id) ?? {};
    assert.ok(reference !== undefined && value !== undefined);
    const last = place.service().study.history({ reference }).find((change) => change.field === "writing" && change.writing === id);
    const edit = { changeId: crypto.randomUUID(), deviceId: crypto.randomUUID(), occurredAt: Date.now(), field: "writing", reference, writing: id, basedOn: last?.changeId ?? null, value: { ...value, text: "Uno. Dos. Tres." } };
    assert.ok(place.service().study.record(edit).ok);
    await two.wake();
    assert.deepEqual([two.view.left, [of(two).written[guide], ...of(two).others.map(({ text }) => text)].sort()], [[], ["Uno.", "Uno. Dos. Tres."]]);
  });

  for (const isBefore of [true, false]) {
    it(`does not bring back how a step went before beginning it again ${isBefore ? "in the study that was lost" : "after the older one took its place"}`, async (t) => {
      const place = await desk(t, programs);
      const tab = await place.tab(browser());
      tab.record(hamilton, write(guide, "Uno."));
      await saved(tab);
      await place.stop();
      place.remember();
      await place.start();
      tab.record(hamilton, { type: "judge", judgement: "review" });
      if (isBefore) tab.record(hamilton, { type: "start-again" });
      tab.record(hamilton, write(guide, "Uno. Dos."));
      await saved(tab);
      assert.equal(of(tab).judgement, isBefore ? null : "review");
      await place.stop();
      place.putBack();
      await place.start();
      await tab.wake();
      assert.deepEqual(tab.view.left.map(({ text }) => text), ["Uno. Dos."]);
      if (!isBefore) tab.record(hamilton, { type: "start-again" });
      await tab.bringBack();
      await saved(tab);
      assert.equal(of(tab).judgement, null);
      assert.equal(of(await place.tab(browser())).judgement, null);
    });
  }

  it("notices it also when the older one went on, and lets it go if the person says so", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const tab = await place.tab(mine);
    tab.record(hamilton, write(guide, "uno"));
    await saved(tab);
    await place.stop();
    place.remember();
    await place.start();
    tab.record(hamilton, write(guide, "dos"));
    await saved(tab);
    await place.stop();
    place.putBack();
    await place.start();
    const other = await place.tab(browser());
    all(other, closing, write(closing.evaluations[0]?.questions[0]?.reference ?? "", "siguió"), { type: "close" });
    await saved(other);
    await tab.wake();
    assert.deepEqual(tab.view.left.map(({ text }) => text), ["dos"]);
    tab.stop();
    const again = await place.tab(mine);
    assert.deepEqual(again.view.left.map(({ text }) => text), ["dos"]);
    again.letGo();
    assert.deepEqual([again.view.left, of(again).written[guide]], [[], "uno"]);
  });

  it("a text deleted in another device is not offered as if it were lost", async (t) => {
    const place = await desk(t, programs);
    const [one, two] = [await place.tab(browser()), await place.tab(browser())];
    one.record(hamilton, write(guide, "se borra"));
    await saved(one);
    await two.wake();
    two.record(hamilton, write(guide, ""));
    await saved(two);
    await one.wake();
    assert.deepEqual([one.view.left, one.view.studies[hamilton.activity]?.written[guide]], [[], undefined]);
  });

  it("a step begun again in another device says where the text went", async (t) => {
    const place = await desk(t, programs);
    const [one, two] = [await place.tab(browser()), await place.tab(browser())];
    one.record(hamilton, write(guide, "mi párrafo"));
    await saved(one);
    await two.wake();
    two.record(hamilton, { type: "start-again" });
    await saved(two);
    assert.equal(two.view.notice, null);
    await one.wake();
    assert.deepEqual([one.view.notice, of(one).earlier.map(({ text }) => text)], ["begun-again", ["mi párrafo"]]);
  });
});

describe("a text whose question changed", () => {
  const derive = "prompt:variational.euler-equation/derive";

  /** The content of this repository with the first question of Hamilton replaced, and what the ledger says of it. */
  const changed = async (t: TestContext, became: "partial" | "retired" | "split"): Promise<{ directory: string; programs: Program[]; session: StudySession }> => {
    const directory = mkdtempSync(join(tmpdir(), "atril-content-"));
    t.after(() => rmSync(directory, { recursive: true, force: true }));
    cpSync(fileURLToPath(new URL("../../../content", import.meta.url)), directory, { recursive: true });
    const file = join(directory, "programs", "physics-mathematics", "activities", "hamilton-principle.yaml");
    writeFileSync(file, readFileSync(file, "utf8").replace("id: free-particle", "id: free-motion"));
    const successors = { partial: [`prompt:${hamilton.activity}/free-motion`], retired: [], split: [`prompt:${hamilton.activity}/free-motion`, derive] }[became];
    const to = `[${successors.map((target) => `{ target: "${target}", equivalence: partial }`).join(", ")}]`;
    writeFileSync(join(directory, "changes-of-the-test.yaml"), `format: 1\nkind: changes\nchanges:\n  - { from: "${free}", to: ${to}, date: "2026-12-24", reason: Prueba. }\n`);
    const result = await loadContentDirectory(directory);
    assert.ok(result.ok, JSON.stringify(result));
    const built = sessionsOf(result.content);
    return { directory, programs: built.programs, session: get(built.sessions, hamilton.activity) };
  };

  it("is shown in its step with the question as it was, and goes to the new one if the person says so, in every device", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(hamilton, write(free, "lo que dije entonces"));
    await saved(tab);
    tab.stop();
    await place.stop();
    const { directory, programs: later, session } = await changed(t, "partial");
    await place.start(directory);
    const next = await place.tab(browser(), { programs: later });
    const [kept] = of(next, session).unplaced;
    assert.deepEqual([kept?.text, kept?.canMove], ["lo que dije entonces", true]);
    assert.match(kept?.title ?? "", /partícula libre/);
    next.record(session, { type: "settle", id: kept?.id ?? "", answer: "move" });
    const moved = `prompt:${hamilton.activity}/free-motion`;
    assert.deepEqual([of(next, session).unplaced, of(next, session).written[moved]], [[], "lo que dije entonces"]);
    await saved(next);
    const elsewhere = of(await place.tab(browser(), { programs: later }), session);
    assert.deepEqual([elsewhere.unplaced, elsewhere.written[moved]], [[], "lo que dije entonces"]);
  });

  it("moved in one step, still waits in the other one that took a part of its question, without loading the page again", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(hamilton, write(free, "vale para las dos"));
    await saved(tab);
    await place.stop();
    const { directory, programs: later, session } = await changed(t, "split");
    await place.start(directory);
    const next = await place.tab(browser(), { programs: later });
    const other = stepsOf(later).find(({ activity }) => activity === "variational.euler-equation");
    assert.ok(other !== undefined);
    const shown = () => [session, other].map((step) => next.view.studies[step.activity]?.unplaced.map(({ text, canMove }) => [text, canMove]) ?? []);
    assert.deepEqual(shown(), [[["vale para las dos", true]], [["vale para las dos", true]]]);
    next.record(session, { type: "settle", id: of(next, session).unplaced[0]?.id ?? "", answer: "move" });
    await saved(next);
    await until("it waits only in the other step", () => shown()[1]?.length === 1);
    assert.deepEqual(shown(), [[], [["vale para las dos", true]]]);
    assert.equal(of(next, session).written[`prompt:${hamilton.activity}/free-motion`], "vale para las dos");
    next.record(other, { type: "settle", id: of(next, other).unplaced[0]?.id ?? "", answer: "move" });
    await saved(next);
    assert.deepEqual([shown(), of(next, other).written[derive], of(next, session).written[`prompt:${hamilton.activity}/free-motion`]], [[[], []], "vale para las dos", "vale para las dos"]);
  });

  it("is noticed by a page that was open, which says that there is a newer application", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser(), { contentFingerprint: place.service().study.content.fingerprint() ?? null });
    tab.record(hamilton, write(free, "abierta desde antes"));
    await saved(tab);
    await place.stop();
    await place.start((await changed(t, "partial")).directory);
    await tab.wake();
    assert.equal(tab.view.isOutdated, true);
    assert.deepEqual(of(tab).unplaced.map(({ text }) => text), ["abierta desde antes"]);
  });

  it("stays until the person puts it aside when nothing took its place", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(hamilton, write(free, "queda"));
    await saved(tab);
    await place.stop();
    const { directory, programs: later, session } = await changed(t, "retired");
    await place.start(directory);
    const next = await place.tab(browser(), { programs: later });
    assert.deepEqual(of(next, session).unplaced.map(({ text, canMove }) => [text, canMove]), [["queda", false]]);
    // An application from before shows it where it was, or at least shows it.
    const old = of(await place.tab(browser()));
    assert.deepEqual([...Object.values(old.written), ...old.unplaced.map(({ text }) => text)], ["queda"]);
    next.record(session, { type: "settle", id: of(next, session).unplaced[0]?.id ?? "", answer: "put-aside" });
    await saved(next);
    assert.deepEqual(of(await place.tab(browser(), { programs: later }), session).unplaced, []);
    assert.ok(place.service().study.history({ reference: free }).some(({ newValue }) => JSON.stringify(newValue).includes("queda")));
  });
});

it("a text of a step without any state is shown (an older study, or an interrupted sending)", async (t) => {
  const place = await desk(t, programs);
  const stamp = { changeId: crypto.randomUUID(), deviceId: crypto.randomUUID(), occurredAt: Date.now() };
  const sent = place.service().study.record({ ...stamp, field: "writing", reference: guide, writing: crypto.randomUUID(), basedOn: null, value: { kind: "answer", text: "sin estado" } });
  assert.ok(sent.ok);
  const state = of(await place.tab(browser()));
  assert.deepEqual([state.written[guide], state.begun], ["sin estado", true]);
});
