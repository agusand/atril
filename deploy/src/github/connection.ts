import { join } from "node:path";
import { fieldsOf, isStringOrNull, readJson, unreadable, writeJson, type Home } from "../home.ts";

// What this installation knows of the repository that has the copies. All of it is in one folder of the program, which only this
// user can read, because what lets it in is there too.

export interface Connection {
  /** `person/name`. */
  repository: string;
  /** Where Git sends to. */
  remote: string;
  /** What GitHub answers about the repository. To somebody without an account it answers only about public ones. */
  api: string;
  /** To open it in a browser. */
  page: string;
  /** The number that GitHub gave to the access of this computer, to take it away. */
  accessId: number;
  connectedAt: string;
}

export interface SendState {
  /** When everything was last found to be there, after sending something or not. */
  lastWell: string | null;
  lastTry: string | null;
  /** The newest copy that there was in the last try. */
  seen: string | null;
  /** What was last sent, or was already there. */
  sent: { name: string; time: string; changes: number } | null;
  /** How many copies are kept there because they have something that the study does not. */
  apart: number;
  /** Why the last try failed, for the person. */
  problem: string | null;
  /** The repository was found to be public. Nothing is sent until the person connects it again. */
  isPublic: boolean;
  /** When Windows last told the person that it does not work. */
  warnedAt: string | null;
}

export const NEVER_SENT: SendState = { lastWell: null, lastTry: null, seen: null, sent: null, apart: 0, problem: null, isPublic: false, warnedAt: null };

export function filesOf({ github }: Home) {
  return {
    connection: join(github, "connection.json"),
    state: join(github, "state.json"),
    access: join(github, "access"),
    knownHosts: join(github, "known_hosts"),
    /** What is there, to send only what is new. */
    cache: join(github, "copies.git"),
    /** A copy that was brought back. Only there meanwhile. */
    brought: join(github, "brought"),
  };
}

export function readConnection(home: Home): Connection | undefined {
  const file = filesOf(home).connection;
  const found = readJson(file);
  if (found === undefined) return undefined;
  const { repository, remote, api, page, accessId, connectedAt } = fieldsOf(found, file);
  if (typeof repository !== "string" || typeof remote !== "string" || typeof api !== "string" || typeof page !== "string" || typeof accessId !== "number" ||
    typeof connectedAt !== "string") throw unreadable(file);
  return { repository, remote, api, page, accessId, connectedAt };
}

export function writeConnection(home: Home, connection: Connection): void {
  writeJson(filesOf(home).connection, connection);
}

/** One that cannot be read counts as none: the worst outcome is to look again at what is there. */
export function readSendState(home: Home): SendState {
  const file = filesOf(home).state;
  try {
    const { lastWell, lastTry, seen, sent, apart, problem, isPublic, warnedAt } = fieldsOf(readJson(file), file);
    if (!isStringOrNull(lastWell) || !isStringOrNull(lastTry) || !isStringOrNull(seen) || !isStringOrNull(problem) || !isStringOrNull(warnedAt) ||
      typeof apart !== "number" || typeof isPublic !== "boolean") return NEVER_SENT;
    return { lastWell, lastTry, seen, sent: sent === null ? null : sentFrom(sent, file), apart, problem, isPublic, warnedAt };
  } catch {
    return NEVER_SENT;
  }
}

export function writeSendState(home: Home, state: SendState): void {
  writeJson(filesOf(home).state, state);
}

function sentFrom(value: unknown, file: string): NonNullable<SendState["sent"]> {
  const { name, time, changes } = fieldsOf(value, file);
  if (typeof name !== "string" || typeof time !== "string" || typeof changes !== "number") throw unreadable(file);
  return { name, time, changes };
}
