import assert from "node:assert/strict";
import { before, describe, it, type TestContext } from "node:test";
import type { AnswerEvent } from "server/protocol";
import { Shelf } from "../src/saving/shelf.ts";
import { stepsOf } from "../src/study/route.ts";
import { referenceOf, sessionOf } from "../src/study/studies.ts";
import type { Program, Step } from "../src/study/study-session.ts";
import { Talk, type TalkOptions } from "../src/tutor/talk.ts";
import { tutorAt } from "../src/tutor/tutor-service.ts";
import { spotOfReference, type Spot } from "../src/tutor/spot.ts";
import { contentOf, sessionsOf } from "./repository.ts";
import { browser, desk, until, type Browser, type Desk, type Fault } from "./study-service.ts";

let programs: Program[];
let [here, there]: Spot[] = [];
let atoms: Step;
before(async () => {
  programs = sessionsOf(await contentOf("content")).programs;
  const [program] = programs;
  const [first, second] = stepsOf(programs);
  assert.ok(program !== undefined && first !== undefined && second !== undefined);
  atoms = first;
  [here, there] = [first, second].map((step) => ({ program: program.id, about: referenceOf(step), title: step.title }));
});

const DEVICE = "99999999-9999-4999-8999-999999999999";
interface Page { talk: Talk; /** The tab is closed, or loaded again. */ leave: () => void; /** Cuts the connection, also of what is arriving. */ cut: () => void; mend: () => void; asked: () => string[] }

/** What the tabs of a browser hold, each thing by one of them. */
const held = new WeakMap<Browser, Set<string>>();
const holding = (kept: Browser): Set<string> => {
  const names = held.get(kept) ?? new Set();
  held.set(kept, names);
  return names;
};
/** A tab: `memory` is what it keeps when it is loaded again, and closing it lets go of what it held. */
function tabOf(kept: Browser, memory: { id: string | null } = { id: null }): Pick<TalkOptions, "claim" | "tab"> & { close: () => void } {
  const names = holding(kept);
  const own = new Set<string>();
  return {
    tab: { get: () => memory.id, set: (id) => { memory.id = id; } },
    claim: (name) => {
      if (names.has(name)) return Promise.resolve(null);
      names.add(name);
      own.add(name);
      return Promise.resolve(() => { names.delete(name); own.delete(name); });
    },
    close: () => { for (const name of own) names.delete(name); },
  };
}

/** A page with the tutor, as a browser opens it. */
function page(t: TestContext, place: Desk, kept: Browser, { handOver = () => Promise.resolve(), memory }: { handOver?: () => Promise<void>; memory?: { id: string | null } } = {}): Page {
  let wire = new AbortController();
  let isCut = false;
  const asked: string[] = [];
  const { close, ...tab } = tabOf(kept, memory);
  const talk = new Talk({
    service: tutorAt((path, init) => {
      if (path.endsWith("/questions")) asked.push(String(init?.body));
      if (isCut) return Promise.reject(new TypeError("fetch failed"));
      const signal = AbortSignal.any([wire.signal, ...(init?.signal == null ? [] : [init.signal])]);
      return fetch(new URL(path, place.service().url), { ...init, signal });
    }),
    shelf: new Shelf(kept.paper, kept.vault), stamp: () => ({ deviceId: DEVICE, contentFingerprint: null }), handOver, ...tab,
    pauses: { settling: 20, starting: 20, elsewhere: 20, lost: 20, between: [20] },
  });
  const leave = (): void => { talk.stop(); close(); };
  t.after(leave);
  return { talk, leave, asked: () => asked, mend: () => { isCut = false; wire = new AbortController(); }, cut: () => { isCut = true; wire.abort(); } };
}

const at = (spot: Spot | undefined): Spot => { assert.ok(spot !== undefined); return spot; };
const opened = async (t: TestContext, fault: Fault = {}, more: Parameters<typeof page>[3] = {}) => {
  const place = await desk(t, programs, { tutor: fault });
  const kept = browser();
  const own = page(t, place, kept, more);
  await own.talk.start();
  own.talk.setSpot(at(here), "/a");
  await own.talk.open();
  return { place, kept, ...own };
};
const messages = ({ view }: Talk): string[] => view.messages.map(({ by, text }) => `${by}: ${text}`);
const send = async (talk: Talk, text: string): Promise<void> => { talk.write({ text }); await talk.send(); };
/** The stand-in says this and does not end. */
const FOREVER = "seguí para siempre";
const writing = (talk: Talk): Promise<void> => until("it is being written", () => talk.view.live?.text === "uno ");

