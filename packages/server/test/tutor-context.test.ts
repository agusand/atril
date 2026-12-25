import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { studyContext } from "../src/tutor-context.ts";
import { contentOf, task } from "./fixtures.ts";
import { plan, rope } from "./plan.ts";
import { evolve, files, guess, send, text, type Fields } from "./programs.ts";
import { served, type Served } from "./served.ts";
import { career, force, phase, sentIn, tutored } from "./tutor.ts";

// What the tutor is told is looked at in what the page is told that goes with the question, except its shape.

const written = (reference: string, id: number, kind: string, words: string, rest: Fields = {}) => text(reference, id, { kind, text: words, ...rest });
const session = (reference: string, detail: string, value: Fields): Fields => ({ field: "session", reference, detail, value });
const at = (service: Served, about: string, program = "career") => studyContext({ program, about }, service.service.study);

/** The plan, with what must be known at the end of a reading and of its phase. */
const withGoals = {
  ...plan,
  "program.yaml": String(plan["program.yaml"]).replace("outcome: Elegir entre fuerzas y energía, y decir qué se pierde y dónde.", "outcome: Elegir.\n          objectives: [Decidir entre fuerzas y energía.]"),
  "reading-1.yaml": `${plan["reading-1.yaml"]}objectives: [Decir qué agrega $F=ma$.]\n`,
};

