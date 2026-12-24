import type { CareerStage, StageKind } from "../src/study/study-session.ts";
import type { PlannedBook } from "./bibliography.ts";
import { renderInline } from "./markdown.ts";

/**
 * The documents of `docs/curriculum/<program>/`, read as data: which stages a career has, what each one is for and what it
 * reads. It is needed while the programs in `content/` have only the stages that are written; one that lists them all does
 * not need it, nor the file next to it that reads the bibliography.
 */
export interface Plan { career: readonly CareerStage[]; books: readonly PlannedBook[] }

const kinds: Readonly<Record<string, StageKind>> = { E: "trunk", D: "destination", R: "branch" };
const CODES = /\b[EDR]\d+\b/g;

/** What a code of the documents is called where the application says it: "e05", "d1", "r2". */
export const idOfCode = (code: string): string => code.toLowerCase();
export const codesIn = (text: string): string[] => [...new Set(text.match(CODES) ?? [])].map(idOfCode);
/** The cells of a row of a table, without the borders. */
export const cellsOf = (row: string): string[] => row.split("|").slice(1, -1).map((cell) => cell.trim());

/** `map` is the README, whose table has the short names of the trunk. `documents` tell each stage. */
export function careerOfPlan(map: string, documents: readonly string[]): CareerStage[] {
  const sections = documents.flatMap((text) => [...text.matchAll(/^##+ ([ED]\d+)\. (.+)\n([\s\S]*?)(?=^##+ |(?![\s\S]))/gm)]);
  const told = new Map(sections.map(([, code = "", title = "", text = ""]) => [code, { title, text }]));
  const rows = [...map.matchAll(/^\| \[(E\d+)\]\([^)]*\) (.*)$/gm)].map(([, code = "", rest = ""]) => {
    const [title = "", ...subjects] = cellsOf(`| ${rest}`);
    return { code, title, about: subjects.slice(0, 2).filter((subject) => subject !== "" && !subject.startsWith("(")).join(". "), text: told.get(code)?.text ?? "" };
  });
  const destinations = [...told].filter(([code]) => code.startsWith("D")).map(([code, { title, text }]) => ({ code, title, about: "", text }));
  const branches = documents.flatMap((text) => [...text.matchAll(/^\| (R\d+)\. .*$/gm)]).map(([row, code = ""]) => {
    const [name = "", , reading = "", , purpose = ""] = cellsOf(row);
    return { code, title: name.replace(/^R\d+\. /, ""), about: "", text: `**Propósito.** ${purpose}\n**Recorrido principal.** ${reading}\n` };
  });
  const stages = [...rows, ...destinations, ...branches];
  const threads = documents.flatMap((text) => [...text.matchAll(/^### (H\d+)\. (.+)$/gm)]).map(([, code = "", title = ""]): [string, string] => [code, title]);
  const say = wordsOf(new Map([...stages.map(({ code, title }): [string, string] => [code, title]), ...threads]));
  // The destinations can be named all at once.
  const leadsToOf = (said: string): string[] => [...new Set([...codesIn(said), ...(/todos los destinos/i.test(said) ? destinations.map(({ code }) => idOfCode(code)) : [])])];
  return stages.map(({ code, title, about, text }) => ({
    id: idOfCode(code), kind: kinds[code.charAt(0)] ?? "trunk", number: Number(code.slice(1)), title, about,
    purpose: say(fieldOf(text, "Propósito"), true), why: say(fieldOf(text, "Por qué va acá")),
    leadsTo: leadsToOf(fieldOf(text, "Qué habilita") || fieldOf(text, "Habilita")),
    reading: readingOf(text).map((row) => ({ ...row, what: say(row.what), why: say(row.why) })),
  }));
}

/** What follows a name in bold: "**Propósito.** …" in the trunk, "- **Propósito:** …" in the destinations. */
function fieldOf(text: string, name: string): string {
  return new RegExp(`^(?:- )?\\*\\*${name}[.:]\\*\\* (.+)$`, "m").exec(text)?.[1]?.trim() ?? "";
}

/** The table of what is read, in order. Where there is only a sentence, that one. */
function readingOf(text: string): { book: string; what: string; why: string; isChecked: boolean }[] {
  const rows = [...text.matchAll(/^\| \d+ \|.*$/gm)].map(([row]) => cellsOf(row));
  if (rows.length > 0) return rows.map(([, book = "", what = "", why = "", index = ""]) => ({ book: plain(book).replace(/\.$/, ""), what, why, isChecked: /^A\b/.test(index) && !/\b[BN]\b/.test(index) }));
  // "1) this; 2) that".
  const pieces = fieldOf(text, "Recorrido principal").split(/;?\s*\b\d\) /).filter((piece) => piece !== "");
  return pieces.map((piece) => ({
    book: "", why: "", isChecked: /índice A\b/.test(piece),
    // What ends in a colon announces a table that is not given here.
    what: piece.replace(/ \(índice A\)/, "").replace("índice A; ", "").replace(/índice [BN]\b/, "numeración sin confirmar").replace(/\. [^.]*:$/, "."),
  }));
}

const plain = (text: string): string => text.replaceAll("*", "");
const list = new Intl.ListFormat("es", { type: "conjunction" });

/** The documents name the stages by a code and send to other documents. The person has neither. */
function wordsOf(titles: ReadonlyMap<string, string>): (text: string, isSentence?: boolean) => string {
  const name = (code: string): string => (code.startsWith("R") ? `la rama «${titles.get(code) ?? code}»` : `«${titles.get(code) ?? code}»`);
  return (text, isSentence = false) => {
    const said = text
      .replace(/\s*\(\[(?:decisi[oó]n|pendientes)[^\]]*\]\([^)]*\)\)/gi, "")
      // Several stages of the trunk in a row are said once.
      .replace(/(\(?)\bE(\d+)((?:(?:, | y | o |–)E\d+)*)/g, (_, open: string, first: string, rest: string) => {
        const numbers = [first, ...[...rest.matchAll(/E(\d+)/g)].map(([, number = ""]) => number)].map(Number);
        const together = rest.includes("–") ? numbers.join(" a ") : list.format(numbers.map(String));
        return open + (open === "" ? (numbers.length > 1 ? "las " : "la ") : "") + (numbers.length > 1 ? "etapas " : "etapa ") + together;
      })
      .replace(/(\(?)\b([DRH]\d+)\b/g, (_, open: string, code: string) => open + (open === "" ? name(code) : name(code).replace(/^la /, "")));
    return renderInline(said).replace(/^\p{Ll}/u, (letter) => letter.toUpperCase()).replace(/(?<=[\p{L})])$/u, isSentence ? "." : "");
  };
}