describe("a question", { timeout: 60_000 }, () => {
  it("is answered live, empties the field and is kept with its answer and with what was sent", async (t) => {
    const { talk, kept, place } = await opened(t);
    const phases = new Set<string>();
    talk.subscribe(() => { if (talk.view.live !== null) phases.add(talk.view.live.phase); });
    await send(talk, " avisá ");
    assert.deepEqual([...phases].filter((phase) => phase !== "starting"), ["sending", "accepted", "thinking", "writing"]);
    assert.deepEqual([messages(talk), talk.view.live, talk.view.draft], [["person: avisá", "tutor: Miro. \n\nNo lo hice."], null, { text: "", passage: "" }]);
    const [question, answer] = talk.view.messages;
    assert.ok(answer?.by === "tutor" && question !== undefined);
    assert.deepEqual(answer.attempts, ["La nota pide abrir un archivo."]);
    assert.match(talk.view.sent.get(question.message)?.addedByClaude ?? "", /correo/);
    const stored = place.service().study.conversation(talk.view.conversation)?.messages.map(({ message }) => message);
    assert.deepEqual(stored, [question.message, answer.message]);
    // In a page that is opened later, the conversation of this place is the one that opens.
    const { talk: later } = page(t, place, kept);
    later.setSpot(at(here), "/a");
    await later.open();
    assert.deepEqual([messages(later), later.view.conversation], [messages(talk), talk.view.conversation]);
  });

  it("goes after what was written in the study, so that the tutor has it", async (t) => {
    const place = await desk(t, programs, { tutor: {} });
    const tab = await place.tab(browser(), { pauses: { writing: 60_000 } });
    const { talk } = page(t, place, browser(), { handOver: () => tab.handOver() });
    talk.setSpot(at(here), "/a");
    await talk.open();
    tab.record(atoms, { type: "note", id: crypto.randomUUID(), text: "recién escrita" });
    assert.equal(sessionOf(atoms, tab.view.studies).notes.length, 1);
    await send(talk, "hola");
    assert.match(messages(talk)[1] ?? "", /recién escrita/);
  });

  it("can be stopped, keeps what had arrived, and the next one goes", async (t) => {
    const { talk } = await opened(t);
    const asking = send(talk, FOREVER);
    await writing(talk);
    // What is written meanwhile waits, and does not go by itself.
    talk.write({ text: "la próxima" });
    await talk.send();
    assert.equal(talk.view.draft.text, "la próxima");
    await talk.cut();
    await asking;
    const last = talk.view.messages.at(-1);
    assert.deepEqual([messages(talk), last?.by === "tutor" && last.ending], [[`person: ${FOREVER}`, "tutor: uno "], "cancelled"]);
    await talk.send();
    assert.equal(talk.view.messages.length, 4);
  });

  it("that is refused is not lost, and nobody sends it again but the person", async (t) => {
    const { talk, place, asked } = await opened(t);
    const other = page(t, place, browser());
    other.talk.setSpot(at(there), "/b");
    await other.talk.open();
    const asking = send(other.talk, FOREVER);
    await writing(other.talk);
    await send(talk, "hola");
    assert.deepEqual([talk.view.unsent?.asked.text, talk.view.unsent?.problem?.code, talk.view.live, messages(talk)], ["hola", "busy", null, []]);
    await until("it is seen that the tutor is with another one", () => talk.view.state?.answering === other.talk.view.conversation);
    await talk.cutOther();
    await asking;
    await until("it is free", () => talk.view.state?.answering === null);
    assert.equal(asked().length, 1);
    await talk.sendAgain();
    assert.deepEqual([talk.view.unsent, messages(talk).length, asked().length], [null, 2, 2]);
  });

  it("that did not arrive is not lost by writing another one, which waits in the field", async (t) => {
    const { talk, place, asked } = await opened(t);
    const other = page(t, place, browser());
    other.talk.setSpot(at(there), "/b");
    await other.talk.open();
    const asking = send(other.talk, FOREVER);
    await writing(other.talk);
    await send(talk, "hola");
    assert.equal(talk.view.unsent?.problem?.code, "busy");
    await send(talk, "otra");
    assert.deepEqual([talk.view.unsent?.asked.text, talk.view.draft.text, asked().length], ["hola", "otra", 1]);
    await other.talk.cut();
    await asking;
  });

  it("that did not arrive in a new conversation is still there after looking at another one and opening the panel again", async (t) => {
    const { talk, place } = await opened(t);
    await send(talk, "de antes");
    const past = talk.view.conversation;
    const other = page(t, place, browser());
    other.talk.setSpot(at(there), "/b");
    await other.talk.open();
    const asking = send(other.talk, FOREVER);
    await writing(other.talk);
    talk.begin();
    await send(talk, "hola");
    assert.equal(talk.view.unsent?.problem?.code, "busy");
    await talk.show(past);
    talk.close();
    await talk.open();
    assert.deepEqual([talk.view.conversation, talk.view.unsent?.asked.text, talk.view.messages, talk.view.reading], [talk.view.unsent?.asked.conversation, "hola", [], "known"]);
    await other.talk.cut();
    await asking;
    await talk.sendAgain();
    assert.deepEqual([talk.view.unsent, messages(talk)[0], talk.view.messages.length], [null, "person: hola", 2]);
  });

  it("that did not arrive is not sent again while its conversation could not be read", async (t) => {
    const { talk, place, asked, cut, mend } = await opened(t);
    await send(talk, "una pista");
    const { conversation } = talk.view;
    const other = page(t, place, browser());
    other.talk.setSpot(at(there), "/b");
    await other.talk.open();
    const asking = send(other.talk, FOREVER);
    await writing(other.talk);
    // The same words as one that did arrive: only what was there before tells them apart.
    await send(talk, "una pista");
    assert.equal(talk.view.unsent?.problem?.code, "busy");
    await other.talk.cut();
    await asking;
    talk.begin();
    cut();
    await talk.show(conversation);
    assert.equal(talk.view.reading, "unknown");
    mend();
    await until("the tutor is there again", () => talk.standing === "ready");
    const before = asked().length;
    await talk.sendAgain();
    assert.deepEqual([asked().length, talk.view.unsent?.asked.text], [before, "una pista"]);
    await talk.show(conversation);
    await talk.sendAgain();
    assert.deepEqual([asked().length, talk.view.unsent, talk.view.messages.length], [before + 1, null, 4]);
  });

  it("that is too long goes back to the field to be changed, before what is there", async (t) => {
    const { talk } = await opened(t);
    await send(talk, "x".repeat(12_001));
    assert.match(talk.view.unsent?.problem?.message ?? "", /demasiado larga/);
    talk.write({ text: "otra" });
    talk.change();
    assert.deepEqual([talk.view.draft.text.length, talk.view.unsent], [12_001 + 2 + 4, null]);
  });

  it("whose answer could not be ended says it, and the tutor says why it is off", async (t) => {
    const { talk } = await opened(t);
    await send(talk, "falla");
    const last = talk.view.messages.at(-1);
    assert.deepEqual([last?.text, last?.by === "tutor" && last.ending], ["A medias", "no-quota"]);
    await until("the state is known", () => talk.view.state?.status === "off");
    assert.equal(talk.standing, "doubtful");
    await send(talk, "hola");
    await until("it works again", () => talk.standing === "ready");
  });
});