describe("what the tutor is told", { timeout: 60_000 }, () => {
  it("in a reading is where it is, its book and page, what to look for and to know, and its notes and doubts", async (t) => {
    const service = await tutored(t, withGoals);
    const page = { where: "part:feynman-lectures-1/english/ch12", page: "12-3" };
    await send(service, 1,
      task("physics.what-is-a-force", "in-progress"), { field: "reading", reference: page.where, value: { status: "in-progress", page: "12-3" } },
      written(force, 1, "note", "Es de Newton."), written(force, 2, "doubt", "¿Es una definición?", { resolved: false, place: page }),
      written(force, 3, "doubt", "¿Y el peso?", { resolved: true }), written(rope, 4, "note", "De otro lugar."));
    const sent = sentIn((await service.ask("hola")).events);
    assert.equal(sent["Dónde está"]?.text, [
      "Programa: Física y Matemática", "Etapa: Volver a leer física", "Fase: Qué hace una fuerza", "Lectura: Características de la fuerza",
      "Libro y capítulo: The Feynman Lectures on Physics, Volume I (english): 12 Characteristics of force", "Página: 12-3",
      "Progreso: La lectura: en curso. The Feynman Lectures on Physics, Volume I (english): 12 Characteristics of force: en curso, página 12-3.",
    ].join("\n"));
    assert.equal(sent["Lo que tiene que saber al terminar la lectura"]?.text, "1. Decir qué agrega $F=ma$.");
    assert.equal(sent["Lo que tiene que saber al terminar la fase"]?.text, "1. Decidir entre fuerzas y energía.");
    assert.match(sent["Qué buscar"]?.text ?? "", /^1\. En cada página, .*\n2\. Hacé dos listas/);
    assert.equal(sent["Dudas de este lugar"]?.text, "1. ¿Es una definición?\n2. (Resuelta) ¿Y el peso?");
    assert.equal(sent["Notas de este lugar"]?.text, "1. Es de Newton.");
    assert.match(sent["Texto de Atril en pantalla"]?.text ?? "", /Preguntarte qué es una fuerza/);
    assert.ok(Object.values(sent).every(({ isPrivate }) => !isPrivate) && sent["Problema"] === undefined);
  });

  it("in a problem is its statement, what the person wrote, the hints that they opened and the rest as private", async (t) => {
    const service = await tutored(t, withGoals);
    await send(service, 1, written(rope, 1, "answer", "Me dio 4,34 kN."), session(rope, "hint", { hint: 1 }));
    const sent = sentIn((await service.ask("hola", { about: rope })).events);
    assert.match(sent["Dónde está"]?.text ?? "", /Fase: Qué hace una fuerza\n(?!Lectura)/);
    assert.match(sent["Problema"]?.text ?? "", /^La cuerda que frena a un escalador\n\nUn escalador de 80 kg/);
    assert.equal(sent["Lo que escribió del problema"]?.text, "1. Me dio 4,34 kN.");
    assert.equal(sent["Lo que tiene que saber al terminar la fase"]?.text, "1. Decidir entre fuerzas y energía.");
    assert.match(sent["Pistas que ya abrió"]?.text ?? "", /^1\. Dibujá tres momentos[^]*$/);
    assert.match(sent["Pistas que no abrió"]?.text ?? "", /^1\. Para el mosquetón[^]*\n2\. Con rozamiento/);
    const secret = sent["Solución, sin verificar por una persona experta"];
    assert.match(secret?.text ?? "", /^Sin rozamiento, 5,20 kN[^]*Datos en símbolos/);
    assert.deepEqual([sent["Pistas que ya abrió"]?.isPrivate, sent["Pistas que no abrió"]?.isPrivate, secret?.isPrivate], [false, true, true]);
    await send(service, 5, session(rope, "answer", { seen: true }));
    assert.equal(at(service, rope)?.problem?.isSolutionOpened, true);
  });

  it("hides again what was opened before beginning the problem again, and says which attempts are from before", async (t) => {
    const service = await served(t, plan);
    const problem = (status: string): Fields => ({ field: "problem", reference: rope, value: { status } });
    await send(service, 1, written(rope, 1, "answer", "vieja"), session(rope, "hint", { hint: 1 }), session(rope, "answer", { seen: true }), problem("done"), problem("pending"), written(rope, 2, "answer", "nueva"));
    const { problem: now, progress } = at(service, rope) ?? {};
    assert.deepEqual([now?.attempts, now?.openedHints, now?.closedHints?.length, now?.isSolutionOpened, progress],
      [["(De antes de empezarlo de nuevo) vieja", "nueva"], [], 3, false, "El problema: pendiente."]);
  });

  it("in a phase or a programme is what there is to read and how much was done, with its notes", async (t) => {
    const service = await served(t, withGoals);
    await send(service, 1, task("physics.what-is-a-force", "completed"), written(phase, 1, "note", "De la fase."), written(career, 2, "note", "Del programa."));
    const inPhase = at(service, phase);
    assert.deepEqual([inPhase?.stage, inPhase?.phase, inPhase?.phaseGoals, inPhase?.notes, inPhase?.reading], ["Volver a leer física", "Qué hace una fuerza", ["Decidir entre fuerzas y energía."], ["De la fase."], undefined]);
    assert.equal(inPhase?.progress, "Lecturas completadas: 1 de 6.");
    assert.match(inPhase?.textInView ?? "", /^Elegir\.\n\nLecturas, en orden:\n- Características de la fuerza \(completada\)\n- Ecuaciones de primer orden/);
    const inProgram = at(service, career);
    assert.deepEqual([inProgram?.programme, inProgram?.phase, inProgram?.notes, inProgram?.progress], ["Física y Matemática", undefined, ["Del programa."], "Lecturas completadas: 1 de 6."]);
    assert.match(inProgram?.textInView ?? "", /Etapas:\n1\. Volver a leer física\n2\. Campos, potenciales y Fourier$/);
  });

  it("in a phase or a programme says apart which readings are optional", async (t) => {
    const service = await served(t, { ...withGoals, "program.yaml": withGoals["program.yaml"].replace("- activity: physics.growth-and-drag", "- { activity: physics.growth-and-drag, optional: true }") });
    await send(service, 1, task("physics.what-is-a-force", "completed"));
    assert.match(at(service, phase)?.textInView ?? "", /\n- Características de la fuerza \(completada\)\n- Ecuaciones de primer orden[^\n]* \(optativa\)\n- /);
    for (const about of [phase, career]) assert.equal(at(service, about)?.progress, "Lecturas completadas: 1 de 5. Optativas: 0 de 1.");
  });

  it("in a phase of another route takes what is optional from that phase, whatever the main route says", async (t) => {
    const phaseOf = (id: string, steps: readonly Fields[]) => ({ stages: [{ id: `stage-${id}`, title: id, phases: [{ id, title: id, steps }] }] });
    const program = { ...contentOf.program("physics", []), route: phaseOf("main", [{ activity: "physics.read" }, { activity: "physics.more", optional: true }]),
      alternativeRoutes: [{ id: "short", title: "Short", ...phaseOf("other", [{ activity: "physics.read", optional: true }, { activity: "physics.more" }]) }] };
    const service = await served(t, { ...files, "programs/physics/program.yaml": program, "programs/physics/read.yaml": contentOf.activity("physics.read", { title: "Read" }), "programs/physics/more.yaml": contentOf.activity("physics.more", { title: "More" }) });
    const said = ["main", "other"].map((id) => at(service, `phase:physics/${id}`, "physics"));
    assert.deepEqual(said.map((context) => context?.textInView), ["Lecturas, en orden:\n- Read\n- More (optativa)", "Lecturas, en orden:\n- Read (optativa)\n- More"]);
    for (const context of said) assert.equal(context?.progress, "Lecturas completadas: 0 de 1. Optativas: 0 de 1.");
    // The whole programme has the marks of all its routes.
    assert.equal(at(service, "program:physics", "physics")?.progress, "Lecturas completadas: 0 de 0. Optativas: 0 de 2.");
  });

  it("in a reading that can be done with another book says which one is the main one, and what to look for in each", async (t) => {
    const service = await served(t, {
      ...files, "other.yaml": { format: 1, kind: "work", id: "other", type: "book", title: "Other", editions: [{ id: "first", contents: [{ id: "ch7", type: "chapter", number: "7" }] }] },
      "programs/physics/read.yaml": contentOf.activity("physics.read", { resources: [
        { edition: "book/first", parts: ["ch1"], attention: [{ note: "Mirá uno." }] }, { edition: "other/first", parts: ["ch7"], role: "alternative", attention: [{ note: "Mirá otro.", pages: { from: 4, to: 5 } }] },
      ] }),
    });
    const { chapter, lookFor } = at(service, "activity:physics.read", "physics") ?? {};
    assert.deepEqual([chapter, lookFor], ["Book (first): One. O, en su lugar, si va con ese libro: Other (first): 7", ["Mirá uno.", "Si va con Other (first): Páginas 4 a 5: Mirá otro."]]);
  });

  it("has what the person answered in a reading that asks, with what it asks", async (t) => {
    const service = await served(t, files);
    await send(service, 1, written(guess, 1, "prediction", "El recto."), written("activity:physics.read", 2, "note", "a"));
    const context = at(service, "activity:physics.read", "physics");
    assert.deepEqual(context?.notes, ["Predicción, a «¿Qué camino gana?»: El recto.", "a"]);
    assert.match(context?.textInView ?? "", /Lo que pregunta:\n1\. ¿Qué camino gana\?\n2\. Contalo\./);
  });

  it("has what was written under an identifier that became this one, and is nothing for a place that the programme does not have", async (t) => {
    const service = await served(t, files);
    await send(service, 1, written("activity:physics.read", 1, "note", "de antes"));
    await evolve(service, ["physics.new"], { from: "activity:physics.read", to: [["activity:physics.new", "full"]] });
    assert.deepEqual(at(service, "activity:physics.new", "physics")?.notes, ["de antes"]);
    for (const [program, about] of [["physics", "activity:physics.read"], ["physics", "activity:software.build"], ["software", "phase:physics/a"], ["none", "program:none"]] as const) {
      assert.equal(at(service, about, program), undefined);
    }
  });

  it("says where a problem of a book is when Atril does not have its words", async (t) => {
    const service = await served(t, {
      ...files, "programs/physics/read.yaml": contentOf.activity("physics.read", { exercises: ["of-book"] }),
      "of-book.yaml": { format: 1, kind: "exercise", id: "of-book", title: "Problema 7", origin: "referenced", source: { edition: "book/first", part: "ch1", locator: "Problema 1.7" } },
    });
    const { chapter, problem } = at(service, "exercise:of-book", "physics") ?? {};
    assert.deepEqual([chapter, problem?.title, problem?.statement], ["Book (first): One, Problema 1.7", "Problema 7", undefined]);
  });
});
