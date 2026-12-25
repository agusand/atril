import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { engineMessage } from "../src/engine-message.ts";
import type { Message, TutorMessage } from "../src/conversation.ts";

const fields = { id: "1", conversation: "c", about: "activity:a", at: 0 };
const person = (text: string): Message => ({ ...fields, by: "person", text });
const tutor = (text: string, ending: TutorMessage["ending"] = "complete"): Message =>
  ({ ...fields, by: "tutor", answers: "q", text, ending, attempts: [], model: "m" });

describe("what goes with a question", () => {
  it("has everything that is on the screen, each thing with its name", () => {
    const { text } = engineMessage({
      programme: "Física y Matemática", stage: "Etapa 1", phase: "Oscilaciones", reading: "Leyes de Newton", chapter: "Feynman I, 12", page: "12-3",
      progress: "Leyendo", lookFor: ["Qué es una ley"], readingGoals: ["Decir qué afirma F = ma"], phaseGoals: ["Explicar por qué se mueven las cosas"], notes: ["F = μN es un ajuste"], doubts: ["¿Es una definición?"],
      textInView: "Un texto nuestro",
      problem: {
        title: "La cuerda", statement: "Un escalador de 80 kg", attempts: ["Me da 4,34 kN"], openedHints: ["Mirá la energía"], closedHints: ["El peso sigue"],
        solution: "5,2 kN",
      },
    }, [], "¿Está bien?");
    assert.equal(text.slice(text.indexOf("<dato")), [
      '<dato nombre="Dónde está">\nPrograma: Física y Matemática\nEtapa: Etapa 1\nFase: Oscilaciones\nLectura: Leyes de Newton\nLibro y capítulo: Feynman I, 12\nPágina: 12-3\nProgreso: Leyendo\n</dato>',
      '<dato nombre="Problema">\nLa cuerda\n\nUn escalador de 80 kg\n</dato>',
      '<dato nombre="Lo que escribió del problema">\n1. Me da 4,34 kN\n</dato>',
      '<dato nombre="Lo que tiene que saber al terminar la lectura">\n1. Decir qué afirma F = ma\n</dato>',
      '<dato nombre="Lo que tiene que saber al terminar la fase">\n1. Explicar por qué se mueven las cosas\n</dato>',
      '<dato nombre="Qué buscar">\n1. Qué es una ley\n</dato>',
      '<dato nombre="Dudas de este lugar">\n1. ¿Es una definición?\n</dato>',
      '<dato nombre="Notas de este lugar">\n1. F = μN es un ajuste\n</dato>',
      '<dato nombre="Pistas que ya abrió">\n1. Mirá la energía\n</dato>',
      '<dato nombre="Pistas que no abrió" privado="sí">\n1. El peso sigue\n</dato>',
      '<dato nombre="Solución, sin verificar por una persona experta" privado="sí">\n5,2 kN\n</dato>',
      '<dato nombre="Texto de Atril en pantalla">\nUn texto nuestro\n</dato>',
      "<pregunta>\n¿Está bien?\n</pregunta>",
    ].join("\n\n"));
  });

  it("leaves out what there is not, and says when a statement is only in the book", () => {
    const { parts } = engineMessage({ programme: "P", notes: [], problem: { title: "Problema 3" } }, [], "x");
    assert.deepEqual(parts.map(({ name }) => name), ["Dónde está", "Problema"]);
    assert.match(parts[1]?.text ?? "", /^Problema 3\n\n\(El enunciado está en el libro/);
  });

  it("can be shown exactly as it is sent, and is private only while the person did not open it", () => {
    const problem = { title: "P", closedHints: ["b"], solution: "s" };
    const { text, parts } = engineMessage({ programme: "P", notes: ["mail@casa <b>x</b>"], problem }, [], "x");
    for (const part of parts) assert.ok(text.includes(`\n${part.text}\n</dato>`), part.name);
    const closed = parts.filter((part) => part.isPrivate).map(({ name }) => name);
    assert.deepEqual(closed, ["Pistas que no abrió", "Solución, sin verificar por una persona experta"]);
    const opened = engineMessage({ programme: "P", problem: { title: "P", solution: "s", isSolutionOpened: true } }, [], "x").parts.at(-1);
    assert.deepEqual([opened?.name, opened?.isPrivate], ["Solución, sin verificar por una persona experta", false]);
  });

  it("has a limit of size, keeps first what matters most, and says what it cut", () => {
    const long = "a".repeat(30_000);
    const problem = { title: "T", statement: "corto", attempts: [long], solution: long };
    const { text, parts } = engineMessage({ programme: "P", notes: [long], doubts: [long], textInView: long, problem }, [], "x");
    assert.ok(text.length < 42_000, String(text.length));
    assert.deepEqual(parts.map(({ name, isCut }) => [name, isCut]), [
      ["Dónde está", false], ["Problema", false], ["Lo que escribió del problema", true], ["Dudas de este lugar", true],
      ["Notas de este lugar", true], ["Solución, sin verificar por una persona experta", true], ["Texto de Atril en pantalla", true],
    ]);
  });

  it("has the conversation with how each answer ended, and of a long one its end", () => {
    const earlier = [person("a"), tutor("b"), person("c"), tutor("d", "cancelled"), tutor("e", "too-slow")];
    const conversation = engineMessage({ programme: "P" }, earlier, "x").parts.at(-1);
    assert.equal(conversation?.text, "Persona: a\n\nTutor: b\n\nPersona: c\n\nTutor (la persona lo cortó): d\n\nTutor (se cortó por una falla): e");
    const long = engineMessage({ programme: "P" }, [person("primero"), tutor("a".repeat(30_000)), person("último")], "x").parts.at(-1);
    assert.ok(long?.isCut === true && long.text.length < 24_100 && long.text.endsWith("último") && !long.text.includes("primero"));
  });

  it("leaves formulas as they are, with another sign that also reads \"less than\"", () => {
    const { text } = engineMessage({ programme: "P" }, [], "$a<b$ y $c > d$ y $\\frac{1}{2}$");
    assert.ok(text.includes("$a＜b$ y $c > d$ y $\\frac{1}{2}$"), text);
  });
});
