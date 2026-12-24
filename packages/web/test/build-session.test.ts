import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import type { Activity, Content } from "academic-content";
import { buildSession } from "../build/build-session.ts";
import { hamiltonPrinciple } from "../build/plans/hamilton-principle.ts";
import type { StudySession } from "../src/study/study-session.ts";
import { repositoryContent } from "./hamilton.ts";

let content: Content;
let session: StudySession;
before(async () => {
  content = await repositoryContent();
  session = buildSession(content, hamiltonPrinciple);
});

/** What the person reads in some markup: formulas count as their TeX. */
function read(html: string): string {
  let text = html;
  for (let start = text.indexOf('<span class="katex-html"'); start !== -1; start = text.indexOf('<span class="katex-html"')) {
    let depth = 0;
    const tags = /<(\/?)span\b[^>]*>/g;
    tags.lastIndex = start;
    do depth += tags.exec(text)?.[1] === "/" ? -1 : 1; while (depth > 0);
    text = text.slice(0, start) + text.slice(tags.lastIndex);
  }
  return text
    .replace(/<math[\s\S]*?<annotation[^>]*>([\s\S]*?)<\/annotation>[\s\S]*?<\/math>/g, "$1")
    .replace(/<[^>]+>/g, "").replaceAll("&#39;", "'").replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();
}

/** The same content with one text of the activity changed. */
function withText(field: "instructions" | "debrief", change: (text: string) => string): Content {
  const activity = content.activities.get(hamiltonPrinciple.activity);
  assert.ok(activity !== undefined);
  const changed: Activity = { ...activity, [field]: change(activity[field] ?? "") };
  return { ...content, activities: new Map([...content.activities, [activity.id, changed]]) };
}