describe("a connection that is lost", { timeout: 60_000 }, () => {
  it("in the middle of an answer: what arrived stays in sight, then what was kept takes its place, and nothing is asked again", async (t) => {
    const { talk, cut, mend, asked } = await opened(t);
    const asking = send(talk, FOREVER);
    await writing(talk);
    cut();
    await until("it is known", () => talk.view.live?.phase === "lost");
    assert.equal(talk.view.live?.text, "uno ");
    mend();
    await asking;
    const last = talk.view.messages.at(-1);
    assert.deepEqual([messages(talk), last?.by === "tutor" && last.ending, asked().length, talk.view.unsent], [[`person: ${FOREVER}`, "tutor: uno "], "cancelled", 1, null]);
    // This page still knows what went with it.
    assert.match(talk.view.sent.get(talk.view.messages[0]?.message ?? "")?.addedByClaude ?? "", /correo/);
  });

  it("before the question arrives: it is still there, also after loading the page again, and goes when the person says so", async (t) => {
    const { talk, cut, leave, place, kept } = await opened(t);
    cut();
    void send(talk, "no llega");
    await until("it is known", () => talk.view.live?.phase === "lost");
    leave();
    const { talk: later, asked, leave: leaveAgain } = page(t, place, kept);
    later.setSpot(at(there), "/b");
    await later.open();
    await until("it was looked for", () => later.view.unsent !== null);
    assert.deepEqual([later.view.unsent?.asked.text, later.view.live, asked()], ["no llega", null, []]);
    await later.sendAgain();
    // It is about where it was asked, not about where one is now.
    assert.deepEqual([later.view.messages[0]?.text, later.view.messages[0]?.about], ["no llega", at(here).about]);
    leaveAgain();
    const { talk: last } = page(t, place, kept);
    last.setSpot(at(here), "/a");
    await last.open();
    assert.deepEqual([last.view.unsent, last.view.messages.length], [null, 2]);
  });

  it("while the page is loaded again: the question that had arrived is not offered again", async (t) => {
    const { talk, place, kept } = await opened(t);
    // The page goes away before the service says that it has the question.
    kept.paper.set("atril/tutor/asked/1", `${Date.now()} ${JSON.stringify({ id: "1", conversation: talk.view.conversation, ...at(here), text: "hola", after: null })}`);
    const said = place.service().study.addMessage({ changeId: crypto.randomUUID(), deviceId: DEVICE, occurredAt: Date.now(), field: "conversation", reference: at(here).about, conversation: talk.view.conversation, value: { by: "person", text: "hola" } });
    assert.ok(said.ok);
    const { talk: later } = page(t, place, kept);
    later.setSpot(at(here), "/a");
    await later.open();
    await until("it was looked for", () => later.view.live === null && later.view.messages.length > 0);
    assert.deepEqual([messages(later), later.view.unsent], [["person: hola"], null]);
  });

  it("does not empty the field: closing, moving, and loading the page again leave it as it was", async (t) => {
    const { talk, leave, place, kept } = await opened(t);
    talk.write({ text: "a medio escribir", passage: "del libro" });
    talk.close();
    talk.setSpot(at(there), "/b");
    await talk.open();
    talk.begin();
    assert.deepEqual(talk.view.draft, { text: "a medio escribir", passage: "del libro" });
    leave();
    const { talk: later } = page(t, place, kept);
    await later.start();
    assert.deepEqual(later.view.draft, { text: "a medio escribir", passage: "del libro" });
  });
});

