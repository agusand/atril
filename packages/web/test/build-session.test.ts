import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import type { Content } from "academic-content";
import { renderBlock, renderInline } from "../build/markdown.ts";
import { actsOf, isDone, reminderOf } from "../src/study/acts.ts";
import { placeOfRemark, sayPages } from "../src/shell/places.ts";
import { askedAt } from "../src/study/asked.ts";
import { advance, placesOf, startSession } from "../src/study/session-state.ts";
import type { BookReading, Remark, StudySession } from "../src/study/study-session.ts";
import { texts } from "../src/texts.ts";
import { contentOf, get, OWN, read, sessionsOf, withActivity } from "./repository.ts";

const v = (name: string): string => `variational.${name}`;
const prompt = (activity: string, id: string): string => `prompt:${v(activity)}/${id}`;

let content: Content;
let sessions: ReadonlyMap<string, StudySession>;
/** The model unit, which has everything that a session can have. */
let unit: ReadonlyMap<string, StudySession>;
let warnings: string[];
/** The content of the tests, whose reading of Hamilton has a book with pages. */
let own: Content;
let hamilton: StudySession;
before(async () => {
  content = await contentOf("content");
  ({ sessions, warnings } = sessionsOf(content));
  unit = new Map([...sessions].filter(([id]) => id.startsWith("variational.")));
  own = await contentOf(OWN);
  hamilton = get(sessionsOf(own).sessions, v("hamilton-principle"));
});

function bookOf(session: StudySession): BookReading {
  const { reading } = session;
  assert.ok(reading?.kind === "book");
  return reading;
}

/** The remarks of a page, by kind and beginning. */
function on(session: StudySession, page: number): Remark[] {
  const { leaves, remarks } = bookOf(session);
  const leaf = leaves.findIndex((each) => each.page === page);
  assert.notEqual(leaf, -1, `page ${page} is read`);
  return remarks.filter(({ from, to }) => from <= leaf && leaf <= to);
}

function askedOn(session: StudySession, page: number): string[] {
  const { leaves, asked } = bookOf(session);
  const leaf = leaves.findIndex((each) => each.page === page);
  return asked.filter(({ from, to }) => from <= leaf && leaf <= to).map((each) => each.prompt);
}

