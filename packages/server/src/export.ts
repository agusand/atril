import { appendFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { checkTitles, endOf, mainFolder, titlesOf, withPersonal } from "./copies.ts";
import { orCopyFailed } from "./files.ts";
import { MIGRATIONS } from "./personal-schema.ts";
import { PersonalStore } from "./personal-store.ts";
import { StorageError } from "./storage.ts";
import type { JournalEntry, Recorded, StudyState, WritingState } from "./study-state.ts";

// Everything the learner recorded, as text that can be read without this application or its content. It depends only on the
// personal database: the same data always gives the same bytes.

const CHANGES_AT_ONCE = 1000;

const statusNames: Readonly<Record<StudyState["value"]["status"], string>> = {
  pending: "pendiente", "in-progress": "en curso", "partially-completed": "completada en parte", completed: "completada", skipped: "omitida",
  "partially-read": "leído en parte", read: "leído", understood: "comprendido", "needs-review": "para repasar",
};
const kindNames: Readonly<Record<WritingState["value"]["kind"], string>> = {
  prediction: "Predicción", answer: "Respuesta", explanation: "Explicación", doubt: "Duda",
};
const sections: readonly { title: string; field: StudyState["field"] }[] = [
  { title: "Actividades", field: "activity" }, { title: "Lecturas", field: "reading" }, { title: "Conceptos", field: "understanding" },
];

type TitleOf = (reference: string) => string;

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
        checkTitles(database, mainFolder(personalFile));
        mkdirSync(partial, { recursive: true });
        database.copyTo(copy);
      });
      const { titles, total } = withPersonal(copy, {}, (database) => ({ titles: titlesOf(database), total: endOf(database)?.seq ?? 0 }));
      const personal = PersonalStore.open(copy, Date.now);
      try {
        writeExport(personal, titles, total, partial);
      } finally {
        personal.close();
      }
      rmSync(copy);
      if (existsSync(folder)) rmdirSync(folder);
      renameSync(partial, folder);
    } finally {
      rmSync(partial, { recursive: true, force: true });
    }
  });
}

function writeExport(personal: PersonalStore, titles: ReadonlyMap<string, string>, total: number, folder: string): void {
  // The title of a prompt or a question is its whole wording, which can have several lines.
  const titleOf: TitleOf = (reference) => (titles.get(reference) ?? reference).replace(/\s+/g, " ");
  let last: JournalEntry | undefined;
  const history = join(folder, "historial.jsonl");
  writeFileSync(history, "");
  // Changes are numbered from 1 without gaps, and the history gives the newest first.
  for (let done = 0; done < total; done += CHANGES_AT_ONCE) {
    const limit = Math.min(CHANGES_AT_ONCE, total - done);
    const page = personal.history({ before: done + limit + 1, limit }).reverse();
    appendFileSync(history, page.map((entry) => `${JSON.stringify(readable(entry, titleOf))}\n`).join(""));
    last = page.at(-1);
  }
  writeFileSync(join(folder, "progreso.md"), progress(personal, titleOf));
  writeFileSync(join(folder, "escritos.md"), writings(personal.writingsOf(personal.referencesWithTexts()), titleOf));
  writeFileSync(join(folder, "LEEME.md"), guide(total, last));
}

function readable(entry: JournalEntry, titleOf: TitleOf): object {
  return { ...entry, title: titleOf(entry.reference), occurredAt: isoTime(entry.occurredAt), receivedAt: isoTime(entry.receivedAt) };
}

function progress(personal: PersonalStore, titleOf: TitleOf): string {
  const states = personal.statesOf(personal.references());
  const parts = sections.map(({ title, field }) => {
    const lines = states.filter(({ state }) => state.field === field).map((record) => stateLine(record, titleOf));
    return `## ${title}\n\n${lines.join("\n") || "Nada anotado."}\n`;
  });
  const decisions = personal.decisions().map(({ state: { reference, successor, value }, occurredAt }) =>
    `- **${titleOf(reference)}**: lo anotado ${value.decision === "accepted" ? "vale" : "no vale"} para ${
      successor === null ? "nada, porque se retiró" : `**${titleOf(successor)}** \`${successor}\``} (${day(occurredAt)}). \`${reference}\``);
  return [`# Progreso\n`, ...parts, `## Decisiones sobre lo que cambió de identificador\n\n${decisions.join("\n") || "Ninguna."}\n`].join("\n");
}

