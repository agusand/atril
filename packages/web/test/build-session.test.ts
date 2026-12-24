import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import type { Content, Stage } from "academic-content";
import { renderBlock, renderInline } from "../build/markdown.ts";
import { actsOf, isDone, reminderOf } from "../src/study/acts.ts";
import { askedAt } from "../src/study/asked.ts";
import { advance, placesOf, startSession } from "../src/study/session-state.ts";
import type { BookReading, Remark, StudySession } from "../src/study/study-session.ts";
import { texts } from "../src/texts.ts";
import { contentOf, get, read, sessionsOf, withActivity } from "./repository.ts";

const v = (name: string): string => `variational.${name}`;
const stageOfUnit = (): Stage => {
  const stage = [...content.programs.values()][0]?.route?.stages.find(({ steps = [] }) => steps.some(({ activity }) => activity === v("hamilton-principle")));
  assert.ok(stage !== undefined);
  return stage;
};
const prompt = (activity: string, id: string): string => `prompt:${v(activity)}/${id}`;

let content: Content;
let sessions: ReadonlyMap<string, StudySession>;
/** The model unit, which has everything that a session can have. */
let unit: ReadonlyMap<string, StudySession>;
let warnings: string[];
before(async () => {
  content = await contentOf("content");
  ({ sessions, warnings } = sessionsOf(content));
  unit = new Map([...sessions].filter(([id]) => id.startsWith("variational.")));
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
  it("has the eight steps in the order of the route, each with its place", () => {
    assert.deepEqual([...unit.keys()], [
      "functionals-and-first-variation", "euler-equation", "several-functions-and-constraints", "hamilton-principle",
      "goldstein-constraints", "symmetries-and-energy", "noether-theorem", "unit-closing",
    ].map(v));
    const hamilton = get(sessions, v("hamilton-principle"));
    assert.deepEqual(hamilton.place, { stage: stageOfUnit().title, position: 4, steps: 8 });
    assert.deepEqual(hamilton.after.optional.map(({ name }) => name), [content.works.get("gray-taylor-when-action-is-not-least")?.title]);
    const last = get(sessions, v("unit-closing"));
    assert.equal(last.optional, true);
  });

  it("counts the steps of each stage by itself", () => {
    const [program] = content.programs.values();
    const stage = stageOfUnit();
    assert.ok(program !== undefined && stage.steps !== undefined);
    const stages = [{ ...stage, steps: stage.steps.slice(0, 3) }, { ...stage, id: "second", steps: stage.steps.slice(3) }];
    const split = sessionsOf({ ...content, programs: new Map([[program.id, { ...program, route: { stages } }]]) }).sessions;
    const last = get(split, v("several-functions-and-constraints"));
    assert.deepEqual([last.place.position, last.place.steps], [3, 3]);
    assert.deepEqual([...split.keys()], [...unit.keys()]);
    assert.equal(get(split, v("hamilton-principle")).place.position, 1);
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
    const { sections } = bookOf(get(sessions, v("hamilton-principle")));
    assert.deepEqual(sections.map(({ reference }) => reference), (content.activities.get(v("hamilton-principle"))?.resources?.[0]?.parts ?? []).map((part) => `part:goldstein-classical-mechanics/third/${part}`));
  });

  it("says which section ends on the page where another begins", () => {
    const { leaves } = bookOf(get(sessions, v("functionals-and-first-variation")));
    assert.deepEqual(leaves.filter(({ ends }) => ends !== null).map(({ page, ends }) => [page, ends]), [[4, "1"], [8, "2"]]);
  });

  it("puts each question on its pages", () => {
    const hamilton = get(sessions, v("hamilton-principle"));
    assert.deepEqual([34, 38, 44, 45].map((page) => askedOn(hamilton, page)), [
      [prompt("hamilton-principle", "knows-the-end")], [prompt("hamilton-principle", "any-force")],
      [prompt("hamilton-principle", "independent-variations")], [prompt("hamilton-principle", "same-equations")],
    ]);
    assert.deepEqual(askedOn(get(sessions, v("functionals-and-first-variation")), 4), [prompt("functionals-and-first-variation", "polygon")]);
  });

  it("brings the errata of the catalogue to their pages, with their printings", () => {
    const hamilton = get(sessions, v("hamilton-principle"));
    const errata = (page: number) => on(hamilton, page).filter(({ kind }) => kind === "errata").map(({ printings }) => printings);
    assert.deepEqual([36, 40, 41, 43, 44].map(errata), [[null], [{ from: 1, to: 5 }], [], [{ from: 1, to: 5 }], [{ from: 1, to: 3 }]]);
    const [first] = on(get(sessions, v("functionals-and-first-variation")), 12);
    const [source] = content.works.get("gelfand-fomin-calculus-of-variations")?.editions[0]?.errata ?? [];
    assert.ok(source?.says !== undefined);
    assert.equal(first?.says, renderInline(source.says));
    assert.equal(on(get(sessions, v("goldstein-constraints")), 47).filter(({ kind }) => kind === "errata").length, 2);
  });

  it("opens with the instructions, and stops at the end of what each stop names", () => {
    const hamilton = get(sessions, v("hamilton-principle"));
    const [opening] = on(hamilton, 34);
    assert.equal(opening?.kind, "opening");
    assert.equal(opening?.html, renderBlock(content.activities.get(v("hamilton-principle"))?.instructions ?? ""));
    assert.deepEqual([36, 45].map((page) => on(hamilton, page).find(({ kind }) => kind === "stop")?.section), ["2.1", "2.3"]);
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
    const { sessions: one } = sessionsOf({
      ...withActivity(content, id, { prerequisites: [], prompts: [], ...change }),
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
    const hamilton = get(sessions, id);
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
    assert.match(warnings[0] ?? "", /^variational\.functionals-and-first-variation, prompt "zigzag": there is no figure "zigzag"/);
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