describe("the unit as sessions", () => {
  it("has its eight steps in the order of the route", () => {
    const route = [...content.programs.values()].flatMap((program) => (program.route?.stages ?? []).flatMap(({ phases = [], steps = [] }) => [...steps, ...phases.flatMap((phase) => phase.steps ?? [])]));
    assert.deepEqual([...unit.keys()], route.map(({ activity }) => activity).filter((id) => id.startsWith("variational.")));
    assert.deepEqual([...unit.keys()].sort(), [
      "functionals-and-first-variation", "euler-equation", "several-functions-and-constraints", "hamilton-principle",
      "goldstein-constraints", "symmetries-and-energy", "noether-theorem", "unit-closing",
    ].map(v).sort());
    assert.deepEqual(get(sessions, v("hamilton-principle")).after.optional.map(({ title }) => title), [content.works.get("gray-taylor-when-action-is-not-least")?.title]);
    const last = get(sessions, v("unit-closing"));
    assert.equal(last.optional, true);
  });

  it("keeps the order of the route in several stages, and gives no reading a number: the optional ones would shift those of the plan", () => {
    const [program] = own.programs.values();
    const stage = program?.route?.stages.find(({ steps }) => steps !== undefined);
    assert.ok(program !== undefined && stage?.steps !== undefined);
    const stages = [{ ...stage, steps: stage.steps.slice(0, 3) }, { ...stage, id: "second", steps: stage.steps.slice(3) }];
    const split = sessionsOf({ ...own, programs: new Map([[program.id, { ...program, route: { stages } }]]) }).sessions;
    // What no stage has any more goes after them.
    assert.deepEqual([...split.keys()].slice(0, stage.steps.length), stage.steps.map(({ activity }) => activity));
    assert.ok([...split.values()].every((session) => !("place" in session)));
  });

  it("gives each one only the acts for which it has something", () => {
    const whole = ["retomar", "intentar", "leer", "reconstruir", "comparar", "terminar"];
    for (const [id, session] of unit) if (id !== v("unit-closing")) assert.deepEqual(actsOf(session), whole, id);
    assert.deepEqual(actsOf(get(sessions, v("unit-closing"))), ["empezar", "conversar", "despues", "terminar"]);
  });

  it("knows what the person writes about by the reference of the prompt", () => {
    const { prompts } = get(sessions, v("hamilton-principle"));
    assert.deepEqual(prompts.recall.map(({ reference }) => reference), ["holonomic", "dalembert", "lagrange-equation"].map((id) => prompt("hamilton-principle", id)));
    assert.deepEqual(prompts.close.map(({ length }) => length), [{ amount: 2, unit: "minutes" }]);
    const [oral, later] = get(sessions, v("unit-closing")).evaluations;
    assert.deepEqual([oral?.later, oral?.questions.length, later?.later, later?.questions.length], [false, 8, true, 4]);
    assert.equal(later?.questions[0]?.reference, "question:variational.unit-retention/skeleton-of-euler");
    const [source] = content.evaluations.get("variational.unit-retention")?.questions ?? [];
    assert.equal(later?.questions[0]?.answer, renderBlock(source?.answer?.expected ?? ""));
    assert.equal(oral?.questions[0]?.criteria.length, content.evaluations.get("variational.unit-oral")?.questions[0]?.answer?.criteria?.length);
    const mistakes = content.evaluations.get("variational.unit-oral")?.questions[0]?.answer?.frequentMistakes ?? [];
    assert.ok(mistakes.length > 0);
    assert.deepEqual(oral?.questions[0]?.mistakes, mistakes.map(renderInline));
  });

  it("offers for a question to recall what the content says about it, the place and the step to go back to", () => {
    const [, second] = get(sessions, v("euler-equation")).prompts.recall;
    const [part, activity] = second?.help?.places ?? [];
    assert.ok(part?.name.startsWith(`${content.works.get("gelfand-fomin-calculus-of-variations")?.title}, 3 `));
    assert.equal(part?.step, null);
    const earlier = v("functionals-and-first-variation");
    assert.deepEqual(activity, { name: renderInline(content.activities.get(earlier)?.title ?? ""), step: earlier });
    const [first] = get(sessions, v("hamilton-principle")).prompts.recall;
    assert.equal(first?.help?.concepts[0]?.html, renderInline(content.concepts.get("holonomic-constraint")?.description ?? ""));
  });

  it("keeps every answer out of what can be seen before asking for it", () => {
    for (const [id, session] of sessions) {
      const hidden = [...Object.values(session.prompts).flat(), ...session.evaluations.flatMap(({ questions }) => questions)]
        .flatMap(({ answer }) => (answer === null ? [] : [read(answer)]));
      const { debrief: _debrief, criteria: _criteria, ...rest } = session;
      const visible = read(JSON.stringify(rest, (key, value: unknown) => (["answer", "criteria", "mistakes", "followUps"].includes(key) ? undefined : value)).replaceAll('\\"', '"'));
      for (const answer of hidden) assert.ok(!visible.includes(answer.slice(0, 60)), `${id}: ${answer.slice(0, 60)}`);
    }
  });
});

describe("a reading with the book on the desk", () => {
  it("has only the pages to be read, and says which section is left out where one would meet it", () => {
    const euler = bookOf(get(sessions, v("euler-equation")));
    assert.deepEqual(euler.leaves.map(({ page }) => page), [14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 26, 27, 28, 29, 30, 31]);
    assert.deepEqual(euler.sections.map(({ number }) => number), ["4", "6", "7", "8"]);
    const note = content.activities.get(v("euler-equation"))?.resources?.[0]?.skippable?.find(({ parts }) => parts?.includes("s05"))?.note;
    assert.ok(note !== undefined);
    const omitted = on(get(sessions, v("euler-equation")), 22).filter(({ kind }) => kind === "omitted");
    assert.deepEqual(omitted.map(({ section, html }) => [section, html]), [["5", renderInline(note ?? "")]]);
    assert.deepEqual(on(get(sessions, v("euler-equation")), 25).map(({ kind }) => kind), []);
    assert.deepEqual(on(get(sessions, v("several-functions-and-constraints")), 38).filter(({ kind }) => kind === "omitted").map(({ section }) => section), ["10", "11"]);
  });

  it("knows what each section is in the catalogue, to record how far one read", () => {
    assert.deepEqual(bookOf(hamilton).sections.map(({ reference }) => reference), ["ch02-s1", "ch02-s2", "ch02-s3"].map((part) => `part:goldstein-classical-mechanics/third/${part}`));
  });

  it("says which section ends on the page where another begins", () => {
    const { leaves } = bookOf(get(sessions, v("functionals-and-first-variation")));
    assert.deepEqual(leaves.filter(({ ends }) => ends !== null).map(({ page, ends }) => [page, ends]), [[4, "1"], [8, "2"]]);
  });

  it("puts each question on its pages", () => {
    assert.deepEqual([34, 38, 44, 45].map((page) => askedOn(hamilton, page)), [
      [prompt("hamilton-principle", "knows-the-end")], [prompt("hamilton-principle", "any-force")],
      [prompt("hamilton-principle", "independent-variations")], [prompt("hamilton-principle", "same-equations")],
    ]);
    assert.deepEqual(askedOn(get(sessions, v("functionals-and-first-variation")), 4), [prompt("functionals-and-first-variation", "polygon")]);
  });

  it("brings the errata of the catalogue to their pages, with their printings", () => {
    const errata = (page: number) => on(hamilton, page).filter(({ kind }) => kind === "errata").map(({ printings }) => printings);
    assert.deepEqual([36, 40, 41, 43, 44].map(errata), [[null], [{ from: 1, to: 5 }], [], [{ from: 1, to: 5 }], [{ from: 1, to: 3 }]]);
    const [first] = on(get(sessions, v("functionals-and-first-variation")), 12);
    const [source] = content.works.get("gelfand-fomin-calculus-of-variations")?.editions[0]?.errata ?? [];
    assert.ok(source?.says !== undefined);
    assert.equal(first?.says, renderInline(source.says));
    // Two of the same page, also in a book that takes the place of the main one.
    const [{ reading: other } = {}] = get(sessions, v("goldstein-constraints")).alternatives;
    assert.ok(other !== undefined);
    assert.equal(other.remarks.filter((each) => each.kind === "errata" && placeOfRemark(other, each) === "pág. 47").length, 2);
  });

  it("opens with the instructions, and stops at the end of what each stop names", () => {
    const [opening] = on(hamilton, 34);
    assert.equal(opening?.kind, "opening");
    assert.equal(opening?.html, renderBlock(own.activities.get(v("hamilton-principle"))?.instructions ?? ""));
    assert.deepEqual([36, 45].map((page) => on(hamilton, page).find(({ kind }) => kind === "stop")?.section), ["2.1", "2.3"]);
  });
});

