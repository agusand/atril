import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import type { Content } from "academic-content";
import { bookIdOf, editionOfBook } from "../build/catalogue.ts";
import { buildLibrary } from "../build/library.ts";
import { ownBooks } from "../build/own-books.ts";
import { stepsOf } from "../src/study/route.ts";
import { shelvesOf, usesOf } from "../src/study/shelves.ts";
import type { LibraryBook, Program } from "../src/study/study-session.ts";
import { contentOf, sessionsOf, withActivity } from "./repository.ts";

let content: Content;
let programs: Program[];
let library: readonly LibraryBook[];
const book = (id: string): LibraryBook => {
  const found = library.find((each) => each.id === id);
  assert.ok(found !== undefined, `${id} is not in ${library.map((each) => each.id).join()}`);
  return found;
};
/** The books that the readings of some programs use. */
const readBy = (some: readonly Program[]): string[] => stepsOf(some).flatMap(({ reading }) => (reading?.kind === "book" ? reading.books.map(({ id }) => id) : []));
before(async () => {
  content = await contentOf("content");
  programs = sessionsOf(content).programs;
  library = buildLibrary(content, programs, ownBooks);
});

describe("the library", () => {
  it("has each book once: those of the readings and those that only a planned stage names", () => {
    const planned = [...content.programs.values()].flatMap(({ route }) => (route?.stages ?? []).flatMap(({ resources = [] }) => resources.map(({ edition }) => bookIdOf(edition))));
    const { read } = shelvesOf(programs, library);
    assert.deepEqual(read.map(({ id }) => id).sort(), [...new Set([...readBy(programs), ...planned])].sort());
    assert.equal(new Set(library.map(({ title, authors }) => `${authors[0]} ${title}`)).size, library.length);
    // They are in the order in which they are read, and the first one is the first of the route.
    assert.deepEqual([read[0]?.title, read[1]?.title], ["Lecciones de Física I", "Calculus I"]);
  });

  it("says of a book what the catalogue says", () => {
    const goldstein = book("goldstein-classical-mechanics_third");
    assert.deepEqual([goldstein.title, goldstein.isWritten, goldstein.isTitleUnsure], ["Classical Mechanics", true, false]);
    assert.ok(goldstein.edition.includes("3.ª") && goldstein.note !== "" && goldstein.errata.length > 10);
    const planned = book("livi-politi-nonequilibrium-physics_second");
    assert.deepEqual([planned.isWritten, planned.isTitleUnsure, planned.errata], [false, true, []]);
  });

  it("says which chapters of a book are used, and by which stages, whether they are written or planned", () => {
    const uses = (id: string): (string | undefined)[][] => usesOf(programs, book(id)).map(({ stage, what }) => [stage.id, what]);
    assert.deepEqual(uses("king-vibrations-and-waves_first"), [["reading-physics-again", "capítulos 1 a 8"]]);
    assert.deepEqual(uses("griffiths-electrodynamics_fifth"), [["fields-and-fourier", "capítulos 1 a 7"]]);
    const [first, ...later] = uses("feynman-lectures-1_english");
    assert.equal(first?.[0], "reading-physics-again");
    assert.deepEqual(later, [["heat-chance-and-classical-statistics", "capítulos 39 a 46"], ["quantum-mechanics", "capítulos 37 y 38"], ["electrodynamics-and-optics", "capítulos 26 a 36"]]);
    // One that is read whole has no chapters to name.
    assert.deepEqual(uses("norsen-foundations-of-quantum-mechanics_springer-2017"), [["quantum-mechanics", ""]]);
  });

  it("has the thirteen books of the person, two of them uncertain, each one once and on the copy that is read", () => {
    const own = library.filter((each) => each.own !== null);
    assert.deepEqual([own.length, own.filter((each) => each.own?.isSure === false).length], [13, 2]);
    assert.deepEqual(["feynman-lectures-1_english", "apostol-calculus-1_second", "king-vibrations-and-waves_first", "zill-shanahan-complex-analysis_third-english"].map((id) => book(id).own?.isSure), Array(4).fill(true));
    // Those that no program reads are only to consult.
    assert.ok(shelvesOf(programs, library).toConsult.every((each) => each.own !== null));
    assert.ok(shelvesOf(programs, library).toConsult.some(({ title }) => title === "Física universitaria"));
  });

  it("names every edition that the catalogue takes in its own way, also with dots in its name, and finds it again", () => {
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
    assert.ok(buildLibrary(renamed, sessionsOf(renamed).programs).some((each) => each.id === "goldstein.mechanics_third" && each.errata.length > 0));
  });

  it("draws the edition of a book as Markdown, like the rest of the content, and markup in it is only text", () => {
    const id = "goldstein-classical-mechanics";
    const work = content.works.get(id);
    assert.ok(work !== undefined);
    const editions = work.editions.map((edition) => ({ ...edition, designation: "*Revised* <draft> & corrected" }));
    const changed: Content = { ...content, works: new Map([...content.works, [id, { ...work, editions }]]) };
    const found = buildLibrary(changed, sessionsOf(changed).programs).find((each) => each.id === `${id}_third`);
    assert.equal(found?.edition, "<em>Revised</em> &lt;draft&gt; &amp; corrected");
  });

  it("orders the errata by page, each with the printings in which it holds", () => {
    const { errata } = book("goldstein-classical-mechanics_third");
    const pages = errata.map(({ page }) => page ?? 0);
    assert.deepEqual(pages, pages.toSorted((a, b) => a - b));
    assert.ok(errata.some(({ printings }) => printings === null) && errata.some(({ printings }) => printings?.to === 5));
  });

  it("is of all the programs, also of one that has books of its own only in a plan", async () => {
    const examples = await contentOf("packages/academic-content/examples");
    const { programs: some } = sessionsOf(examples);
    const all = buildLibrary(examples, some);
    assert.ok(readBy(some).every((id) => all.some((each) => each.id === id)));
    assert.ok(all.some(({ id, isWritten }) => id === "goldstein-classical-mechanics_third" && !isWritten));
    assert.ok(all.every((each) => usesOf(some, each).length > 0));
  });
});
