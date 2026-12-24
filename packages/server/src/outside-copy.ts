import { readFileSync } from "node:fs";
import { z } from "zod";
import type { BackupsAnswer } from "./protocol.ts";

const time = z.iso.datetime();
/** What it writes of its last try, which can have more. Why it failed can name the account, so it is only read as whether it did. */
const sendState = z.object({
  lastWell: time.nullable(), lastTry: time.nullable(), sent: z.object({ time, changes: z.int().min(0) }).nullable(), problem: z.string().nullable(), isPublic: z.boolean(),
});

/** What whoever sends the copies to another place left written. Null when nobody says it, or it cannot be understood. */
export function readOutside(file: string | undefined): BackupsAnswer["outside"] {
  if (file === undefined) return null;
  try {
    const { lastWell, lastTry, sent, problem, isPublic } = sendState.parse(JSON.parse(readFileSync(file, "utf8")));
    return { last: sent === null ? null : { time: sent.time, changes: sent.changes }, foundAt: lastWell, lastTry, hasFailed: problem !== null, isPublic };
  } catch {
    return null;
  }
}