describe("the other way of a reading", () => {
  const taylor: Content["works"] extends ReadonlyMap<string, infer Each> ? Each : never = {
    format: 1, kind: "work", id: "taylor", type: "book", title: "Mechanics", authors: ["John R. Taylor"], editions: [{ id: "first", designation: "1.ª edición", contents: [{ id: "ch7", type: "chapter", number: "7" }] }],
  };
  const INSTRUCTIONS = "**Si vas con Goldstein,** en lugar de Taylor leé 2.1–2.3.\n\nLa notación cambia, la matemática no.\n";
  /** The reading of Hamilton with another main book, and Goldstein in its place for whoever has it. */
  const withBoth = (): Content => {
    const [goldstein] = own.activities.get(v("hamilton-principle"))?.resources ?? [];
    assert.ok(goldstein !== undefined);
    return { ...withActivity(own, v("hamilton-principle"), { resources: [{ edition: "taylor/first", parts: ["ch7"] }, { ...goldstein, role: "alternative", note: "Lo mismo, con *otra* notación." }], instructions: INSTRUCTIONS }), works: new Map([...own.works, [taylor.id, taylor]]) };
  };

  it("has the sections of the other book, its pages, what to look at, what can be left out, where to stop and its errata", () => {
    const session = get(sessionsOf(withBoth()).sessions, v("hamilton-principle"));
    const [{ reading: other } = {}, ...more] = session.alternatives;
    assert.ok(other !== undefined);
    assert.deepEqual([more, other.books.map(({ short, use }) => [short, use])], [[], [["Goldstein", "Lo mismo, con <em>otra</em> notación."]]]);
    // It is what the same book gives when it is the main one, but for what is of the reading and not of the book.
    const main = bookOf(hamilton);
    assert.deepEqual([other.sections, other.leaves, other.remarks], [main.sections, main.leaves, main.remarks.filter(({ kind }) => kind !== "opening")]);
    assert.deepEqual([other.leaves[0]?.page, other.leaves.at(-1)?.page], [34, 45]);
    assert.equal(sayPages(other), "págs. 34 a 45");
  });

  it("has the words that the author wrote for it, and the others stay with the reading", () => {
    const session = get(sessionsOf(withBoth()).sessions, v("hamilton-principle"));
    assert.equal(session.alternatives[0]?.words, renderBlock("**Si vas con Goldstein,** en lugar de Taylor leé 2.1–2.3."));
    const rest = renderBlock("La notación cambia, la matemática no.");
    assert.deepEqual([session.instructions, bookOf(session).remarks.filter(({ kind }) => kind === "opening").map(({ html }) => html)], [rest, [rest]]);
    // Those of a book that is not there are of nobody else, and stay where they were.
    const other = "**Si vas con Landau,** leé otra cosa.";
    const same = get(sessionsOf(withActivity(withBoth(), v("hamilton-principle"), { instructions: other })).sessions, v("hamilton-principle"));
    assert.deepEqual([same.alternatives[0]?.words, same.instructions], ["", renderBlock(other)]);
  });

  it("changes nothing of the reading: its book, its places and what is recorded are those of the main one", () => {
    const [with_, alone] = [withBoth(), withActivity(withBoth(), v("hamilton-principle"), { resources: [{ edition: "taylor/first", parts: ["ch7"] }] })].map((some) => sessionsOf(some));
    assert.ok(with_ !== undefined && alone !== undefined);
    const session = get(with_.sessions, v("hamilton-principle"));
    assert.deepEqual([bookOf(session).books.map(({ short }) => short), placesOf(session)], [["Taylor"], ["taylor/first/ch7"]]);
    // It comes with the session, when it is opened, and the index does not have it.
    assert.deepEqual(with_.programs, alone.programs);
    assert.deepEqual(get(alone.sessions, v("hamilton-principle")).alternatives, []);
  });

  it("is there in every reading of the content that has another book", () => {
    const having = [...content.activities.values()].filter(({ resources = [] }) => resources.some(({ role }) => role === "alternative")).map(({ id }) => id);
    assert.ok(having.length > 0);
    assert.deepEqual([...sessions.values()].filter(({ alternatives }) => alternatives.length > 0).map(({ activity }) => activity).sort(), having.sort());
  });

  it("says of each remark where it is, once", () => {
    const [{ reading: other } = {}] = get(sessionsOf(withBoth()).sessions, v("hamilton-principle")).alternatives;
    assert.ok(other !== undefined);
    assert.deepEqual(other.remarks.map((remark) => texts.otherWay.remark(remark, placeOfRemark(other, remark))), [
      "Hay un error, pág. 36", "Hay un error, si es una de las primeras cinco impresiones, pág. 40", "Hay un error, si es una de las primeras cinco impresiones, pág. 43",
      "Hay un error, si es una de las primeras tres impresiones, pág. 44", "Podés saltearlo, págs. 36 a 38", "Mirá bien, págs. 34 a 35",
      "Podés parar al final de 2.1, pág. 36", "Podés parar al final de 2.3, pág. 45",
    ]);
    // Without pages, its section says it.
    const loose = { ...other, leaves: other.leaves.map((leaf) => ({ ...leaf, page: null })) };
    const [first] = other.remarks;
    assert.ok(first !== undefined);
    assert.deepEqual([placeOfRemark(loose, first), placeOfRemark(loose, { ...first, section: "2.2" }), sayPages(loose)], ["2.2", "", ""]);
  });
});