describe("where one is", { timeout: 60_000 }, () => {
  it("a conversation goes on when one moves, says where each question was asked, and another place opens its own", async (t) => {
    const { talk } = await opened(t);
    await send(talk, "de acá");
    const first = talk.view.conversation;
    talk.setSpot(at(there), "/b");
    assert.deepEqual([talk.view.conversation, talk.view.messages.length], [first, 2]);
    talk.close();
    await talk.open();
    assert.deepEqual([talk.view.conversation === first, talk.view.messages], [false, []]);
    await send(talk, "de allá");
    talk.close();
    talk.setSpot(at(here), "/a");
    await talk.open();
    assert.deepEqual([talk.view.conversation, messages(talk)[0]], [first, "person: de acá"]);
    // The list is not where one goes on.
    await talk.showList();
    talk.close();
    await talk.open();
    assert.deepEqual([talk.view.mode, talk.view.conversation], ["talk", first]);
    // With nothing said, the open panel follows where one goes.
    talk.begin();
    talk.setSpot(at(there), "/b");
    await until("the one of there", () => messages(talk)[0] === "person: de allá");
  });

  it("asking from a point says it is about that, and goes on in the conversation of that place", async (t) => {
    const { talk } = await opened(t);
    await send(talk, "de acá");
    const first = talk.view.conversation;
    await talk.askAbout("Preguntame sobre esto", at(there));
    assert.deepEqual([talk.view.conversation === first, talk.view.messages[0]?.about], [false, at(there).about]);
    await talk.askAbout("Otra", at(there));
    assert.equal(talk.view.messages.length, 4);
    // Until one goes to another screen, one is still talking about that.
    assert.equal(talk.view.spot?.about, at(there).about);
    talk.setSpot(at(here), "/c");
    assert.equal(talk.view.spot?.about, at(here).about);
  });

  it("the first time, nothing goes out until the person sends it", async (t) => {
    const { talk, asked } = await opened(t);
    await talk.askAbout("Preguntame sobre esto", at(there));
    assert.deepEqual([talk.view.isTold, talk.view.draft.text, asked()], [false, "Preguntame sobre esto", []]);
    await talk.send();
    assert.deepEqual([talk.view.isTold, talk.view.messages[0]?.about, talk.view.messages.length], [true, at(there).about, 2]);
  });

  it("a question that was left without an answer is asked again about where it was asked", async (t) => {
    const { talk, place } = await opened(t);
    const conversation = "66666666-6666-4666-8666-666666666666";
    const said = place.service().study.addMessage({ changeId: crypto.randomUUID(), deviceId: DEVICE, occurredAt: Date.now(), field: "conversation", reference: at(here).about, conversation, value: { by: "person", text: "Revisá lo que hice" } });
    assert.ok(said.ok);
    await talk.show(conversation);
    // The person knows what goes out, so it goes at once.
    talk.setSpot(at(there), "/b");
    await send(talk, "de allá");
    await talk.say("Revisá lo que hice", spotOfReference(programs, at(here).about) ?? undefined);
    assert.deepEqual(talk.view.messages.flatMap(({ by, about }) => (by === "person" ? [about] : [])), [at(here).about, at(there).about, at(here).about]);
    assert.equal(talk.view.spot?.about, at(there).about);
  });

  it("a place is found by what the study calls it", () => {
    const [program] = programs;
    assert.ok(program !== undefined);
    assert.deepEqual(spotOfReference(programs, `program:${program.id}`), { program: program.id, about: `program:${program.id}`, title: program.title });
    assert.deepEqual([spotOfReference(programs, at(here).about)?.about, spotOfReference(programs, "activity:none"), spotOfReference(programs, "program:none")], [at(here).about, null, null]);
  });

  it("what is asked from a button is about that, also if one goes to another screen before it is sent", async (t) => {
    const { talk, asked } = await opened(t);
    await send(talk, "de antes");
    const asking = talk.askAbout("una pista", at(there));
    talk.setSpot(at(here), "/c");
    await asking;
    const sent: unknown = JSON.parse(asked().at(-1) ?? "{}");
    assert.ok(typeof sent === "object" && sent !== null && "text" in sent && "about" in sent);
    assert.deepEqual([asked().length, sent.text, sent.about], [2, "una pista", at(there).about]);
  });

  it("one can look at another conversation while the answer arrives, and come back to it", async (t) => {
    const { talk } = await opened(t);
    await send(talk, "de antes");
    const first = talk.view.conversation;
    talk.begin();
    const asking = send(talk, FOREVER);
    await writing(talk);
    const second = talk.view.conversation;
    await talk.show(first);
    assert.deepEqual([messages(talk)[0], talk.view.live?.asked.conversation], ["person: de antes", second]);
    await talk.show(second);
    assert.deepEqual([messages(talk), talk.view.live?.text], [[], "uno "]);
    await talk.show(first);
    await talk.cut();
    await asking;
    assert.equal(talk.view.messages.length, 2);
    await talk.show(second);
    assert.deepEqual(messages(talk), [`person: ${FOREVER}`, "tutor: uno "]);
  });

  it("a button that is pressed twice asks once", async (t) => {
    const { talk, asked } = await opened(t);
    await send(talk, "hola");
    await Promise.all([talk.askAbout("una pista", at(there)), talk.askAbout("una pista", at(there))]);
    assert.deepEqual([asked().length, talk.view.draft.text], [2, ""]);
  });

  it("what is asked from a button while the tutor is answering waits in the field", async (t) => {
    const { talk, asked } = await opened(t);
    const asking = send(talk, FOREVER);
    await writing(talk);
    await talk.askAbout(FOREVER, at(here));
    await talk.askAbout("otra", at(there));
    assert.deepEqual([talk.view.draft.text, asked().length], ["otra", 1]);
    await talk.cut();
    await asking;
  });
});

