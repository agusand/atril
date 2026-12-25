import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import type { Content } from "academic-content";
import { buildLibrary } from "../build/library.ts";
import { ownBooks } from "../build/own-books.ts";
import { stepsOf } from "../src/study/route.ts";
import { bookIdOf, editionOfBook, isOwned, neededBy, readingsOfBooks, shelvesOf } from "../src/study/shelves.ts";
import type { LibraryBook, Program } from "../src/study/study-session.ts";
import { contentOf, OWN, sessionsOf, withActivity } from "./repository.ts";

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

describe("what is read of each book", () => {
  it("is worked out once for all of them, whatever how many there are and how many times they are looked at", async () => {
    const { programs: [own] } = sessionsOf(await contentOf(OWN));
    assert.ok(own !== undefined);
    let looks = 0;
    // Each stage says when somebody goes through its readings.
    const stages = own.stages.map((stage) => Object.defineProperty({ ...stage }, "phases", { enumerable: true, get: () => { looks++; return stage.phases; } }));
    const counted = [{ ...own, stages }];
    const shelf = buildLibrary(await contentOf(OWN), [own]);
    const readings = readingsOfBooks(counted);
    const once = looks;
    assert.ok(once <= stages.length * 2, `${once} for ${stages.length} stages`);
    for (let again = 0; again < 3; again++) {
      shelvesOf(readings, shelf);
      for (const { id } of shelf) readings.get(id);
    }
    assert.equal(looks, once);
    assert.deepEqual(readings.get("feynman-lectures-1_english")?.steps.map(({ activity }) => activity), ["physics.atoms-in-motion", "physics.basic-physics", "physics.physics-and-other-sciences", "physics.energy-conservation", "physics.motion"]);
  });

  it("names the two appendices of a plan that are called the same, and a chapter that is read again only once", async () => {
    const { programs: [own] } = sessionsOf(await contentOf(OWN));
    const stage = own?.stages.find(({ works }) => works.length > 0);
    const work = stage?.works[0];
    assert.ok(own !== undefined && stage !== undefined && work !== undefined);
    const appendix = { type: "appendix", number: "A", title: "" } as const;
    const chapter = { type: "chapter", number: "4", title: "" } as const;
    const works = [{ ...work, parts: [chapter, appendix, appendix] }, { ...work, parts: [chapter, appendix] }];
    const readings = readingsOfBooks([{ ...own, stages: [{ ...stage, phases: [], works }] }]);
    assert.deepEqual(readings.get(work.book)?.uses.map(({ what }) => what), ["capítulo 4, apéndices A y A"]);
  });
});