describe("where a book is", () => {
  const id = "math.series";
  const edition = "free-notes/online";
  const chapter = (name: string, url?: string) => ({ id: name, type: "chapter" as const, number: name, ...(url === undefined ? {} : { url }) });
  type Source = Content["works"] extends ReadonlyMap<string, infer Each> ? Each : never;
  const notes = (rest: Partial<Source["editions"][number]> = {}): Source => ({
    format: 1, kind: "work", id: "free-notes", type: "book", title: "Free Notes", authors: ["Ada Free"],
    editions: [{ id: "online", language: "en", url: "https://a.example/", access: { cost: "free" }, note: "Su $k$ es negativa.", contents: [chapter("1"), { ...chapter("2", "https://a.example/2"), parts: [chapter("2.1")] }, chapter("3")], ...rest }],
  });
  const built = (work: Source, parts: string[], also: Partial<Parameters<typeof withActivity>[2]> = {}) =>
    sessionsOf({ ...withActivity(own, id, { resources: [{ edition, parts }], ...also }), works: new Map([...own.works, [work.id, work]]) });
  const bookIn = (all: ReturnType<typeof built>) => bookOf(get(all.sessions, id)).books[0];

  it("is said with the reading: its address, whether it is free, and its language", () => {
    const book = bookIn(built(notes(), ["1", "3"]));
    assert.deepEqual([book?.doors.map(({ url }) => url), book?.isFree, book?.language, book?.authors], [["https://a.example/"], true, "en", ["Ada Free"]]);
  });

  it("is that of the part that is read when it has its own, or the chapter that has it inside", () => {
    const doors = (...parts: string[]) => bookIn(built(notes(), parts))?.doors.map(({ url, parts: opened }) => [url, opened.map(({ number }) => number)]);
    assert.deepEqual([doors("2"), doors("2.1"), doors("1", "2", "3")], [
      [["https://a.example/2", ["2"]]], [["https://a.example/2", ["2.1"]]], [["https://a.example/", ["1", "3"]], ["https://a.example/2", ["2"]]],
    ]);
  });

  it("is not promised when the content does not have it", () => {
    const { url: _url, access: _access, language: _language, ...rest } = notes().editions[0] ?? { id: "online" };
    const book = bookIn(built({ ...notes(), editions: [{ ...rest, contents: [chapter("1")] }] }, ["1"]));
    assert.deepEqual([book?.doors, book?.isFree, book?.language], [[], false, null]);
  });

  it("goes with what is optional and with the other way too", () => {
    const [main] = own.activities.get(id)?.resources ?? [];
    assert.ok(main !== undefined);
    const session = get(built(notes(), [], { resources: [main, { edition, role: "supplementary", parts: ["2"], note: "Si querés." }, { edition, role: "alternative", parts: ["1"] }] }).sessions, id);
    assert.deepEqual(session.after.optional.map(({ title, authors, doors, isFree, language, note }) => [title, authors, doors.map(({ url }) => url), isFree, language, note]), [["Free Notes", ["Ada Free"], ["https://a.example/2"], true, "en", "Si querés."]]);
    assert.deepEqual(session.alternatives[0]?.reading.books[0]?.doors.map(({ url }) => url), ["https://a.example/"]);
  });

  it("says in which reading of the route each book appears for the first time, and none of this is in the index", () => {
    const isNew = (name: string) => bookOf(get(sessionsOf(own).sessions, name)).books.map(({ isFirst }) => isFirst);
    assert.deepEqual(["physics.atoms-in-motion", "physics.basic-physics", "physics.motion", "math.derivative", "math.series"].map(isNew), [[true], [false], [false], [true], [false]]);
    const { programs } = built(notes(), ["1"]);
    assert.ok(!JSON.stringify(programs).includes("a.example"));
  });

  it("is said in words, and only what is known", () => {
    const { how, open, who } = texts.libro;
    assert.deepEqual([{ isFree: true, language: "en" }, { isFree: true, language: "es" }, { isFree: false, language: "en" }, { isFree: false, language: null }].map(how), ["gratis, en inglés", "gratis", "en inglés", ""]);
    assert.deepEqual([open("", ""), open("Cline", ""), open("", "capítulo 2"), open("Cline", "capítulo 2")], ["Abrir el libro", "Abrir Cline", "Abrir capítulo 2", "Abrir Cline, capítulo 2"]);
    assert.deepEqual([who("Mechanics", ["A. Uno", "B. Dos"]), who("Mechanics", [])], ["Mechanics, de A. Uno y B. Dos", "Mechanics"]);
  });
});