describe("the conversations", { timeout: 60_000 }, () => {
  it("are all in the list, can be opened, deleted and brought back", async (t) => {
    const { talk } = await opened(t);
    await send(talk, "primera");
    const first = talk.view.conversation;
    talk.begin();
    talk.setSpot(at(there), "/b");
    await send(talk, "segunda");
    await talk.showList();
    const listed = () => talk.view.list.conversations.map(({ question }) => question);
    assert.deepEqual([talk.view.mode, listed()], ["list", ["segunda", "primera"]]);
    const [last] = talk.view.list.conversations;
    assert.ok(last !== undefined);
    await talk.erase(last);
    assert.deepEqual([listed(), talk.view.erased?.question, talk.view.messages], [["primera"], "segunda", []]);
    await talk.bringBack();
    assert.deepEqual([listed(), talk.view.erased], [["segunda", "primera"], null]);
    await talk.show(first);
    assert.deepEqual([talk.view.mode, messages(talk)[0]], ["talk", "person: primera"]);
  });

  it("one that went on somewhere else is not deleted", async (t) => {
    const { talk, place } = await opened(t);
    await send(talk, "primera");
    await talk.showList();
    const [listed] = talk.view.list.conversations;
    assert.ok(listed !== undefined);
    const other = page(t, place, browser());
    other.talk.setSpot(at(here), "/a");
    await other.talk.open();
    await send(other.talk, "sigue");
    await talk.erase(listed);
    assert.deepEqual([talk.view.eraseProblem, talk.view.erased, talk.view.list.conversations[0]?.messages], ["changed-later", null, 4]);
  });
});

/** What the service says that the stand-in cannot be made to say. */
const saying = (answer: (init: RequestInit | undefined) => Promise<Response>) => tutorAt((path, init) => (path.endsWith("/questions") ? answer(init)
  : Promise.resolve(Response.json(path.includes("/conversations") ? { conversations: [], next: null } : { status: "available", problem: null, canAsk: true, answering: null }))));