function stateLine({ state, occurredAt }: Recorded<StudyState>, titleOf: TitleOf): string {
  const page = "page" in state.value && state.value.page !== undefined ? `, página ${state.value.page}` : "";
  return `- **${titleOf(state.reference)}**: ${statusNames[state.value.status]}${page} (${day(occurredAt)}). \`${state.reference}\``;
}

function writings(texts: readonly Recorded<WritingState>[], titleOf: TitleOf): string {
  const groups = [...Map.groupBy(texts, ({ state }) => state.reference)].map(([reference, group]) =>
    [`## ${titleOf(reference)}\n\n\`${reference}\`\n`, ...group.map((text) => writing(text, titleOf))].join("\n"));
  return ["# Escritos\n", ...(groups.length === 0 ? ["Nada escrito.\n"] : groups)].join("\n");
}

function writing({ state: { value }, occurredAt }: Recorded<WritingState>, titleOf: TitleOf): string {
  const heading = `### ${kindNames[value.kind]}${value.kind === "doubt" && value.resolved ? " resuelta" : ""}, ${day(occurredAt)}\n`;
  const { place } = value;
  const where = place === undefined ? [] : [`${titleOf(place.where)}${place.page === undefined ? "" : `, página ${place.page}`}.\n`];
  // As a quotation, so that a heading in the text of the learner is not taken for one of this file.
  const quoted = value.text.split(/\r?\n/).map((line) => (line === "" ? ">" : `> ${line}`)).join("\n");
  return [heading, ...where, `${quoted}\n`].join("\n");
}

function guide(total: number, last: JournalEntry | undefined): string {
  const until = last === undefined ? "Todavía no hay cambios." : `Son ${total} cambios, hasta el ${isoTime(last.receivedAt)}.`;
  return `# Lo que estudié

Estos archivos se leen con cualquier editor de texto. ${until} Las fechas están en UTC.

- \`progreso.md\`: el estado de cada actividad, lectura y concepto, con la fecha en que lo anoté.
- \`escritos.md\`: mis predicciones, respuestas, explicaciones y dudas. Son Markdown, con las fórmulas en TeX entre \`$\`.
- \`historial.jsonl\`: todos los cambios, también los deshechos y lo que borré. Cada línea es un objeto JSON.

Leer, terminar una actividad y comprender se anotan por separado: ninguna de esas cosas implica otra.

Al lado de cada título está su identificador en el contenido, como \`part:obra/edición/capítulo\`. El título es el que tenía la última vez
que anoté algo sobre eso.

## Campos del historial

| Campo | Dice |
| --- | --- |
| \`seq\` | Orden en que se guardó |
| \`changeId\`, \`deviceId\` | Identificadores del cambio y del dispositivo |
| \`occurredAt\`, \`receivedAt\` | Cuándo lo hice y cuándo se guardó |
| \`contentFingerprint\` | Qué versión del contenido tenía a la vista |
| \`undoes\` | El \`changeId\` del cambio que deshace |
| \`field\` | De qué es: \`activity\`, \`reading\`, \`understanding\` (concepto), \`writing\` (texto) o \`succession\` (decisión sobre un identificador viejo) |
| \`reference\`, \`title\` | Sobre qué es |
| \`successor\`, \`writing\` | El identificador nuevo, en una decisión; el del texto, en un escrito |
| \`oldValue\`, \`newValue\` | Qué decía antes y qué dice después. \`null\` es que no había nada, o que lo borré |
`;
}

const isoTime = (time: number): string => new Date(time).toISOString();
const day = (time: number): string => isoTime(time).slice(0, "2027-01-15".length);