describe("an activity turned into acts", () => {
  it("says where it is in its stage, and what comes next", () => {
    assert.equal(session.title, "El principio de Hamilton");
    assert.equal(session.place.stage, "Mecánica analítica");
    assert.deepEqual([session.place.position, session.place.steps.length], [4, 8]);
    assert.deepEqual(session.place.steps.at(-1), { title: "Cierre de la unidad", optional: true });
    assert.equal(session.after.next?.title, "Leer con cuidado Goldstein 2.4");
    assert.deepEqual(session.after.optional.map(({ name }) => name), ["When action is not least"]);
  });

  it("separates the three questions to recall, the advice and the table of notation", () => {
    assert.deepEqual(session.recall.questions.map(read), [
      "¿qué es un vínculo holónomo?",
      "¿Qué trabajo suponés nulo en el principio de d'Alembert?",
      "¿Cómo se escribe la ecuación de Lagrange para q_j?",
    ]);
    assert.equal(read(session.recall.advice), "Si alguna no sale, repasá 1.3 o 1.4 antes de seguir.");
    assert.match(session.recall.reference, /<table>/);
    assert.match(read(session.recall.reference), /^La notación cambia, la matemática no:/);
  });

  it("offers, for each question, what the content already says about it and where the book explains it", () => {
    assert.deepEqual(session.recall.help.map(({ name, place }) => [read(name), place]), [
      ["Vínculo holónomo", "1.3 Constraints"],
      ["Principio de d'Alembert", "1.4 D'Alembert's Principle and Lagrange's Equations"],
      ["Ecuación de Euler–Lagrange", "1.4 D'Alembert's Principle and Lagrange's Equations"],
    ]);
    assert.match(read(session.recall.help[0]?.html ?? ""), /^Condición que se puede escribir como/);
  });

  it("separates what is compared from what is asked before reading", () => {
    assert.match(read(session.prediction.setting), /^Una partícula libre va .* más lento al final\.$/);
    assert.deepEqual(session.prediction.questions.map(read), [
      "¿Cuál es menor?", "¿Pasará lo mismo con cualquier fuerza y con cualquier duración?",
    ]);
  });

  it("gives each section its pages, in the order of the book", () => {
    assert.deepEqual(session.book.sections, [
      { number: "2.1", title: "Hamilton's Principle", from: 34, to: 36 },
      { number: "2.2", title: "Some Techniques of the Calculus of Variations", from: 36, to: 44 },
      { number: "2.3", title: "Derivation of Lagrange's Equations from Hamilton's Principle", from: 44, to: 45 },
    ]);
  });

  it("brings each remark only on its pages, and an erratum without the ones of other pages", () => {
    const on = (page: number): [string, string][] => session.reading.remarks
      .filter(({ from, to }) => from <= page && page <= to).map(({ kind, html }) => [kind, read(html)]);
    assert.deepEqual(on(39), []);
    assert.deepEqual(on(40), [["errata", "Erratas, según tu impresión. De la 1 a la 5: en la pág. 40 hay que intercambiar x e y en la superficie mínima"]]);
    assert.deepEqual(on(43), [["errata", "Erratas, según tu impresión. De la 1 a la 5: en la 43 la cicloide cerca del origen es (y/a)^3 = \\tfrac92\\,(x/a)^2."]]);
    assert.deepEqual(on(36).map(([kind]) => kind), ["errata", "skippable", "stop"]);
    assert.match(on(36)[0]?.[1] ?? "", /^Erratas, según tu impresión\. Todas: \(2\.3\), en la pág\. 36, supone/);
    assert.deepEqual(on(41).map(([kind]) => kind), ["attention"]);
    assert.deepEqual(on(45).map(([kind]) => kind), ["attention", "stop"]);
  });

  it("gives every page one question to carry", () => {
    for (let page = 34; page <= 45; page++) {
      assert.equal(session.reading.carried.filter(({ from, to }) => from <= page && page <= to).length, 1, `page ${page}`);
    }
    assert.equal(session.reading.questions.length, 3);
    assert.equal(session.reading.carried[0]?.html, session.reading.questions[1]);
  });

  it("pairs each answer with its question, and keeps answers out of everything shown before", () => {
    assert.equal(session.compare.prediction.title, "Estacionario no es mínimo");
    assert.deepEqual(session.compare.answers.map((html) => read(html).slice(0, 24)), [
      "Donde se pide que se anu", "No. Es la misma ecuación", "También: en los dos caso",
    ]);
    assert.deepEqual(session.compare.more.map(({ title }) => title), ["Qué experimento lo sostiene"]);
    const { compare: _hidden, ...before } = session;
    assert.doesNotMatch(JSON.stringify(before), /gana siempre el movimiento uniforme|Estacionario no es mínimo/);
  });

  it("shows who a prerequisite is and what was checked", () => {
    assert.deepEqual(session.reference.prerequisites.map(({ name, relation }) => [read(name), relation]), [
      ["Classical Mechanics, 1.4 D'Alembert's Principle and Lagrange's Equations", "strict"],
      ["Classical Mechanics, 1.3 Constraints", "strict"],
      ["Varias funciones y condiciones", "strict"],
      ["Segunda variación y condiciones suficientes", "deepened-later"],
    ]);
    assert.ok(session.reference.checks.length >= 3);
    assert.ok(session.reference.checks.every(({ verified, checkedOn }) => !verified || checkedOn !== null));
  });
});

describe("content that the plan of a session no longer fits", () => {
  it("is refused with the place and the remedy, instead of leaving an act empty", () => {
    const cases: readonly [Content, RegExp][] = [
      [withText("instructions", (text) => text.replace("**Antes de leer.**", "**Primero.**")), /hamilton-principle: instructions has no "\*\*Antes de leer\.\*\*"/],
      [withText("debrief", (text) => text.replace("**Las preguntas.**", "")), /hamilton-principle: debrief has no "\*\*Las preguntas\.\*\*"/],
      [withText("debrief", (text) => text.replace("(3) También", "También")), /hamilton-principle: 3 questions but 2 answers/],
    ];
    for (const [changed, message] of cases) assert.throws(() => buildSession(changed, hamiltonPrinciple), message);
    const wrongWords = { ...hamiltonPrinciple, attention: [...hamiltonPrinciple.attention.slice(0, 3), { errata: [{ page: 40, words: ["not there"] }] }] };
    assert.throws(() => buildSession(content, wrongWords), /hamilton-principle: "not there" is not in the remark/);
    assert.throws(() => buildSession(content, { ...hamiltonPrinciple, recallHelp: hamiltonPrinciple.recallHelp.slice(1) }), /hamilton-principle: 3 questions to recall but help for 2/);
    assert.throws(() => buildSession(content, { ...hamiltonPrinciple, activity: "nobody" }), /There is no activity "nobody"/);
  });
});
