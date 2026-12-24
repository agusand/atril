import { appendFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { ContentStore } from "./content-store.ts";
import { endOf, orUndefined, withPersonal } from "./copies.ts";
import { orCopyFailed } from "./files.ts";
import { askerOf, isAsked, nameIn } from "./journal-rows.ts";
import { MIGRATIONS } from "./personal-schema.ts";
import { PersonalStore, type Opening, type TextTimes } from "./personal-store.ts";
import { StorageError } from "./storage.ts";
import {
  judgedDetails,
  type JournalEntry, type PlaceValue, type Recorded, type RecordedWriting, type SessionState, type StudyState, type Title, type Wording, type WritingState,
} from "./study-state.ts";

// Everything the learner recorded, as text that can be read without this application or its content. It depends on the personal database.
// From the content it only takes, if it is there, what the questions say now, to put it next to what they said when they were answered,
// and which identifiers they had.

const CHANGES_AT_ONCE = 1000;

const statusNames: Readonly<Record<StudyState["value"]["status"], string>> = {
  pending: "pendiente", "in-progress": "en curso", "partially-completed": "completada en parte", completed: "completada", skipped: "omitida",
  "partially-read": "leído en parte", read: "leído", understood: "comprendido", "needs-review": "para repasar", postponed: "para más adelante", done: "hecho",
};
const kindNames: Readonly<Record<WritingState["value"]["kind"], string>> = {
  prediction: "Predicción", answer: "Respuesta", explanation: "Explicación", doubt: "Duda", note: "Nota",
};
const actNames: Readonly<Record<NonNullable<Extract<SessionState, { detail: "act" }>["value"]>["act"], string>> = {
  begin: "empezar", recall: "recordar", try: "intentar", read: "leer", rebuild: "reconstruir", compare: "comparar", discuss: "conversar",
  later: "volver después", finish: "terminar",
};
const sections: readonly { title: string; field: StudyState["field"] }[] = [
  { title: "Actividades", field: "activity" }, { title: "Lecturas", field: "reading" }, { title: "Conceptos", field: "understanding" },
  { title: "Problemas", field: "problem" },
];


/** Writes the export in a new folder. */
export function exportStudy({ dataDirectory, folder: typed }: { dataDirectory: string; folder: string }): void {
  // Without a separator at the end, so that the partial one is next to it.
  const folder = resolve(typed);
  if (existsSync(folder) && (!statSync(folder).isDirectory() || readdirSync(folder).length > 0)) {
    throw new StorageError("already-exists", `${folder} already has something. Choose a new folder.`);
  }
  const partial = `${folder}.partial`;
  if (existsSync(partial)) throw new StorageError("already-exists", `${partial} already exists. Delete it or choose another folder.`);
  orCopyFailed(folder, () => {
    // Reading a copy does not make the service wait, and nothing changes meanwhile.
    const copy = join(partial, "personal.db");
    const personalFile = join(dataDirectory, "personal.db");
    try {
      withPersonal(personalFile, { recover: true }, (database) => {
        if (database.version() < MIGRATIONS.length) {
          throw new StorageError("failed", `${personalFile} was written by an earlier version. Open the study once to bring it up to date.`);
        }
        mkdirSync(partial, { recursive: true });
        database.copyTo(copy);
      });
      const total = withPersonal(copy, {}, (database) => endOf(database)?.seq ?? 0);
      const content = contentIn(dataDirectory);
      const personal = PersonalStore.open(copy, Date.now);
      try {
        writeExport(personal, content, total, partial);
      } finally {
        personal.close();
        content?.close();
      }
      rmSync(copy);
      if (existsSync(folder)) rmdirSync(folder);
      renameSync(partial, folder);
    } finally {
      rmSync(partial, { recursive: true, force: true });
    }
  });
}

/** Undefined when it is missing or cannot be read: what the learner recorded can be exported without it. */
function contentIn(dataDirectory: string): ContentStore | undefined {
  const file = join(dataDirectory, "content.db");
  if (!existsSync(file)) return undefined;
  try {
    return ContentStore.open(file, "");
  } catch (error) {
    if (error instanceof StorageError) return undefined;
    throw error;
  }
}

function writeExport(personal: PersonalStore, content: ContentStore | undefined, total: number, folder: string): void {
  let last: JournalEntry | undefined;
  const history = join(folder, "historial.jsonl");
  writeFileSync(history, "");
  // Changes are numbered from 1 without gaps, and the history gives the newest first.
  for (let done = 0; done < total; done += CHANGES_AT_ONCE) {
    const limit = Math.min(CHANGES_AT_ONCE, total - done);
    const page = personal.history({ before: done + limit + 1, limit }).reverse();
    appendFileSync(history, page.map((entry) => `${JSON.stringify(readable(entry))}\n`).join(""));
    last = page.at(-1);
  }
  writeFileSync(join(folder, "progreso.md"), progress(personal));
  writeFileSync(join(folder, "escritos.md"), writings(personal, content));
  writeFileSync(join(folder, "LEEME.md"), guide(total, last));
}

function readable(entry: JournalEntry): object {
  const { title, occurredAt, utcOffset, receivedAt, reference } = entry;
  return { ...entry, title: title ?? reference, occurredAt: isoTime(occurredAt, utcOffset), receivedAt: new Date(receivedAt).toISOString() };
}

function progress(personal: PersonalStore): string {
  const references = personal.references().sort();
  const states = personal.statesOf(references);
  const parts = sections.flatMap(({ title, field }) => {
    const lines = states.filter(({ state }) => state.field === field).map(stateLine);
    // Not every program has problems.
    if (field === "problem" && lines.length === 0) return [];
    return [`## ${title}\n\n${lines.join("\n") || "Nada anotado."}\n`];
  });
  const decisions = personal.decisions().map((record) => {
    const { state: { reference, successor, value }, titles } = record;
    const where = successor === null ? "nada, porque se retiró" : `**${titleOf(titles, successor)}** \`${successor}\``;
    return `- **${titleOf(titles, reference)}**: lo anotado ${value.decision === "accepted" ? "vale" : "no vale"} para ${where} (${timeOf(record)}). \`${reference}\``;
  });
  const [answers, hints] = [openingsOf(personal, "answer"), openingsOf(personal, "hint")];
  const restarts = new Map(personal.restarts().map(({ state, occurredAt }) => [state.reference, occurredAt]));
  const sessions = references.flatMap((reference) => {
    // How it went before beginning again belongs to another time, and that an answer was seen does not.
    const restart = restarts.get(askerOf(reference) ?? reference) ?? 0;
    const details = judgedDetails.flatMap((detail) => personal.sessionsOf([reference], detail)).filter(({ occurredAt }) => occurredAt > restart);
    const firstHints = [...Map.groupBy(hints.get(reference) ?? [], ({ state }) => JSON.stringify(state.value)).values()].flatMap((same) => same.slice(0, 1));
    return [...details, ...firstHints, ...answers.get(reference)?.slice(0, 1) ?? []];
  }).flatMap((record) => {
    const { state, titles } = record;
    const said = sayDetail(state, titles);
    return said === undefined ? [] : [`- **${titleOf(titles, state.reference)}**: ${said} (${timeOf(record)}). \`${state.reference}\``];
  });
  return [`# Progreso\n`, ...parts, `## Sesiones\n\n${sessions.join("\n") || "Nada anotado."}\n`, `## Decisiones sobre lo que cambió de identificador\n\n${decisions.join("\n") || "Ninguna."}\n`].join("\n");
}

function stateLine(record: Recorded<StudyState>): string {
  const { state: { reference, value }, titles } = record;
  const page = "page" in value && value.page !== undefined ? `, página ${value.page}` : "";
  return `- **${titleOf(titles, reference)}**: ${statusNames[value.status]}${page} (${timeOf(record)}). \`${reference}\``;
}

/** Undefined when it was taken away. */
function sayDetail(state: SessionState, titles: readonly Title[]): string | undefined {
  if (state.value === null) return undefined;
  switch (state.detail) {
    case "act": return `en el momento de ${actNames[state.value.act]}`;
    case "place": return `voy por ${sayPlace(state.value, titles)}`;
    case "outcome": return state.value.outcome === "understood" ? "lo entendí" : "quiero repasarlo";
    case "recall": return state.value.remembered ? "lo recordé" : "no lo recordé";
    case "practice": return state.value.way === "aloud" ? "lo dije en voz alta" : "lo hice en papel";
    case "answer": return `vi ${answerName(state.reference)}`;
    case "hint": return `abrí la pista ${state.value.hint}`;
  }
}

function answerName(reference: string): string {
  return reference.startsWith("exercise:") ? "la solución" : "la respuesta";
}

function sayPlace({ where, page, passage }: PlaceValue, titles: readonly Title[]): string {
  return [titleOf(titles, where), ...(page === undefined ? [] : [`página ${page}`]), ...(passage === undefined ? [] : [`«${passage}»`])].join(", ");
}

/** The times that each answer, or the hints of each problem, were opened, the first one first, or none if that was taken away. */
function openingsOf(personal: PersonalStore, detail: "answer" | "hint"): ReadonlyMap<string, readonly Opening[]> {
  const groups = Map.groupBy(personal.openings().filter(({ state }) => state.detail === detail), ({ state }) => state.reference);
  return new Map([...groups].map(([reference, all]) => [reference, all.filter(({ state }) => state.value !== null)]));
}

/** What these typed references are called now. Nothing when the content is missing or cannot be read. */
function titlesIn(content: ContentStore | undefined, references: readonly string[]): readonly Title[] {
  return orUndefined(() => [...content?.titlesOf(references) ?? []].map(([reference, title]) => ({ reference, title }))) ?? [];
}

function writings(personal: PersonalStore, content: ContentStore | undefined): string {
  const texts = personal.writingsOf(personal.referencesWithTexts());
  const answering = texts.filter(({ state }) => isAsked(state.reference)).map(({ changeId }) => changeId);
  const wordings = personal.wordingsOf(answering);
  const times = personal.timesOf(answering);
  const answers = openingsOf(personal, "answer");
  const lineage = orUndefined(() => (content?.isAvailable() ? content.lineage() : undefined));
  const groups = [...Map.groupBy(texts, ({ state }) => state.reference)].map(([reference, group]) => {
    const now = titlesIn(content, [reference, askerOf(reference) ?? reference]);
    // Without the content, or if it no longer has it, what was in view the last time.
    const titles = now.some((title) => title.reference === reference) ? now : personal.lastTitles(reference)?.titles ?? [];
    const asked = titles.find((title) => title.reference === reference)?.title;
    // The heading has only the name of a problem, which is its first line.
    const statement = reference.startsWith("exercise:") ? (asked ?? "").split("\n").slice(1).join("\n").trim() : "";
    // Versions of a text come from the same first change.
    const versions = Map.groupBy(group, ({ firstSource }) => firstSource);
    const ancestors = orUndefined(() => lineage?.ancestorsOf(reference));
    const older = ancestors?.flatMap((old) => answers.get(old) ?? []);
    const says = statement === "" ? [] : [`Lo que dice el problema: «${inOneLine(statement)}»\n`];
    return [`## ${titleOf(titles, reference)}\n\n\`${reference}\`\n`, ...says, ...group.map((text) => {
      const written = times.get(text.changeId);
      const answer = answerSeen(text, written, answers.get(reference) ?? []);
      // Under another identifier it could be the same answer, or not.
      const isSure = answer !== undefined && older !== undefined && !older.some(({ occurredAt }) => occurredAt < answer.occurredAt);
      const order = written === undefined || !isSure ? [] : [`${sayOrder(written, answer.occurredAt, answerName(reference))} La vi por primera vez el ${timeOf(answer)}.\n`];
      return writing(text, versions.get(text.firstSource) ?? [], saysOtherwise(wordings.get(text.changeId) ?? [], asked), order);
    })].join("\n");
  });
  return ["# Escritos\n", ...(groups.length === 0 ? ["Nada escrito.\n"] : groups)].join("\n");
}

/** Nothing when the question always said what it says now. */
function saysOtherwise(wordings: readonly Wording[], now: string | undefined): readonly Wording[] {
  return wordings.every(({ title, isSure }) => isSure && title === now) ? [] : wordings;
}

/** The first time that the answer of the question under which a text was written was opened. Undefined when that is not known. */
function answerSeen({ state: { reference }, titles }: RecordedWriting, written: TextTimes | undefined, openings: readonly Opening[]): Opening | undefined {
  const askedIn = (called: readonly Title[]) => called.find((title) => title.reference === reference)?.title;
  if (written === undefined || written.asked === null || written.asked !== askedIn(titles)) return undefined;
  // One of which it is not known what it asked could be the first.
  const first = openings.find((opening) => !opening.isTitleSure || askedIn(opening.titles) === written.asked);
  return first?.isTitleSure ? first : undefined;
}

function sayOrder({ begun, changed }: TextTimes, seen: number, answer: string): string {
  if (changed < seen) return `Lo escribí antes de ver ${answer}.`;
  if (begun === null) return `Lo cambié después de ver ${answer}.`;
  return begun < seen ? `Lo empecé antes de ver ${answer} y lo cambié después.` : `Lo escribí después de ver ${answer}.`;
}

function writing(text: RecordedWriting, versions: readonly RecordedWriting[], asked: readonly Wording[], order: readonly string[]): string {
  const { state: { reference, value }, titles } = text;
  const isProblem = reference.startsWith("exercise:");
  const kind = isProblem && value.kind === "answer" ? "Lo que me salió, o dónde me trabé" : kindNames[value.kind];
  const which = versions.length < 2 ? "" : ` (versión ${versions.indexOf(text) + 1} de ${versions.length})`;
  const heading = `### ${kind}${value.kind === "doubt" && value.resolved ? " resuelta" : ""}, ${timeOf(text)}${which}\n`;
  const where = value.place === undefined ? [] : [`${sayPlace(value.place, titles)}.\n`];
  const lines = asked.map((wording, index) =>
    `- ${index === 0 ? "Cuando lo escribí" : `Desde el ${timeOf(wording)}`}: «${inOneLine(wording.title)}»${wording.isSure ? "" : " (no es seguro)"}`);
  const question = asked.length === 0 ? [] : [`Lo que decía ${isProblem ? "el problema" : "la pregunta"}:\n\n${lines.join("\n")}\n`];
  // As a quotation, so that a heading in the text of the learner is not taken for one of this file.
  const quoted = value.text.split(/\r?\n/).map((line) => (line === "" ? ">" : `> ${line}`)).join("\n");
  return [heading, ...where, ...question, ...order, `${quoted}\n`].join("\n");
}

function guide(total: number, last: JournalEntry | undefined): string {
  const until = last === undefined ? "Todavía no hay cambios." : `Son ${total} cambios, guardados hasta el ${new Date(last.receivedAt).toISOString()}.`;
  return `# Lo que estudié

Estos archivos se leen con cualquier editor de texto. ${until}

Las fechas son las del lugar donde estaba. Terminan con la diferencia de mi reloj con la hora universal, como \`-03:00\`. Las que dicen \`UTC\`, o
terminan en \`Z\`, están en hora universal: el dispositivo no dijo su diferencia, o es una hora de la computadora que las guardó.

- \`progreso.md\`: el estado de cada actividad, lectura y concepto, y cómo fue cada sesión, con la fecha en que lo anoté.
  Lo de una actividad que empecé de nuevo está desde esa vez, y lo de antes, en el historial.
- \`escritos.md\`: mis notas, predicciones, respuestas, explicaciones y dudas. Son Markdown, con las fórmulas en TeX entre \`$\`.
- \`historial.jsonl\`: todos los cambios, también los deshechos y lo que borré. Cada línea es un objeto JSON.

Leer, terminar una actividad, cómo me fue en ella y comprender un concepto se anotan por separado: ninguna de esas cosas implica otra.
Un problema \`hecho\` es que lo hice, no que esté bien: cómo me fue está aparte.

Al lado de cada título está su identificador en el contenido, como \`part:obra/edición/capítulo\`. El título es el que tenía cuando lo
anoté. Lo que se pregunta es su propio título, después del de su actividad. En \`escritos.md\`, arriba de cada grupo está lo que la pregunta dice
ahora y, si decía otra cosa cuando escribí, también eso. «No es seguro» es que no se sabe si yo tenía esas palabras a la vista.

En cada texto dice si lo escribí antes o después de ver la respuesta, sólo si quedó anotado que la abrí y la pregunta decía lo mismo.
Si no dice nada, no se sabe.

## Campos del historial

| Campo | Dice |
| --- | --- |
| \`seq\` | Orden en que se guardó |
| \`changeId\`, \`deviceId\` | Identificadores del cambio y del dispositivo |
| \`occurredAt\`, \`receivedAt\` | Cuándo lo hice, en mi hora, y cuándo se guardó, en hora universal |
| \`utcOffset\` | Cuántos minutos estaba mi reloj adelante de la hora universal. \`null\` es que no se sabe |
| \`contentFingerprint\` | Qué versión del contenido tenía a la vista |
| \`undoes\` | El \`changeId\` del cambio que deshace |
| \`field\` | De qué es: \`activity\`, \`reading\`, \`understanding\` (concepto), \`problem\` (problema en papel), \`session\` (cómo fue una sesión), \`writing\` (texto) o \`succession\` (decisión sobre un identificador viejo) |
| \`reference\`, \`title\` | Sobre qué es, y cómo se llamaba o qué preguntaba entonces |
| \`isTitleSure\` | Si eso era lo que yo tenía a la vista, y no sólo lo que había cuando se guardó |
| \`successor\`, \`writing\`, \`detail\` | El identificador nuevo, en una decisión; el del texto, en un escrito; qué se anota, en una sesión |
| \`basedOn\`, \`apartFrom\` | En un escrito: el cambio que lo había dejado como yo lo veía, y de qué texto es otra versión, si se guardó aparte |
| \`oldValue\`, \`newValue\` | Qué decía antes y qué dice después. \`null\` es que no había nada, o que lo borré o lo quité |
`;
}

function titleOf(titles: readonly Title[], reference: string): string {
  return inOneLine(nameIn(titles, reference) ?? reference);
}

/** A question can have several lines. */
const inOneLine = (text: string): string => text.replace(/\s+/g, " ");

/** In the clock of the learner, or in UTC when it is not known. */
function isoTime(time: number, utcOffset: number | null): string {
  const local = new Date(time + (utcOffset ?? 0) * 60_000).toISOString();
  return utcOffset === null ? local : local.replace("Z", sayOffset(utcOffset));
}

function sayOffset(minutes: number): string {
  const [hours, rest] = [Math.floor(Math.abs(minutes) / 60), Math.abs(minutes) % 60].map((part) => String(part).padStart(2, "0"));
  return `${minutes < 0 ? "-" : "+"}${hours}:${rest}`;
}

/** `2026-12-24 22:30 -03:00` */
function timeOf({ occurredAt, utcOffset }: { occurredAt: number; utcOffset: number | null }): string {
  const [day = "", time = ""] = isoTime(occurredAt, utcOffset).split("T");
  return `${day} ${time.slice(0, "22:30".length)} ${utcOffset === null ? "UTC" : sayOffset(utcOffset)}`;
}