const lines = (...events: AnswerEvent[]): string => events.map((event) => `${JSON.stringify(event)}\n`).join("");

describe("an answer that is only on the screen", () => {
  it("could not be kept: its words stay there, with why", async (t) => {
    const problem = { code: "not-kept", message: "No pude guardar la respuesta." };
    const talk = new Talk({
      service: saying(() => Promise.resolve(new Response(lines({ kind: "sent", parts: [], addedByClaude: "" }, { kind: "thinking" }, { kind: "text", text: "Vale 5 N." }, { kind: "ended", answer: null, problem })))),
      shelf: new Shelf(browser().paper, null), stamp: () => ({ deviceId: DEVICE, contentFingerprint: null }), handOver: () => Promise.resolve(), ...tabOf(browser()),
    });
    t.after(() => talk.stop());
    talk.setSpot(at(here), "/a");
    await talk.open();
    await send(talk, "¿Cuánto vale?");
    assert.deepEqual([talk.view.loose?.text, talk.view.loose?.problem, talk.view.loose?.asked.text, talk.view.live], ["Vale 5 N.", problem, "¿Cuánto vale?", null]);
    assert.deepEqual(talk.view.loose?.sent, { parts: [], addedByClaude: "" });
  });
});

describe("the draft of each tab", () => {
  const tabIn = (t: TestContext, kept: Browser, memory = { id: null as string | null }, shelf = new Shelf(kept.paper, kept.vault)) => {
    const { close, ...tab } = tabOf(kept, memory);
    const talk = new Talk({ service: saying(() => Promise.reject(new Error("nobody asks"))), shelf, stamp: () => ({ deviceId: DEVICE, contentFingerprint: null }), handOver: () => Promise.resolve(), ...tab });
    const leave = (): void => { talk.stop(); close(); };
    t.after(leave);
    return { talk, memory, shelf, leave };
  };
  const textIn = ({ talk }: { talk: Talk }): string => talk.view.draft.text;
  const open = async (...args: Parameters<typeof tabIn>) => {
    const own = tabIn(...args);
    await own.talk.start();
    return own;
  };

  it("is its own: writing and deleting in one leaves the other, also after loading it again", async (t) => {
    const kept = browser();
    const [one, two] = [await open(t, kept), await open(t, kept)];
    one.talk.write({ text: "de la primera" });
    two.talk.write({ text: "de la segunda" });
    one.leave();
    const again = await open(t, kept, one.memory);
    two.talk.write({ text: "" });
    assert.deepEqual([textIn(again), textIn(two)], ["de la primera", ""]);
    again.leave();
    assert.equal(textIn(await open(t, kept, again.memory)), "de la primera");
  });

  it("is not shared by a tab that was made as a copy of another one", async (t) => {
    const kept = browser();
    const one = await open(t, kept);
    one.talk.write({ text: "de la primera" });
    const copy = await open(t, kept, { ...one.memory });
    assert.equal(textIn(copy), "");
    copy.talk.write({ text: "de la copia" });
    one.leave();
    assert.equal(textIn(await open(t, kept, one.memory)), "de la primera");
  });

  it("is not written over by what is written before the page from before lets go of it", async (t) => {
    const kept = browser();
    const before = await open(t, kept);
    before.talk.write({ text: "lo viejo" });
    before.leave();
    const free = Promise.withResolvers<undefined>();
    const { close, claim, tab } = tabOf(kept, before.memory);
    const talk = new Talk({
      service: saying(() => Promise.reject(new Error("nobody asks"))), shelf: new Shelf(kept.paper, kept.vault), stamp: () => ({ deviceId: DEVICE, contentFingerprint: null }), handOver: () => Promise.resolve(),
      claim: async (name) => { await free.promise; return claim(name); }, tab,
    });
    const starting = talk.start();
    talk.write({ text: "lo nuevo" });
    free.resolve(undefined);
    await starting;
    assert.equal(talk.view.draft.text, "lo nuevo");
    assert.equal(textIn(await open(t, kept)), "lo viejo");
    // And the new one is kept too.
    talk.stop();
    close();
    assert.equal(textIn(await open(t, kept, before.memory)), "lo nuevo");
  });

  it("of a tab that was closed waits for the next one that has none", async (t) => {
    const kept = browser();
    const [one, two] = [await open(t, kept), await open(t, kept)];
    one.talk.write({ text: "de la primera" });
    two.talk.write({ text: "de la segunda" });
    one.leave();
    const [three, four] = [await open(t, kept), await open(t, kept)];
    assert.deepEqual([textIn(three), textIn(four)], ["de la primera", ""]);
  });

  /** A browser that crashed after a draft was written, and the tab that opens then. It says late what it had. */
  const crashed = async (t: TestContext, isSameTab: boolean) => {
    const kept = browser();
    const before = await open(t, kept);
    before.talk.write({ text: "lo último" });
    await new Promise((resolve) => setTimeout(resolve, 50));
    before.leave();
    kept.crash();
    kept.readingMs = 50;
    const shelf = new Shelf(kept.paper, kept.vault, { patienceMs: 1 });
    await shelf.recover();
    return { kept, ...await open(t, kept, isSameTab ? before.memory : { id: null }, shelf) };
  };

  for (const isSameTab of [true, false]) {
    it(`comes back after a crash, in ${isSameTab ? "the same tab" : "another tab"}`, async (t) => {
      const own = await crashed(t, isSameTab);
      assert.equal(textIn(own), "");
      await until("it came back", () => textIn(own) === "lo último");
    });

    it(`that comes back late does not go over what is being written, nor is lost, in ${isSameTab ? "the same tab" : "another tab"}`, async (t) => {
      const own = await crashed(t, isSameTab);
      own.talk.write({ text: "ya escribo" });
      await until("it was read", () => !own.shelf.isRecovering);
      await new Promise((resolve) => setTimeout(resolve, 20));
      own.talk.write({ text: "ya escribo más" });
      assert.equal(textIn(own), "ya escribo más");
      assert.equal(textIn(await open(t, own.kept)), "lo último");
    });
  }
});

