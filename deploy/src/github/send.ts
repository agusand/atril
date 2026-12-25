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
import { isPublic, PublicProblem } from "./privacy.ts";
import { replaceThere, type Next, type There } from "./remote.ts";
import { chooseKept, type ShelvedCopy } from "./shelf.ts";

export type Sent =
  /** `apart` counts the copies that stay there because they have something that this study does not. */
  | { status: "sent" | "already-there"; changes: number; apart: number }
  | { status: "nothing-yet" };

/** Leaves the newest copy of the study in GitHub, and writes down how it went. The study does not know about it. */
export async function send(home: Home, { now = new Date() }: { now?: Date } = {}): Promise<Sent> {
  const connection = readConnection(home);
  if (connection === undefined) throw new Problem(`La copia en GitHub no está conectada. Para conectarla: ${howTo(home, "conectar")}`);
  return alone(home, async () => {
    const before = readSendState(home);
    const tried = { lastTry: now.toISOString(), seen: newestName(dataOf(home)) ?? null };
    let after: SendState;
    let sent: Sent;
    try {
      if (before.isPublic) throw new PublicProblem(home, connection);
      await refusePublic(home, connection);
      const { copy, ...result } = await sendNewest(home, connection);
      ({ sent } = result);
      after = {
        ...before, ...tried, lastWell: tried.lastTry, problem: null, warnedAt: null,
        ...(sent.status === "nothing-yet" ? {} : { sent: copy ?? before.sent, apart: sent.apart }),
      };
      writeSendState(home, after);
    } catch (error) {
      const said = explain(error);
      noteFailure(home, { ...before, ...tried, problem: said, isPublic: error instanceof PublicProblem });
      throw error instanceof Problem ? error : new Problem(said, { cause: error });
    }
    if (sent.status === "sent") await lookAgain(home, connection, after);
    return sent;
  }, "copies");
}

async function refusePublic(home: Home, connection: Connection): Promise<void> {
  if (await isPublic(connection)) throw new PublicProblem(home, connection);
}

/** It can turn public between the last question and the push. That cannot be avoided, but it can be said. */
async function lookAgain(home: Home, connection: Connection, state: SendState): Promise<void> {
  let problem: Problem;
  try {
    if (!await isPublic(connection)) return;
    problem = new PublicProblem(home, connection, true);
  } catch (cause) {
    problem = new Problem(`La copia se envió, pero después no pude confirmar que el repositorio siga siendo privado. ${explain(cause)}`, { cause });
  }
  noteFailure(home, { ...state, problem: problem.message, isPublic: problem instanceof PublicProblem });
  throw problem;
}

/** With the disk full, for example, the reason is more useful than that it could not be written down. */
export function noteFailure(home: Home, state: SendState): void {
  try {
    writeSendState(home, state);
  } catch {
    // The next try writes it.
  }
}

async function sendNewest(home: Home, connection: Connection): Promise<{ sent: Sent; copy?: ShelvedCopy }> {
  const file = chooseCopy(home);
  if (file === undefined) return { sent: { status: "nothing-yet" } };
  // Apart, because the service can delete that one meanwhile, and what is checked has to be what is sent.
  const apart = join(home.github, "sending.db");
  try {
    copyFileSync(file.path, apart);
    const copy = describe(apart, file);
    let sent: Sent = { status: "already-there", changes: copy.changes, apart: 0 };
    const decide = ({ shelf }: There): Next | undefined => {
      const there = shelf?.copies ?? [];
      // One is of this study when all that it has is in it. The others stay, whatever their date: they can have what is nowhere else.
      const ofStudy = openPersonal(apart, {}, (study) => new Set(there.filter(({ changes, digest }) => contains(study, { seq: changes, digest }))));
      const others = there.filter((one) => !ofStudy.has(one));
      const same = there.find((one) => one.digest === copy.digest && one.version === copy.version);
      const ours = [...ofStudy, ...(same === undefined ? [copy] : [])];
      const kept = chooseKept(ours);
      const isNew = same === undefined;
      sent = { status: isNew ? "sent" : "already-there", changes: copy.changes, apart: others.length };
      const latest = same?.name ?? copy.name;
      if (!isNew && ours.every(({ name }) => kept.has(name)) && shelf?.latest === latest) return undefined;
      return {
        shelf: { latest, copies: [...others, ...ours.filter(({ name }) => kept.has(name))] },
        added: isNew ? { name: copy.name, compressed: gzipSync(readFileSync(apart)) } : undefined,
      };
    };
    await replaceThere(home, connection, decide, () => refusePublic(home, connection));
    return { sent, copy };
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

export function dataOf(home: Home): string {
  const config = readConfig(home);
  if (config === undefined) throw new Problem("Atril no está configurado.");
  return config.dataDirectory;
}
