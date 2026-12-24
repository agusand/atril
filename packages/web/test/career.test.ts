import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { booksOfPlan, idOfBook } from "../build/bibliography.ts";
import { bookIdOf, editionOfBook } from "../build/catalogue.ts";
import { careerOfPlan, type Plan } from "../build/career.ts";
import { buildLibrary } from "../build/library.ts";
import { readPlan } from "../build/read-plan.ts";
import type { Content } from "academic-content";
import type { LibraryBook, Program } from "../src/study/study-session.ts";
import { contentOf, read, sessionsOf, withActivity } from "./repository.ts";

const map = `| Etapa | Física | Matemática | Libros |
|---|---|---|---|
| [E01](stages/a.md#e01) Volver a leer | Mecánica | (en uso) | Feynman |
| [E02](stages/a.md#e02) Mecánica analítica | Lagrange | Variaciones | Goldstein |

Después: [D1](x.md) cuerdas`;
const stages = `## E01. Volver a leer física

**Propósito.** Recuperar la mecánica con $F = ma$.

**Por qué va acá.** Lo que falta llega en E02 y D1 ([decisión 1](../decisions.md#1)). Sirve para R1 (E02).

| Orden | Libro | Qué leer | Para qué | Índice |
|---|---|---|---|---|
| 1 | Feynman I | Mecánica, antes de E02 | Volver | N, por tema |
| 2 | King | Cap. 1–8 | Ondas | A (3.ª ed. inglesa) |

**Qué habilita.** E02 y, por las ondas, D1.

## E02. Mecánica analítica

**Propósito.** Reformular.
`;
const later = `### D1. Teoría de cuerdas

- **Propósito:** ver aparecer la gravedad.
- **Por qué va acá:** pide todo lo anterior.
- **Recorrido principal:** 1) Tong, notas, completas; 2) Lee, cap. 1–4 (índice A); 3) Kiefer, cap. 1 (índice B). Es todo. Los temas, en esa página:
- **Habilita:** nada más.

## Ramas

| Rama | Desde | Recorrido | Requisitos | Propósito |
|---|---|---|---|---|
| R1. Materia | E01 | Tinkham 1–6 | E01 | Seguir la materia |
`;
const bibliography = `## Tronco

| Libro y edición | Dónde | Fuente | Capítulos |
|---|---|---|---|
| Goldstein, Poole, Safko, *Classical Mechanics*, 3.ª ed. (Pearson 2014) | E02 | [Pearson](https://a.b) | A |
| Feynman, Leighton, Sands, *Lecciones de Física* I (propio) | E01, E02 | [sitio](https://a.b) | N |
| Livi–Politi, 2.ª ed., Cambridge, sobre física estadística | D1 | [índice](https://a.b) | 1–4 B; resto N |

## Destinos

| Libro o notas | Dónde | Fuente | Capítulos |
|---|---|---|---|
| Rychkov, notas de teoría conforme en D≥3 | D1 | [arXiv](https://a.b) | Completo, sin revisar |

## Segunda mirada y referencia

| Libro | Para qué | Dónde | Fuente |
|---|---|---|---|
| Taylor, *Classical Mechanics*, 2005 | Otra mirada | E02 | [x](https://a.b) |

## Tus 2 libros

| Libro | Papel | Identificación | Qué comprobar |
|---|---|---|---|
| Feynman, *Lecciones de Física* I | Tronco | Título seguro, edición desconocida | Edición |
| Material impreso, probablemente Sears–Salinger | Segunda mirada | **Pendiente de confirmación.** Candidato: Reverté | Cualquier portada |
`;
const plan: Plan = { career: careerOfPlan(map, [stages, later]), books: booksOfPlan(bibliography) };