describe("a question that another tab has", { timeout: 60_000 }, () => {
  it("is not said to be unsent while it is going out, and only one of them can send it", async (t) => {
    const place = await desk(t, programs, { tutor: {} });
    const kept = browser();
    const saving = Promise.withResolvers<undefined>();
    const one = page(t, place, kept, { handOver: () => saving.promise });
    one.talk.setSpot(at(here), "/a");
    await one.talk.open();
    const asking = send(one.talk, "hola");
    await until("it is going out", () => one.talk.view.live?.phase === "sending");
    const two = page(t, place, kept);
    two.talk.setSpot(at(here), "/a");
    await two.talk.open();
    assert.deepEqual([two.talk.view.unsent, two.talk.view.live], [null, null]);
    await two.talk.sendAgain();
    saving.resolve(undefined);
    await asking;
    assert.deepEqual([one.asked().length, two.asked().length, messages(one.talk).length], [1, 0, 2]);
    assert.deepEqual(new Shelf(kept.paper, null).keys("atril/tutor/asked/"), []);
  });

  it("is offered by the next one when that tab is gone, and by a single one", async (t) => {
    const place = await desk(t, programs, { tutor: {} });
    const kept = browser();
    const one = page(t, place, kept, { handOver: () => new Promise(() => {}) });
    one.talk.setSpot(at(here), "/a");
    await one.talk.open();
    void send(one.talk, "hola");
    await until("it is kept", () => new Shelf(kept.paper, null).keys("atril/tutor/asked/").length === 1);
    one.leave();
    const [two, three] = [page(t, place, kept), page(t, place, kept)];
    for (const { talk } of [two, three]) {
      talk.setSpot(at(here), "/a");
      await talk.open();
    }
    await until("it is offered", () => two.talk.view.unsent !== null);
    assert.deepEqual([two.talk.view.unsent?.asked.text, three.talk.view.unsent, three.talk.view.live], ["hola", null, null]);
    // One goes on somewhere else and comes back: it is still this tab that has it.
    two.talk.begin();
    two.talk.close();
    await two.talk.open();
    await two.talk.sendAgain();
    assert.deepEqual([two.asked().length, messages(two.talk)[0]], [1, "person: hola"]);
  });

  it("of two that ask at once in the same conversation, none takes the place of the other", async (t) => {
    const place = await desk(t, programs, { tutor: {} });
    const kept = browser();
    const [one, two] = [page(t, place, kept, { handOver: () => new Promise(() => {}) }), page(t, place, kept, { handOver: () => new Promise(() => {}) })];
    for (const { talk } of [one, two]) {
      talk.setSpot(at(here), "/a");
      await talk.open();
      await talk.show("55555555-5555-4555-8555-555555555555");
    }
    void send(one.talk, "una");
    void send(two.talk, "dos");
    await until("both are kept", () => new Shelf(kept.paper, null).keys("atril/tutor/asked/").length === 2);
  });
});

