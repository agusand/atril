import { createHash } from "node:crypto";
import { copyFileSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { contains, endOf, namesIn, openPersonal, orUndefined, withPersonal } from "../../../packages/server/src/copies.ts";
import { StorageError } from "../../../packages/server/src/storage.ts";
import { howTo } from "../command.ts";
import { readConfig } from "../config.ts";
import { alone } from "../control.ts";
import { Problem, type Home } from "../home.ts";
import { explain, reasonIn } from "../spanish.ts";
import { readConnection, readSendState, writeSendState, type Connection, type SendState } from "./connection.ts";
import { newestName } from "./due.ts";
import { NO_CONNECTION, replaceThere } from "./remote.ts";
import { chooseKept, type ShelvedCopy } from "./shelf.ts";

export type Sent =
  /** `apart` counts the copies that stay there because they have something that this study does not. */
  | { status: "sent" | "already-there"; changes: number; apart: number }
  | { status: "nothing-yet" };

const ANSWER_MS = 20_000;

/** Leaves the newest copy of the study in GitHub, and writes down how it went. The study does not know about it. */
export async function send(home: Home, { now = new Date() }: { now?: Date } = {}): Promise<Sent> {
  const connection = readConnection(home);
  if (connection === undefined) throw new Problem(`La copia en GitHub no está conectada. Para conectarla: ${howTo(home, "conectar")}`);
  return alone(home, async () => {
    const before = readSendState(home);
    const tried = { lastTry: now.toISOString(), seen: newestName(dataOf(home)) ?? null };
    try {
      if (before.isPublic || await isPublic(connection)) throw new PublicProblem(home, connection);
      const { sent, copy } = sendNewest(home, connection);
      writeSendState(home, {
        ...before, ...tried, lastWell: tried.lastTry, problem: null, warnedAt: null,
        ...(sent.status === "nothing-yet" ? {} : { sent: copy ?? before.sent, apart: sent.apart }),
      });
      return sent;
    } catch (error) {
      const said = explain(error);
      noteFailure(home, { ...before, ...tried, problem: said, isPublic: error instanceof PublicProblem });
      throw error instanceof Problem ? error : new Problem(said, { cause: error });
    }
  }, "copies");
}

/** With the disk full, for example, the reason is more useful than that it could not be written down. */
function noteFailure(home: Home, state: SendState): void {
  try {
    writeSendState(home, state);
  } catch {
    // The next try writes it.
  }
}

class PublicProblem extends Problem {
  constructor(home: Home, { repository, page }: Connection) {
    super(`El repositorio ${repository} es PÚBLICO: cualquiera puede leer tus textos. No envío nada más. ` +
      `Hacelo privado en ${page}/settings (abajo de todo), y después: ${howTo(home, "conectar")}`);
  }
}

/** Asks as somebody without an account, who only sees what is public. Without a clear answer nothing is sent. */
async function isPublic({ api }: Connection): Promise<boolean> {
  let status: number;
  try {
    ({ status } = await fetch(api, { headers: { accept: "application/vnd.github+json", "user-agent": "atril" }, signal: AbortSignal.timeout(ANSWER_MS) }));
  } catch (cause) {
    throw new Problem(NO_CONNECTION, { cause });
  }
  if (status === 404) return false;
  if (status === 200) return true;
  throw new Problem(`GitHub no me dejó confirmar que el repositorio sigue siendo privado (${status}), así que no envié nada. Se prueba de nuevo más tarde.`);
}

function sendNewest(home: Home, connection: Connection): { sent: Sent; copy?: ShelvedCopy } {
  const file = chooseCopy(home);
  if (file === undefined) return { sent: { status: "nothing-yet" } };
  // Apart, because the service can delete that one meanwhile, and what is checked has to be what is sent.
  const apart = join(home.github, "sending.db");
  try {
    copyFileSync(file.path, apart);
    const copy = describe(apart, file);
    return { copy, sent: withPersonal(apart, {}, (study): Sent => {
      let sent: Sent = { status: "already-there", changes: copy.changes, apart: 0 };
      replaceThere(home, connection, ({ shelf }) => {
        const there = shelf?.copies ?? [];
        // One is of this study when all that it has is in it. The others stay, whatever their date: they can have what is nowhere else.
        const isOurs = ({ changes, digest }: ShelvedCopy) => contains(study, { seq: changes, digest });
        const others = there.filter((one) => !isOurs(one));
        const same = there.find((one) => one.digest === copy.digest && one.version === copy.version);
        const ours = [...there.filter(isOurs), ...(same === undefined ? [copy] : [])];
        const kept = chooseKept(ours);
        const isNew = same === undefined;
        sent = { status: isNew ? "sent" : "already-there", changes: copy.changes, apart: others.length };
        const latest = same?.name ?? copy.name;
        if (!isNew && ours.every(({ name }) => kept.has(name)) && shelf?.latest === latest) return undefined;
        return {
          shelf: { latest, copies: [...others, ...ours.filter(({ name }) => kept.has(name))] },
          added: isNew ? { name: copy.name, compressed: gzipSync(readFileSync(apart)) } : undefined,
        };
      });
      return sent;
    }) };
  } catch (error) {
    if (!(error instanceof StorageError)) throw error;
    throw new Problem(`No envié la copia ${file.name}. ${reasonIn(error.message)}`, { cause: error });
  } finally {
    rmSync(apart, { force: true });
  }
}

/** Reads all of it, as the service does with its copies. */
function describe(path: string, { name, time }: { name: string; time: string }): ShelvedCopy {
  const { changes, digest, version } = withPersonal(path, {}, (copy) => {
    const end = endOf(copy);
    return { changes: end?.seq ?? 0, digest: end?.digest ?? "", version: copy.version() };
  });
  const content = readFileSync(path);
  return { name, time, changes, digest, version, sha256: createHash("sha256").update(content).digest("hex"), bytes: content.length };
}

/** The copy that has more of the present study. Its date does not count. If the study cannot be read, the one of the last date. */
function chooseCopy(home: Home): { path: string; name: string; time: string } | undefined {
  const all = copiesHere(home);
  const study = join(dataOf(home), "personal.db");
  const contained = orUndefined(() => openPersonal(study, {}, (present) => all.flatMap((copy) => {
    const end = orUndefined(() => openPersonal(copy.path, {}, endOf));
    return end !== undefined && contains(present, end) ? [{ ...copy, changes: end.seq }] : [];
  })));
  return contained?.toSorted((one, other) => other.changes - one.changes)[0] ?? all[0];
}

/** The last one first. Those made before a migration have nothing that the next one does not. */
function copiesHere(home: Home): { path: string; name: string; time: string }[] {
  const folder = join(dataOf(home), "backups");
  return namesIn(folder).filter(({ isBeforeMigration }) => !isBeforeMigration).map(({ name, time }) => ({ path: join(folder, name), name, time }));
}

function dataOf(home: Home): string {
  const config = readConfig(home);
  if (config === undefined) throw new Problem("Atril no está configurado.");
  return config.dataDirectory;
}
