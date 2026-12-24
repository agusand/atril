import { fieldsOf, Problem } from "../home.ts";

// What is in the repository: the copies, and `atril.json`, which says what each one has. Whoever sends decides with it what to keep.

export interface ShelvedCopy {
  /** Its name in the folder of copies. */
  name: string;
  /** When it was made, in UTC. */
  time: string;
  changes: number;
  /** Of its last change and of all those before it, as the service computes it: it tells whether a study has all of this copy. */
  digest: string;
  /** Of its tables. */
  version: number;
  /** Of the copy, before it is compressed. */
  sha256: string;
  bytes: number;
}

export interface Shelf {
  /** The last one that was sent. */
  latest: string;
  copies: ShelvedCopy[];
}

export const INDEX = "atril.json";
const FORMAT = 1;
const KEPT = { days: 7, months: 12 };

export function writeShelf({ latest, copies }: Shelf): string {
  return `${JSON.stringify({ format: FORMAT, latest, copies }, undefined, 2)}\n`;
}

/** Fails with something that is not a shelf, so that nothing is ever put in its place. */
export function readShelf(text: string): Shelf {
  try {
    const { format, latest, copies } = fieldsOf(JSON.parse(text), INDEX);
    if (format === FORMAT && typeof latest === "string" && Array.isArray(copies)) return { latest, copies: copies.map(copyFrom) };
  } catch (error) {
    if (!(error instanceof Problem || error instanceof SyntaxError)) throw error;
  }
  throw new Problem("En el repositorio hay algo que no entiendo: puede ser de otra versión de Atril, o de otra cosa. No lo toqué.");
}

function copyFrom(value: unknown): ShelvedCopy {
  const { name, time, changes, digest, version, sha256, bytes } = fieldsOf(value, INDEX);
  if (typeof name !== "string" || !/^personal-[\w-]+\.db$/.test(name) || typeof time !== "string" || typeof changes !== "number" || typeof digest !== "string" ||
    typeof version !== "number" || typeof sha256 !== "string" || typeof bytes !== "number") throw new Problem(INDEX);
  return { name, time, changes, digest, version, sha256, bytes };
}

/**
 * Of copies that all belong to the same study, the last one, and the last one of each of the last days and months that have any.
 * "Last" is the one with more changes, whatever its date, because a clock can be wrong.
 */
export function chooseKept(ours: readonly ShelvedCopy[]): Set<string> {
  const sorted = ours.toSorted((one, other) => other.changes - one.changes || other.time.localeCompare(one.time));
  const lastOfEach = (length: number, limit: number) =>
    [...Map.groupBy(sorted, ({ time }) => time.slice(0, length)).values()].slice(0, limit).flatMap(([last]) => last?.name ?? []);
  return new Set([...sorted.slice(0, 1).map(({ name }) => name), ...lastOfEach("2027-01-15".length, KEPT.days), ...lastOfEach("2027-01".length, KEPT.months)]);
}

/** The one to bring back when everything was lost: only what it has counts, and not its date. */
export function bestOf({ latest, copies }: Shelf): ShelvedCopy | undefined {
  return copies.toSorted((one, other) => other.changes - one.changes || Number(other.name === latest) - Number(one.name === latest))[0];
}

/** For whoever opens the repository in a browser, maybe years from now and without Atril. */
export const EXPLANATION = `# Copias de Atril

Acá están las copias del estudio de una persona: todo lo que anotó y escribió en Atril, también lo que borró o cambió después.
Las hace y las borra un programa. Lo que se cambie a mano se pierde la próxima vez que envíe.

**Este repositorio tiene que ser privado.** Si es público, cualquiera puede leer esos textos.

## Recuperar el estudio

Con Atril, en una computadora nueva: \`npm run atril -- recuperar --github\`

Sin ese comando: bajá el archivo \`personal-….db.gz\` más nuevo y descomprimilo. Es una base de datos de SQLite.
Si está en varias partes (\`.gz.001\`, \`.gz.002\`…), bajalas todas y juntalas antes, en una terminal cmd:

    copy /b personal-….db.gz.001 + personal-….db.gz.002 personal-….db.gz

\`atril.json\` dice de cuándo es cada copia, cuántos cambios tiene y cuál se envió última.
`;