describe("the library", () => {
  it("has each book once: those of the readings and those that only a planned stage names", () => {
    const planned = [...content.programs.values()].flatMap(({ route }) => (route?.stages ?? []).flatMap(({ resources = [] }) => resources.map(({ edition }) => bookIdOf(edition))));
    const { read } = shelvesOf(readingsOfBooks(programs), library);
    assert.deepEqual(read.map(({ id }) => id).sort(), [...new Set([...readBy(programs), ...planned])].sort());
    assert.equal(new Set(library.map(({ title, authors }) => `${authors[0]} ${title}`)).size, library.length);
    // They are in the order in which they are read, and the first one is the first of the route.
    assert.deepEqual([read[0]?.title, read[1]?.title], ["Lecciones de Física I", "Classical Mechanics"]);
  });

  it("says of a book what the catalogue says", () => {
    const goldstein = book("goldstein-classical-mechanics_third");
    assert.deepEqual([goldstein.title, goldstein.isWritten, goldstein.isTitleUnsure], ["Classical Mechanics", true, false]);
    assert.ok(goldstein.edition.includes("3.ª") && goldstein.note !== "" && goldstein.errata.length > 10);
    const planned = book("livi-politi-nonequilibrium-physics_second");
    assert.deepEqual([planned.isWritten, planned.isTitleUnsure, planned.errata], [false, true, []]);
  });

  it("says which chapters of a book are used, and by which stages, whether they are written or planned", async () => {
    const { programs: some } = sessionsOf(await contentOf(OWN));
    const uses = (id: string): (string | undefined)[][] => (readingsOfBooks(some).get(id)?.uses ?? []).map(({ stage, what }) => [stage.id, what]);
    assert.deepEqual(uses("goldstein-classical-mechanics_third"), [["analytical-mechanics", "secciones 2.1 a 2.3"]]);
    // A book that is taken up again in a stage is there once, with all its chapters.
    assert.deepEqual(uses("griffiths-electrodynamics_fifth"), [["fields-and-fourier", "capítulos 1 a 5"]]);
    assert.deepEqual(uses("feynman-lectures-1_english"), [["reading-physics-again", "capítulos 1 a 4 y 8"], ["quantum-mechanics", "capítulos 37 y 38"]]);
    // One that is read whole has no chapters to name.
    assert.deepEqual(uses("norsen-foundations-of-quantum-mechanics_springer-2017"), [["quantum-mechanics", ""]]);
  });

  it("has the thirteen books of the person, two of them uncertain, each one once and on the copy that is read", () => {
    const own = library.filter((each) => each.own !== null);
    assert.deepEqual([own.length, own.filter((each) => each.own?.isSure === false).length], [13, 2]);
    assert.deepEqual(["feynman-lectures-1_english", "apostol-calculus-1_second", "king-vibrations-and-waves_first", "zill-shanahan-complex-analysis_third-english"].map((id) => book(id).own?.isSure), Array(4).fill(true));
    // Those of the later stages too: the plan names them and the person has them, and they are the same book.
    for (const id of ["halliday-resnick-krane-physics-2", "zemansky-heat-and-thermodynamics", "adkins-equilibrium-thermodynamics", "sears-salinger-statistical-thermodynamics", "apostol-calculus-2"]) {
      assert.deepEqual(library.filter(({ title }) => title === content.works.get(id)?.title).map((each) => [editionOfBook(each.id).split("/")[0], each.own !== null]), [[id, true]]);
    }
    // Those that no program reads are only to consult.
    assert.ok(shelvesOf(readingsOfBooks(programs), library).toConsult.every((each) => each.own !== null));
    assert.ok(shelvesOf(readingsOfBooks(programs), library).toConsult.some(({ title }) => title === "Física universitaria"));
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

  it("has a book that can take the place of a main one among those that are read, also when no stage lists it", async () => {
    const own = await contentOf(OWN);
    const optics = "hecht-optics/fifth";
    const [program] = own.programs.values();
    const main = own.activities.get("math.series")?.resources ?? [];
    assert.ok(program?.route !== undefined && main.length > 0);
    const stages = program.route.stages.map((stage) => (stage.resources === undefined ? stage : { ...stage, resources: stage.resources.filter(({ edition }) => edition !== optics) }));
    const changed: Content = { ...withActivity(own, "math.series", { resources: [...main, { edition: optics, role: "alternative" }] }), programs: new Map([[program.id, { ...program, route: { stages } }]]) };
    const { programs: some } = sessionsOf(changed);
    const all = buildLibrary(changed, some);
    assert.equal(all.find(({ id }) => id === bookIdOf(optics))?.isWritten, true);
    const { read, toConsult } = shelvesOf(readingsOfBooks(some), all);
    assert.deepEqual([read, toConsult].map((shelf) => shelf.some(({ id }) => id === bookIdOf(optics))), [true, false]);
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

  it("says where each book opens, whether it is free and in which language, and nothing when nobody knows", () => {
    const [cline, probability, king] = ["cline-variational-principles_third", "blitzstein-hwang-probability_second", "king-vibrations-and-waves_first"].map(book);
    assert.deepEqual([cline?.url, cline?.isFree, cline?.language], ["http://classicalmechanics.lib.rochester.edu/", true, "en"]);
    assert.match(probability?.terms ?? "", /en línea/);
    assert.deepEqual([king?.url, king?.isFree, king?.terms], [null, false, ""]);
    // Whether it is on the shelf of the person is another thing. One that is not certain is not.
    assert.deepEqual(["king-vibrations-and-waves_first", "cline-variational-principles_third", "adkins-equilibrium-thermodynamics_third-english", "nobody"].map((id) => isOwned(library, id)), [true, false, false, false]);
  });

  it("says which books a stage needs, also when its plan does not name them", () => {
    const [planned, second] = programs[0]?.stages ?? [];
    assert.ok(planned !== undefined && second !== undefined);
    const first = { ...planned, works: [] };
    assert.deepEqual(neededBy(first).map(({ book: id }) => id).sort(), [...new Set(readBy([{ id: "", title: "", description: "", problems: [], outside: { steps: [], problems: [] }, stages: [first] }]))].sort());
    assert.equal(neededBy(second), second.works);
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
    assert.ok(all.every((each) => (readingsOfBooks(some).get(each.id)?.uses.length ?? 0) > 0));
  });
});
