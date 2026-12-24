import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { contains, openPersonal, orUndefined } from "../../../packages/server/src/copies.ts";
import { alone } from "../control.ts";
import { Problem, type Home } from "../home.ts";
import { filesOf, readConnection } from "./connection.ts";
import { compressedOf, look } from "./remote.ts";
import { bestOf, type ShelvedCopy } from "./shelf.ts";

export interface Brought {
  folder: string;
  copy: ShelvedCopy;
  isLatest: boolean;
  /** Of what is there and this copy does not have, the one with more: another study, or another version of this one. */
  other: ShelvedCopy | undefined;
}

/** Leaves in a folder of its own the copy of GitHub that has more of the study, after checking that it is the one that was sent. */
export async function bring(home: Home): Promise<Brought> {
  const connection = readConnection(home);
  if (connection === undefined) throw new Problem("La copia en GitHub no está conectada.");
  return alone(home, () => {
    const there = look(home, connection);
    const copy = there.shelf === null ? undefined : bestOf(there.shelf);
    if (copy === undefined) throw new Problem(`En ${connection.repository} no hay ninguna copia. No cambié nada.`);
    const content = decompress(compressedOf(home, there, copy.name));
    if (content === undefined || createHash("sha256").update(content).digest("hex") !== copy.sha256) {
      throw new Problem(`La copia ${copy.name} llegó distinta de como se envió, así que no la uso. No cambié nada.`);
    }
    const folder = filesOf(home).brought;
    forgetBrought(home);
    mkdirSync(folder);
    const file = join(folder, copy.name);
    writeFileSync(file, content, { flush: true });
    const copies = there.shelf?.copies ?? [];
    // One that this version cannot read is not compared.
    const others = orUndefined(() => openPersonal(file, {}, (brought) => copies.filter(({ changes, digest }) => !contains(brought, { seq: changes, digest })))) ?? [];
    return Promise.resolve({ folder, copy, isLatest: there.shelf?.latest === copy.name, other: bestOf({ latest: "", copies: others }) });
  }, "copies");
}

/** It has all the study, and the one in its place is already the good one. */
export function forgetBrought(home: Home): void {
  rmSync(filesOf(home).brought, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}

function decompress(compressed: Buffer): Buffer | undefined {
  try {
    return gunzipSync(compressed);
  } catch {
    return undefined;
  }
}