describe("the plan of a career", () => {
  it("has the stages of the trunk, and after them the destinations and the branches, each with what it is for", () => {
    assert.deepEqual(plan.career.map(({ id, kind, number, title, about }) => [id, kind, number, title, about]), [
      ["e01", "trunk", 1, "Volver a leer", "Mecánica"], ["e02", "trunk", 2, "Mecánica analítica", "Lagrange. Variaciones"],
      ["d1", "destination", 1, "Teoría de cuerdas", ""], ["r1", "branch", 1, "Materia", ""],
    ]);
    assert.match(plan.career[0]?.purpose ?? "", /^Recuperar la mecánica con <span class="formula">/);
    assert.deepEqual(plan.career.slice(2).map(({ purpose }) => purpose), ["Ver aparecer la gravedad.", "Seguir la materia."]);
  });

  it("says its codes and its links in words, and to where each stage leads", () => {
    const [first] = plan.career;
    assert.equal(first?.why, "Lo que falta llega en la etapa 2 y «Teoría de cuerdas». Sirve para la rama «Materia» (etapa 2).");
    assert.deepEqual(plan.career.map(({ leadsTo }) => leadsTo), [["e02", "d1"], [], [], []]);
  });

  it("says what is read in order, and which numbers of chapter nobody checked", () => {
    assert.deepEqual(plan.career[0]?.reading, [
      { book: "Feynman I", what: "Mecánica, antes de la etapa 2", why: "Volver", isChecked: false }, { book: "King", what: "Cap. 1–8", why: "Ondas", isChecked: true },
    ]);
    assert.deepEqual(plan.career[2]?.reading, [
      { book: "", what: "Tong, notas, completas", why: "", isChecked: false }, { book: "", what: "Lee, cap. 1–4", why: "", isChecked: true },
      { book: "", what: "Kiefer, cap. 1 (numeración sin confirmar). Es todo.", why: "", isChecked: false },
    ]);
  });

  it("takes from the bibliography only what is read, and what one has, with what is not certain", () => {
    assert.deepEqual(plan.books.map(({ id, title, authors, edition, stages: where, chapters }) => [id, title, authors, edition, where, chapters]), [
      ["goldstein-classical-mechanics", "Classical Mechanics", ["Goldstein", "Poole", "Safko"], "3.ª ed. (Pearson 2014)", ["e02"], "checked"],
      ["feynman-lecciones-de-fisica-i", "Lecciones de Física I", ["Feynman", "Leighton", "Sands"], "", ["e01", "e02"], "unchecked"],
      ["livi-politi", null, ["Livi", "Politi"], "2.ª ed., Cambridge, sobre física estadística", ["d1"], "partly"],
      ["rychkov", null, ["Rychkov"], "notas de teoría conforme en D≥3", ["d1"], "unchecked"],
      ["material-impreso", null, ["Material impreso"], "probablemente Sears–Salinger", [], "unchecked"],
    ]);
    assert.deepEqual(plan.books.map(({ own }) => own), [null, { isSure: true, known: "Título seguro, edición desconocida.", check: "edición" }, null, null, { isSure: false, known: "<strong>Pendiente de confirmación.</strong> Candidato: Reverté.", check: "cualquier portada" }]);
  });

  it("is that of this repository: every stage has a purpose and a reason, and no code is left for the person to guess", async () => {
    const { career, books } = await readPlan("physics-mathematics");
    const count = (kind: string): number => career.filter((stage) => stage.kind === kind).length;
    assert.deepEqual([count("trunk"), count("destination"), count("branch")], [20, 7, 7]);
    const said = career.flatMap(({ purpose, why, reading }) => [purpose, why, ...reading.flatMap(({ what, why: reason }) => [what, reason])]).map(read);
    assert.deepEqual(said.filter((text) => /\b[EDRH]\d+\b|\]\(|\*\*/.test(text)), []);
    assert.deepEqual(career.filter(({ purpose, why, reading }) => purpose === "" || (why === "" && reading.length === 0)).map(({ id }) => id), []);
    // One of them names all the destinations at once.
    assert.deepEqual(career.find(({ id }) => id === "e17")?.leadsTo, ["e18", "e19", "e20", "d1", "d2", "d3", "d4", "d5", "d6", "d7"]);
    const ids = career.map(({ id }) => id);
    assert.deepEqual([...career.flatMap(({ leadsTo }) => leadsTo), ...books.flatMap(({ stages: where }) => where)].filter((id) => !ids.includes(id)), []);
    assert.equal(new Set(books.map(({ id }) => id)).size, books.length);
    assert.deepEqual([books.filter(({ own }) => own !== null).length, books.filter(({ own }) => own?.isSure === false).length], [12, 2]);
  });

  it("does not exist for a program without documents", async () => {
    assert.deepEqual(await readPlan("nobody"), { career: [], books: [] });
  });
});

