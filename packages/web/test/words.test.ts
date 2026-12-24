import assert from "node:assert/strict";
import { before, it } from "node:test";
import type { Content } from "academic-content";
import { labelOfPlace, nameOfPlace, toRead } from "../src/shell/places.ts";
import { placesOf } from "../src/study/session-state.ts";
import { texts } from "../src/texts.ts";
import { contentOf, get, sessionsOf, withActivity } from "./repository.ts";

let content: Content;
before(async () => { content = await contentOf("content"); });

it("the way on names a book only when there is one", () => {
  const said = (["book", "text", null] as const).map((reading) => [texts.go("intentar", reading), texts.go("reconstruir", reading)]);
  assert.deepEqual(said, [
    ["Probar antes de leer", "Cerré el libro"], ["Probar antes de leer", "Tapar el texto"], ["Probar primero", "Hacerlo sin mirar"],
  ]);
  assert.deepEqual([texts.go("leer", "book"), texts.go("leer", "text")], ["Abrir el libro", "Leer el texto"]);
});

it("the day when something was written is the one of the person, and the day of a check is the one that it says", (t) => {
  const { TZ } = process.env;
  t.after(() => { if (TZ === undefined) delete process.env["TZ"]; else process.env["TZ"] = TZ; });
  process.env["TZ"] = "America/Argentina/Buenos_Aires";
  const night = Date.parse("2026-12-25T01:30:00.000Z");
  assert.deepEqual([texts.hand.writtenOn(night, null), texts.hand.verified("2026-12-24")], ["24 de diciembre de 2026", "Comprobado el 24 de diciembre de 2026"]);
  // Written in Buenos Aires and in Kathmandu, and read in another place.
  process.env["TZ"] = "Asia/Tokyo";
  assert.deepEqual([-180, 345].map((utcOffset) => texts.hand.writtenOn(night, utcOffset)), ["24 de diciembre de 2026", "25 de diciembre de 2026"]);
  assert.equal(texts.saving.reworded.on(night, -180, false), "Cuando lo escribiste, el 24 de diciembre de 2026, la pregunta quizá decía:");
});

it("a length agrees with its unit", () => {
  const said = (["minutes", "lines", "words", "pages"] as const).map((unit) => [texts.length({ amount: 1, unit }), texts.length({ amount: 2, unit })]);
  assert.deepEqual(said, [
    ["Con un minuto alcanza", "Con dos minutos alcanza"], ["Con un renglón alcanza", "Con dos renglones alcanza"],
    ["Con una palabra alcanza", "Con dos palabras alcanza"], ["Con una página alcanza", "Con dos páginas alcanza"],
  ]);
  assert.deepEqual([1, 3].map(texts.reconstruir.speak), ["Decirlo en voz alta, un minuto", "Decirlo en voz alta, tres minutos"]);
});

it("an error of a single printing says which one", () => {
  const said = (from: number | null, to: number | null): string =>
    texts.leer.remark({ kind: "errata", from: 0, to: 0, html: "", section: null, says: null, printings: { from, to } });
  assert.deepEqual([said(null, 1), said(1, 1), said(3, 3), said(1, 5), said(2, 5)], [
    "Hay un error, si es la primera impresión", "Hay un error, si es la primera impresión", "Hay un error, si es la 3.ª impresión",
    "Hay un error, si es una de las primeras cinco impresiones", "Hay un error, impresiones 2 a 5",
  ]);
});

it("a piece of a text is called as its author wrote it, not as it is drawn", () => {
  const id = "variational.noether-theorem";
  const instructions = "### El principio de d'Alembert\n\na\n\n### La ecuación de $q_j$\n\nb";
  const session = get(sessionsOf(withActivity(content, id, { instructions, prompts: [] })).sessions, id);
  const [first = "", second = ""] = placesOf(session);
  assert.deepEqual([first, second], ["El principio de d'Alembert", "La ecuación de $q_j$"]);
  assert.deepEqual([nameOfPlace(session, first), labelOfPlace(session, first)], ["«El principio de d'Alembert»", "El principio de d'Alembert"]);
  assert.match(session.reading?.kind === "text" ? session.reading.passages[1]?.title ?? "" : "", /class="katex"/);
});

it("what there is to read names its pages only when it has them", async () => {
  const say = (sessions: ReturnType<typeof sessionsOf>["sessions"], id: string): string => {
    const { reading } = get(sessions, id);
    assert.ok(reading?.kind === "book");
    return toRead(reading, 0);
  };
  const { sessions } = sessionsOf(content);
  assert.equal(say(sessions, "variational.euler-equation"), "secciones 4 y 6 a 8, págs. 14 a 31");
  const { sessions: others } = sessionsOf(await contentOf("packages/academic-content/examples"));
  // It is a chapter, and it is called so.
  assert.equal(say(others, "physics.gravitation-reading"), "capítulo 7");
  assert.equal(say(others, "software.yaml-pipeline-analysis"),
    "secciones dist/public-api.js, dist/parse/lexer.js, dist/parse/parser.js, dist/compose/composer.js y dist/compose/compose-doc.js");
});