it("a conversation that another device deleted is said to be so, and not that the question was not sent", async (t) => {
  const { talk, place, cut, mend } = await opened(t);
  await send(talk, "de antes");
  const { conversation } = talk.view;
  const erase = (): void => {
    const stored = place.service().study.conversation(conversation);
    const [last, reference] = [stored?.last, stored?.reference];
    assert.ok(last !== undefined && reference !== undefined);
    const done = place.service().study.record({ changeId: crypto.randomUUID(), deviceId: DEVICE, occurredAt: Date.now(), field: "conversation", reference, conversation, basedOn: last, value: { deleted: true } });
    assert.ok(done.ok, JSON.stringify(done));
  };
  const asking = send(talk, FOREVER);
  await writing(talk);
  cut();
  await until("the service stopped", () => place.service().study.conversation(conversation)?.messages.length === 4);
  erase();
  mend();
  await asking;
  assert.deepEqual([talk.view.unsent?.asked.text, talk.view.unsent?.problem?.code, talk.view.messages], [FOREVER, "deleted-elsewhere", []]);
  // Sent again, it begins another one.
  talk.change();
  await talk.show(conversation);
  assert.deepEqual([talk.view.isGone, talk.view.conversation === conversation, talk.view.messages], [true, false, []]);
  talk.begin();
  assert.equal(talk.view.isGone, false);
});

for (const notice of [1, 2]) it(`whoever was told less than what goes out is told again (notice ${notice})`, async (t) => {
  const kept = browser();
  kept.paper.set("atril/tutor/told", `${Date.now()} ${notice}`);
  const place = await desk(t, programs, { tutor: {} });
  const { talk, asked } = page(t, place, kept);
  talk.setSpot(at(here), "/a");
  await talk.askAbout("hola", at(here));
  assert.deepEqual([talk.view.isTold, talk.view.draft.text, asked()], [false, "hola", []]);
  await talk.send();
  const { talk: later } = page(t, place, kept);
  await later.start();
  assert.deepEqual([talk.view.isTold, later.view.isTold], [true, true]);
});

it("a connection that says nothing for too long is lost, although nobody closes it", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const heard: string[] = [];
  const silent = (init: RequestInit | undefined): Promise<Response> => Promise.resolve(new Response(new ReadableStream({
    start: (stream) => {
      stream.enqueue(new TextEncoder().encode(lines({ kind: "thinking" })));
      init?.signal?.addEventListener("abort", () => stream.error(new Error("aborted")));
    },
  })));
  const asking = saying(silent).ask({ conversation: DEVICE, program: "p", about: "activity:a", text: "x", deviceId: DEVICE }, new AbortController().signal, ({ kind }) => heard.push(kind));
  while (heard.length === 0) await new Promise((resolve) => setImmediate(resolve));
  t.mock.timers.tick(45_000);
  assert.deepEqual([await asking, heard], [{ kind: "lost" }, ["thinking"]]);
});

describe("without a tutor", { timeout: 60_000 }, () => {
  it("says so, with its reason, and what was written stays", async (t) => {
    const place = await desk(t, programs);
    const { talk, asked } = page(t, place, browser());
    talk.setSpot(at(here), "/a");
    await talk.look();
    assert.deepEqual([talk.standing, talk.view.state?.problem?.code], ["off", "turned-off"]);
    await talk.askAbout("algo", at(here));
    assert.deepEqual([talk.view.draft.text, asked()], ["algo", []]);
  });

  it("waits while it starts, and says it when it cannot", async (t) => {
    const place = await desk(t, programs, { tutor: { silentStart: true, startMs: 1500 } });
    const { talk } = page(t, place, browser());
    talk.setSpot(at(here), "/a");
    await talk.open();
    assert.equal(talk.standing, "starting");
    await until("it is known", () => talk.standing === "stopped");
    assert.match(talk.view.state?.problem?.message ?? "", /no pudo arrancar/);
  });

  it("without the service at all, knows it, and finds it when it comes back", async (t) => {
    const { talk, cut, mend } = await opened(t);
    cut();
    await talk.look();
    assert.equal(talk.standing, "lost");
    mend();
    await until("it is back", () => talk.standing === "ready" || talk.standing === "starting");
    // Only the files of the application: every address gives the page.
    const alone = new Talk({
      service: tutorAt(() => Promise.resolve(new Response("<html>", { headers: { "content-type": "text/html" } }))), shelf: new Shelf(browser().paper, null), stamp: () => ({ deviceId: DEVICE, contentFingerprint: null }), handOver: () => Promise.resolve(), ...tabOf(browser()),
    });
    await alone.look();
    assert.equal(alone.standing, "none");
  });
});
