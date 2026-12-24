import { appendFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { checkTitles, endOf, mainFolder, titlesOf, withPersonal } from "./copies.ts";
import { orCopyFailed } from "./files.ts";
import { MIGRATIONS } from "./personal-schema.ts";
import { PersonalStore } from "./personal-store.ts";
import { StorageError } from "./storage.ts";
import { sessionDetails, type JournalEntry, type PlaceValue, type Recorded, type SessionState, type StudyState, type WritingState } from "./study-state.ts";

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
const actNames: Readonly<Record<NonNullable<Extract<SessionState, { detail: "act" }>["value"]>["act"], string>> = {
  begin: "empezar", recall: "recordar", try: "intentar", read: "leer", rebuild: "reconstruir", compare: "comparar", discuss: "conversar",
  later: "volver después", finish: "terminar",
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
  const references = personal.references().sort();
  const states = personal.statesOf(references);
  const parts = sections.map(({ title, field }) => {
    const lines = states.filter(({ state }) => state.field === field).map((record) => stateLine(record, titleOf));
    return `## ${title}\n\n${lines.join("\n") || "Nada anotado."}\n`;
  });
  const decisions = personal.decisions().map(({ state: { reference, successor, value }, occurredAt }) =>
    `- **${titleOf(reference)}**: lo anotado ${value.decision === "accepted" ? "vale" : "no vale"} para ${
      successor === null ? "nada, porque se retiró" : `**${titleOf(successor)}** \`${successor}\``} (${day(occurredAt)}). \`${reference}\``);
  const sessions = references.flatMap((reference) => sessionDetails.flatMap((detail) => personal.sessionsOf([reference], detail))).flatMap(({ state, occurredAt }) => {
    const said = sayDetail(state, titleOf);
    return said === undefined ? [] : [`- **${titleOf(state.reference)}**: ${said} (${day(occurredAt)}). \`${state.reference}\``];
  });
  return [`# Progreso\n`, ...parts, `## Sesiones\n\n${sessions.join("\n") || "Nada anotado."}\n`, `## Decisiones sobre lo que cambió de identificador\n\n${decisions.join("\n") || "Ninguna."}\n`].join("\n");
}

function stateLine({ state, occurredAt }: Recorded<StudyState>, titleOf: TitleOf): string {
  const page = "page" in state.value && state.value.page !== undefined ? `, página ${state.value.page}` : "";
  return `- **${titleOf(state.reference)}**: ${statusNames[state.value.status]}${page} (${day(occurredAt)}). \`${state.reference}\``;
}

/** Undefined when it was taken away. */
function sayDetail(state: SessionState, titleOf: TitleOf): string | undefined {
  if (state.value === null) return undefined;
  switch (state.detail) {
    case "act": return `en el momento de ${actNames[state.value.act]}`;
    case "place": return `voy por ${sayPlace(state.value, titleOf)}`;
    case "outcome": return state.value.outcome === "understood" ? "lo entendí" : "quiero repasarlo";
    case "recall": return state.value.remembered ? "lo recordé" : "no lo recordé";
    case "practice": return state.value.way === "aloud" ? "lo dije en voz alta" : "lo hice en papel";
  }
}

function sayPlace({ where, page, passage }: PlaceValue, titleOf: TitleOf): string {
  return [titleOf(where), ...(page === undefined ? [] : [`página ${page}`]), ...(passage === undefined ? [] : [`«${passage}»`])].join(", ");
}

function writings(texts: readonly Recorded<WritingState>[], titleOf: TitleOf): string {
  const groups = [...Map.groupBy(texts, ({ state }) => state.reference)].map(([reference, group]) =>
    [`## ${titleOf(reference)}\n\n\`${reference}\`\n`, ...group.map((text) => writing(text, titleOf))].join("\n"));
  return ["# Escritos\n", ...(groups.length === 0 ? ["Nada escrito.\n"] : groups)].join("\n");
}

function writing({ state: { value }, occurredAt }: Recorded<WritingState>, titleOf: TitleOf): string {
  const heading = `### ${kindNames[value.kind]}${value.kind === "doubt" && value.resolved ? " resuelta" : ""}, ${day(occurredAt)}\n`;
  const { place } = value;
  const where = place === undefined ? [] : [`${sayPlace(place, titleOf)}.\n`];
  // As a quotation, so that a heading in the text of the learner is not taken for one of this file.
  const quoted = value.text.split(/\r?\n/).map((line) => (line === "" ? ">" : `> ${line}`)).join("\n");
  return [heading, ...where, `${quoted}\n`].join("\n");
}

function guide(total: number, last: JournalEntry | undefined): string {
  const until = last === undefined ? "Todavía no hay cambios." : `Son ${total} cambios, hasta el ${isoTime(last.receivedAt)}.`;
  return `# Lo que estudié

Estos archivos se leen con cualquier editor de texto. ${until} Las fechas están en UTC.

- \`progreso.md\`: el estado de cada actividad, lectura y concepto, y cómo fue cada sesión, con la fecha en que lo anoté.
- \`escritos.md\`: mis predicciones, respuestas, explicaciones y dudas. Son Markdown, con las fórmulas en TeX entre \`$\`.
- \`historial.jsonl\`: todos los cambios, también los deshechos y lo que borré. Cada línea es un objeto JSON.

Leer, terminar una actividad, cómo me fue en ella y comprender un concepto se anotan por separado: ninguna de esas cosas implica otra.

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
| \`field\` | De qué es: \`activity\`, \`reading\`, \`understanding\` (concepto), \`session\` (cómo fue una sesión), \`writing\` (texto) o \`succession\` (decisión sobre un identificador viejo) |
| \`reference\`, \`title\` | Sobre qué es |
| \`successor\`, \`writing\`, \`detail\` | El identificador nuevo, en una decisión; el del texto, en un escrito; qué se anota, en una sesión |
| \`basedOn\`, \`apartFrom\` | En un escrito: el cambio que lo había dejado como yo lo veía, y de qué texto es otra versión, si se guardó aparte |
| \`oldValue\`, \`newValue\` | Qué decía antes y qué dice después. \`null\` es que no había nada, o que lo borré o lo quité |
`;
}

const isoTime = (time: number): string => new Date(time).toISOString();
const day = (time: number): string => isoTime(time).slice(0, "2027-01-15".length);