describe("a book with another layout", () => {
  const id = v("hamilton-principle");
  const edition = "goldstein-classical-mechanics/third";
  type Edition = NonNullable<ReturnType<Content["works"]["get"]>>["editions"][number];
  const part = (name: string, from: number, to: number) => ({ id: name, type: "section" as const, number: name, title: name, pages: { from, to } });

  /** A program with one step, which reads a book with these contents. */
  function reading(book: Pick<Edition, "contents" | "errata">, change: Parameters<typeof withActivity>[2]): StudySession {
    const work = content.works.get("goldstein-classical-mechanics");
    const [program] = content.programs.values();
    const [stage] = program?.route?.stages ?? [];
    const [third] = work?.editions ?? [];
    assert.ok(work !== undefined && third !== undefined && program !== undefined && stage !== undefined);
    const changed = withActivity(content, id, { prerequisites: [], prompts: [], ...change });
    const { sessions: one } = sessionsOf({
      // The others, and the problems, speak of the parts that this book does not have here.
      ...changed, activities: new Map([...changed.activities].filter(([name]) => name === id)), exercises: new Map(),
      works: new Map([...content.works, [work.id, { ...work, editions: [{ ...third, errata: [], ...book }] }]]),
      programs: new Map([[program.id, { ...program, route: { stages: [{ ...stage, steps: [{ activity: id }] }] } }]]),
    });
    return get(one, id);
  }
  const placed = (session: StudySession) => bookOf(session).remarks.filter(({ kind }) => kind !== "opening").map(({ kind, from, to }) => [kind, from, to]);

  it("keeps the page of a section that fits on one shared with the next: what is about it falls there, and it opens there", () => {
    const session = reading({ contents: [part("x", 1, 4), part("a", 4, 4), part("b", 4, 6)] }, {
      prompts: [{ id: "short", role: "guide", text: "¿?", where: `part:${edition}/a` }],
      resources: [{ edition, parts: ["x", "a", "b"], attention: [{ parts: ["a"], note: "Corta." }], skippable: [{ parts: ["a"], note: "Si querés." }] }],
    });
    const { leaves, sections, asked } = bookOf(session);
    assert.deepEqual(leaves.map(({ page }) => page), [1, 2, 3, 4, 5, 6]);
    assert.deepEqual(sections.map(({ from, to }) => [from, to]), [[0, 2], [3, 3], [3, 5]]);
    assert.deepEqual(placed(session), [["skippable", 3, 3], ["attention", 3, 3]]);
    assert.deepEqual(asked.map(({ from, to }) => [from, to]), [[3, 3]]);
  });

  it("finds the page of what names the chapter, when only one of its sections is read", () => {
    const chapter = { id: "ch02", type: "chapter" as const, number: "2", parts: [part("s1", 34, 36), part("s2", 36, 44)] };
    const place = { parts: ["ch02"], pages: { from: 40, to: 40 } };
    const session = reading({ contents: [chapter], errata: [{ ...place, correction: "Es al revés." }, { parts: ["ch02"], pages: { from: 34, to: 34 }, correction: "No se lee." }] }, {
      prompts: [{ id: "chapter", role: "guide", text: "¿?", where: `part:${edition}/ch02`, pages: place.pages }],
      resources: [{ edition, parts: ["s2"], attention: [{ ...place, note: "Despacio." }] }],
    });
    const at = bookOf(session).leaves.findIndex(({ page }) => page === 40);
    assert.deepEqual(placed(session), [["errata", at, at], ["attention", at, at]]);
    assert.deepEqual(bookOf(session).asked.map(({ from, to }) => [from, to]), [[at, at]]);
  });

  it("says in which printings a remark holds, whatever its kind", () => {
    const place = { pages: { from: 5, to: 5 }, printings: { from: 6 }, note: "Sólo ahí." };
    const session = reading({ contents: [part("a", 4, 8), part("b", 9, 9)] }, {
      resources: [{ edition, parts: ["a"], attention: [place], skippable: [place, { parts: ["b"], printings: { to: 3 }, note: "Otra." }], stops: [place] }],
    });
    const said = bookOf(session).remarks.filter(({ kind }) => kind !== "opening").map((remark) => [remark.printings, texts.leer.remark(remark)]);
    const sixth = { from: 6, to: null };
    assert.deepEqual(said, [
      [sixth, "Podés saltearlo, de la 6.ª impresión en adelante"],
      [{ from: null, to: 3 }, "La sección b no hace falta, si es una de las primeras tres impresiones"],
      [sixth, "Mirá bien, de la 6.ª impresión en adelante"],
      [sixth, "Podés parar acá, de la 6.ª impresión en adelante"],
    ]);
  });

  it("says what is left out also when it has no pages, or comes before the first page read", () => {
    const { pages: _none, ...loose } = part("loose", 1, 1);
    const session = reading({ contents: [part("a", 1, 3), part("b", 4, 8), loose] }, {
      resources: [{ edition, parts: ["b"], skippable: [{ parts: ["a"], note: "Antes." }, { parts: ["loose"], note: "Suelta." }] }],
    });
    const omitted = bookOf(session).remarks.filter(({ kind }) => kind === "omitted");
    assert.deepEqual(omitted.map(({ section, from, to }) => [section, from, to]), [["a", 0, 0], ["loose", 4, 4]]);
  });

  it("keeps what is about any part of a book that is read whole", () => {
    const pages = { from: 2, to: 2 };
    const session = reading({ contents: [part("a", 1, 3), part("b", 4, 8)], errata: [{ parts: ["a"], correction: "Una." }, { pages, correction: "Otra." }] }, {
      prompts: [{ id: "tried", role: "try", text: "¿?", where: `part:${edition}/a` }],
      resources: [{ edition, attention: [{ parts: ["a"], note: "N" }], skippable: [{ parts: ["b"], note: "N" }], stops: [{ parts: ["a"], note: "N" }] }],
    });
    assert.equal(bookOf(session).leaves.length, 1);
    assert.deepEqual(placed(session), [["errata", 0, 0], ["errata", 0, 0], ["skippable", 0, 0], ["attention", 0, 0], ["stop", 0, 0]]);
    assert.deepEqual(bookOf(session).remarks.filter(({ kind }) => kind === "skippable" || kind === "attention").map(({ section }) => section), ["b", "a"]);
    assert.deepEqual(bookOf(session).asked, [{ prompt: `prompt:${id}/tried`, from: 0, to: 0 }]);
  });

  it("is refused when two resources read the same page, because the second one could never be reached", () => {
    const contents = [part("a", 1, 4), part("b", 4, 8)];
    assert.throws(() => reading({ contents }, { resources: [{ edition, parts: ["a"] }, { edition, parts: ["b"] }] }),
      /hamilton-principle: "goldstein-classical-mechanics\/third\/p4" is read twice\. Put the parts of one edition in a single core resource/);
  });

  it("asks every question of a page, and the attempts only where nothing else is asked", () => {
    const { pages: _none, ...chapter } = part("whole", 1, 1);
    const session = reading({ contents: [chapter] }, {
      prompts: [
        { id: "tried", role: "try", text: "¿Antes?", where: `part:${edition}/whole` },
        { id: "one", role: "guide", text: "¿Uno?" }, { id: "two", role: "guide", text: "¿Dos?" },
      ],
      resources: [{ edition, parts: ["whole"] }],
    });
    const ids = (of: StudySession, at: number) => askedAt(of, bookOf(of), at).map(({ reference }) => reference.split("/").at(-1));
    assert.deepEqual(ids(session, 0), ["one", "two"]);
    const leaf = (page: number) => bookOf(hamilton).leaves.findIndex((each) => each.page === page);
    assert.deepEqual([34, 40, 44].map((page) => ids(hamilton, leaf(page))), [["knows-the-end"], ["any-force"], ["independent-variations"]]);
    const first = get(sessions, v("functionals-and-first-variation"));
    assert.deepEqual(ids(first, 0), []);
  });
});