describe("the library", () => {
  let content: Content;
  let programs: Program[];
  let library: readonly LibraryBook[];
  const book = (id: string): LibraryBook => {
    const found = library.find((each) => each.id === id);
    assert.ok(found !== undefined, `${id} is not in ${library.map((each) => each.id).join()}`);
    return found;
  };
  before(async () => {
    content = await contentOf("content");
    const plans = new Map([["physics-mathematics", plan]]);
    programs = sessionsOf(content, plans).programs;
    library = buildLibrary(content, programs, plans);
  });

  it("has once the book that the content and the plan name, with what the content knows of it", () => {
    const goldstein = book("goldstein-classical-mechanics_third");
    assert.deepEqual([goldstein.title, goldstein.isWritten, goldstein.shelves], ["Classical Mechanics", true, [{ program: "physics-mathematics", stage: "e02" }]]);
    assert.ok(goldstein.edition.includes("3.ª") && goldstein.note !== "" && goldstein.errata.length > 10);
    assert.deepEqual(library.filter(({ title }) => title === "Classical Mechanics").length, 1);
    // The sessions name it in the same way, to know where one is in it.
    const readings = programs.flatMap(({ stages: all }) => all.flatMap(({ steps }) => steps.flatMap(({ reading }) => (reading?.kind === "book" ? reading.books.map(({ id }) => id) : []))));
    assert.ok(readings.includes(goldstein.id) && readings.every((id) => library.some((each) => each.id === id)));
  });

  it("names every edition that the catalogue takes in its own way, also with dots in its name, and finds it again", async () => {
    const editions = ["landau.mechanics/third", "landau/mechanics.third", "goldstein-classical-mechanics/third"];
    assert.equal(new Set(editions.map(bookIdOf)).size, 3);
    assert.deepEqual(editions.map((edition) => editionOfBook(bookIdOf(edition))), editions);
    // A whole build with a work whose name has a dot.
    const [id, dotted] = ["goldstein-classical-mechanics", "goldstein.mechanics"];
    const work = content.works.get(id);
    assert.ok(work !== undefined);
    const step = "variational.hamilton-principle";
    const resources = (content.activities.get(step)?.resources ?? []).map((resource) => ({ ...resource, edition: resource.edition.replace(`${id}/`, `${dotted}/`) }));
    const renamed: Content = { ...withActivity(content, step, { resources, prompts: [] }), works: new Map([...content.works, [dotted, { ...work, id: dotted }]]) };
    assert.ok(buildLibrary(renamed, sessionsOf(renamed).programs, new Map()).some((each) => each.id === "goldstein.mechanics_third" && each.errata.length > 0));
  });

  it("draws the edition of a book as Markdown, like the rest of the content, and markup in it is only text", () => {
    const id = "goldstein-classical-mechanics";
    const work = content.works.get(id);
    assert.ok(work !== undefined);
    const editions = work.editions.map((edition) => ({ ...edition, designation: "*Revised* <draft> & corrected" }));
    const changed: Content = { ...content, works: new Map([...content.works, [id, { ...work, editions }]]) };
    const found = buildLibrary(changed, sessionsOf(changed).programs, new Map()).find((each) => each.id === `${id}_third`);
    assert.equal(found?.edition, "<em>Revised</em> &lt;draft&gt; &amp; corrected");
  });

  it("orders the errata by page, each with the printings in which it holds", () => {
    const { errata } = book("goldstein-classical-mechanics_third");
    const pages = errata.map(({ page }) => page ?? 0);
    assert.deepEqual(pages, pages.toSorted((a, b) => a - b));
    assert.ok(errata.some(({ printings }) => printings === null) && errata.some(({ printings }) => printings?.to === 5));
  });

  it("does not say of a book that only the plan names more than the plan says", () => {
    const planned = book("livi-politi");
    assert.deepEqual([planned.title, planned.isWritten, planned.errata, planned.chapters], [null, false, [], "partly"]);
  });

  it("is of all the programs, and one without a plan has what its steps read", async () => {
    const examples = await contentOf("packages/academic-content/examples");
    const { programs: some } = sessionsOf(examples);
    const all = buildLibrary(examples, some, new Map());
    const used = new Set(some.flatMap(({ stages: each }) => each.flatMap(({ steps }) => steps.flatMap(({ reading }) => (reading?.kind === "book" ? reading.books.map(({ id }) => id) : [])))));
    assert.deepEqual(new Set(all.map(({ id }) => id)), used);
    assert.ok(all.every(({ shelves }) => shelves.length > 0));
  });

  it("names a book of the plan in the same way always", () => {
    assert.equal(idOfBook(["Weinberg"], "The Quantum Theory of Fields II"), "weinberg-the-quantum-theory-of-fields-ii");
  });
});