describe("a text of ours", () => {
  it("is read in pieces, with its own questions after it", () => {
    const { reading, instructions, debrief, prompts } = get(sessions, v("noether-theorem"));
    assert.ok(reading?.kind === "text");
    const source = content.activities.get(v("noether-theorem"));
    const headingsOf = (text = "") => [...text.matchAll(/^### (.+)$/gm)].map(([, title]) => title);
    const pieces = headingsOf(source?.instructions);
    assert.ok(pieces.length > 1);
    assert.equal(reading.intro, renderBlock(source?.instructions?.split("\n### ")[0] ?? ""));
    assert.deepEqual(reading.passages.map(({ name }) => name), pieces);
    assert.equal(instructions, "");
    const headings = headingsOf(source?.debrief);
    assert.ok(headings.length > 1);
    assert.deepEqual(debrief.map(({ name }) => name), headings);
    assert.equal(prompts.guide.length, source?.prompts?.filter(({ role }) => role === "guide").length);
  });

  it("needs a different name for each piece, because the name is how one goes back to it", () => {
    const repeated = withActivity(content, v("noether-theorem"), { instructions: "### Ejemplo\n\na\n\n### Ejemplo\n\nb" });
    assert.throws(() => sessionsOf(repeated), /noether-theorem: instructions has two parts called "Ejemplo"/);
  });
});

describe("figures", () => {
  it("come with the values they start from; one that does not exist leaves its question alone", () => {
    assert.deepEqual(get(sessions, v("hamilton-principle")).prompts.try.map(({ figure }) => figure), [
      { name: "action", start: { system: "free", duration: 1.6, bends: [0, 0] }, onlyThisForce: true },
      { name: "action", start: { system: "oscillator", duration: 1.6, bends: [0, 0] }, onlyThisForce: false },
    ]);
    assert.equal(get(sessions, v("symmetries-and-energy")).prompts.try[0]?.figure, null);
    assert.deepEqual(warnings.map((warning) => /figure "([^"]+)"/.exec(warning)?.[1]).sort(), ["shifted-skate", "surface-between-rings", "turning-wire", "zigzag"]);
    assert.match(warnings.find((warning) => warning.includes("zigzag")) ?? "", /^variational\.functionals-and-first-variation, prompt "zigzag": there is no figure "zigzag"/);
  });

  it("are drawn only with something to try: with any other question the build says that they are left out", () => {
    const { sessions: changed, warnings: said } = sessionsOf(withActivity(content, v("hamilton-principle"), {
      prompts: [{ id: "p", role: "guide", text: "¿?", figure: { name: "action" } }],
    }));
    assert.equal(get(changed, v("hamilton-principle")).prompts.guide[0]?.figure, null);
    assert.deepEqual(said.filter((warning) => warning.startsWith(v("hamilton-principle"))),
      [`${v("hamilton-principle")}, prompt "p": only the prompts to try show a figure, so "action" is left out. The question stands alone.`]);
  });

  it("with wrong values stop the build and say which", () => {
    const wrong = (values: Record<string, string | number | boolean>) => withActivity(content, v("hamilton-principle"), {
      prompts: [{ id: "p", role: "try", text: "¿?", figure: { name: "action", values } }],
    });
    for (const [values, message] of [
      [{ system: "pendulum" }, /hamilton-principle, prompt "p": figure "action": "system" must be free or oscillator/],
      [{ duration: 9 }, /"duration" must be a number from 1 to 3/],
      [{ speed: 2 }, /there is no value "speed"/],
    ] as const) assert.throws(() => sessionsOf(wrong(values)), message);
  });
});

describe("activities that this program does not have", () => {
  it("open too: prose without prompts, and a book or a program without pages", async () => {
    const { sessions: others } = sessionsOf(await contentOf("packages/academic-content/examples"));
    const gravitation = get(others, "physics.gravitation-reading");
    assert.deepEqual(actsOf(gravitation), ["empezar", "leer", "comparar", "conversar", "terminar"]);
    assert.ok(bookOf(gravitation).leaves.every(({ page }) => page === null));
    const pipeline = get(others, "software.yaml-pipeline-analysis");
    assert.deepEqual(actsOf(pipeline), ["retomar", "intentar", "leer", "reconstruir", "comparar", "conversar", "terminar"]);
    assert.equal(bookOf(pipeline).leaves.length, 5);
    assert.deepEqual(bookOf(pipeline).asked.map(({ from, to }) => [from, to]), [[2, 2]]);
    assert.equal(pipeline.deliverables.length, 2);
  });

  it("name the section that a remark is about when there are no pages to tell it", async () => {
    const { sessions: others } = sessionsOf(await contentOf("packages/academic-content/examples"));
    const remarks = bookOf(get(others, "physics.gravitation-reading")).remarks.filter(({ kind }) => kind !== "opening");
    assert.deepEqual(remarks.map((remark) => [remark.section, texts.leer.remark(remark)]), [
      ["7-8", "Podés saltear 7-8"], ["7-4", "Mirá bien 7-4"], ["7-7", "Mirá bien 7-7"],
    ]);
  });

  it("are not read before opening them, also when there is a single place to read", async () => {
    const { sessions: others } = sessionsOf(await contentOf("packages/academic-content/examples"));
    const gravitation = get(others, "physics.gravitation-reading");
    const start = startSession(gravitation);
    assert.equal(placesOf(gravitation).length, 1);
    assert.deepEqual([start, advance(gravitation, start, { type: "enter", act: "empezar" }), advance(gravitation, start, { type: "enter", act: "leer" })]
      .map((state) => isDone(gravitation, state, "leer")), [false, false, true]);
  });

  it("are compared once the criteria are opened, also when the last question has no answer", async () => {
    const { sessions: others } = sessionsOf(await contentOf("packages/academic-content/examples"));
    const pipeline = get(others, "software.yaml-pipeline-analysis");
    const opened = (...about: string[]) => isDone(pipeline, { ...startSession(pipeline), opened: about }, "comparar");
    const attempts = pipeline.prompts.try.map(({ reference }) => reference);
    assert.equal(opened(...attempts, "prompt:software.yaml-pipeline-analysis/tell-the-path"), true);
    assert.equal(opened("evaluation:software.pipeline-defence"), false);
  });

  it("ask what to keep in mind while working, also with nothing to read", () => {
    const id = v("noether-theorem");
    const project = withActivity(content, id, {
      type: "project", resources: [], instructions: "Trabajá con el cuaderno al lado.",
      prompts: [{ id: "milestone", role: "guide", text: "¿Qué decidiste, y por qué?", figure: { name: "not-built" } }],
    });
    const built = sessionsOf(project);
    const session = get(built.sessions, id);
    assert.ok(actsOf(session).includes("leer"));
    assert.deepEqual(placesOf(session), [`prompt:${id}/milestone`]);
    assert.deepEqual(session.reading, { kind: "text", intro: renderBlock("Trabajá con el cuaderno al lado."), passages: [] });
    assert.equal(session.instructions, renderBlock("Trabajá con el cuaderno al lado."));
    assert.equal(built.warnings.filter((warning) => warning.includes("not-built")).length, 1);
  });

  it("ask a question with its choices, without saying which one is right until the answer is opened", async () => {
    const { sessions: others } = sessionsOf(await contentOf("packages/academic-content/examples"));
    const question = get(others, "software.yaml-pipeline-analysis").evaluations.flatMap(({ questions }) => questions).find(({ reference }) => reference.endsWith("/raw-errors"));
    assert.deepEqual(question?.options.map((option) => read(option).slice(0, 19)), ["El lexer, porque es", "La clase YAMLParseE", "parseDocument, al f"]);
    const answer = read(question?.answer ?? "");
    assert.match(answer, /^parseDocument, al final/);
    assert.match(answer, /El lexer no conoce los errores/);
    const plain = get(others, "software.yaml-pipeline-analysis").prompts.try[0];
    assert.deepEqual(plain?.options, []);
  });

  it("keep the answer of a question to recall, for whoever does not remember it", async () => {
    const { sessions: others } = sessionsOf(await contentOf("packages/academic-content/examples"));
    const [generators] = get(others, "software.yaml-pipeline-analysis").prompts.recall;
    assert.ok(generators !== undefined);
    assert.match(read(reminderOf(generators)?.answer ?? ""), /^Entrega, uno por uno/);
    const [differential] = get(sessions, v("functionals-and-first-variation")).prompts.recall;
    assert.ok(differential !== undefined);
    assert.deepEqual([reminderOf(differential)?.answer, reminderOf(differential)?.concepts.length], [null, 1]);
    assert.equal(reminderOf({ ...differential, help: null }), null);
  });
});
