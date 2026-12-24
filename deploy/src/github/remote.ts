import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { howTo } from "../command.ts";
import { Problem, type Home } from "../home.ts";
import { filesOf, type Connection } from "./connection.ts";
import { EXPLANATION, INDEX, readShelf, writeShelf, type Shelf } from "./shelf.ts";

// The branch of the repository that has the copies. It is always one commit without history: each time another one takes its place,
// with what stays and what is new. What is no longer in it is unreachable, and GitHub deletes it when it cleans the repository.

export const BRANCH = "copias";
const FETCHED = "refs/atril/there";
/** GitHub refuses files over 100 MiB and warns from 50. */
const PART_BYTES = 40 * 1024 * 1024;
/** A push of all the copies, with a slow connection. */
const PATIENCE_MS = 30 * 60_000;
const TIMES = 3;

export interface There {
  /** The commit, or null when nothing was ever sent. */
  commit: string | null;
  shelf: Shelf | null;
  /** The files of the branch. */
  files: { name: string; blob: string }[];
}

export interface Next {
  shelf: Shelf;
  /** What is not there yet, compressed. */
  added: { name: string; compressed: Buffer } | undefined;
}

/** Somebody else sent something since it was looked at. */
class Outrun extends Error {}

/**
 * Replaces what is there by what `decide` says of it, or leaves it when it says nothing. If another computer sent meanwhile, it
 * looks and decides again, so nobody deletes what they did not see. `beforePush` can still refuse, at the last moment.
 */
export async function replaceThere(
  home: Home, connection: Connection, decide: (there: There) => Next | undefined, beforePush: () => Promise<void> = () => Promise.resolve(),
): Promise<void> {
  for (let time = 1; ; time += 1) {
    const there = look(home, connection);
    const next = decide(there);
    if (next === undefined) return;
    await beforePush();
    try {
      return push(home, connection, there, next);
    } catch (error) {
      if (!(error instanceof Outrun)) throw error;
      if (time === TIMES) throw new Problem("Otra computadora está enviando copias al mismo tiempo. Se prueba de nuevo más tarde.", { cause: error });
    }
  }
}

export function look(home: Home, connection: Connection): There {
  const { cache } = filesOf(home);
  try {
    return lookWithCache(home, connection);
  } catch (error) {
    // The cache can always be made again. One that was cut in the middle must not stop the copies for ever.
    if (!(error instanceof Problem && error.cause === CACHE_FAILED) || !existsSync(cache)) throw error;
    rmSync(cache, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
    return lookWithCache(home, connection);
  }
}

function lookWithCache(home: Home, { remote }: Connection): There {
  const { cache } = filesOf(home);
  if (!existsSync(join(cache, "HEAD"))) {
    mkdirSync(cache, { recursive: true });
    git(home, ["init", "--bare", "--quiet"]);
  }
  const branch = git(home, ["ls-remote", "--heads", remote, `refs/heads/${BRANCH}`]).toString().trim();
  if (branch === "") return { commit: null, shelf: null, files: [] };
  git(home, ["fetch", "--quiet", "--no-tags", "--no-write-fetch-head", remote, `+refs/heads/${BRANCH}:${FETCHED}`]);
  const commit = git(home, ["rev-parse", FETCHED]).toString().trim();
  const files = git(home, ["ls-tree", "-z", commit]).toString().split("\0").flatMap((line) => {
    const [, blob, name] = /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(line) ?? [];
    return blob === undefined || name === undefined ? [] : [{ name, blob }];
  });
  const index = files.find(({ name }) => name === INDEX);
  return { commit, files, shelf: readShelf(index === undefined ? "" : git(home, ["cat-file", "blob", index.blob]).toString()) };
}

/** A copy as it was sent, still compressed. */
export function compressedOf(home: Home, { files }: There, copy: string): Buffer {
  const parts = files.filter(({ name }) => isPartOf(name, copy)).sort((one, other) => one.name.localeCompare(other.name));
  if (parts.length === 0) throw new Problem(`En el repositorio falta el archivo de la copia ${copy}.`);
  return Buffer.concat(parts.map(({ blob }) => git(home, ["cat-file", "blob", blob])));
}

function push(home: Home, { remote }: Connection, there: There, { shelf, added }: Next): void {
  const store = (content: Buffer) => git(home, ["hash-object", "-w", "--stdin"], content).toString().trim();
  const kept = there.files.filter(({ name }) => shelf.copies.some((copy) => isPartOf(name, copy.name)));
  const files = [
    ...kept, ...(added === undefined ? [] : partsOf(added.name, added.compressed).map(({ name, content }) => ({ name, blob: store(content) }))),
    { name: INDEX, blob: store(Buffer.from(writeShelf(shelf))) }, { name: "LEEME.md", blob: store(Buffer.from(EXPLANATION)) },
  ];
  const tree = git(home, ["mktree", "-z"], Buffer.from(files.map(({ name, blob }) => `100644 blob ${blob}\t${name}\0`).join(""))).toString().trim();
  const commit = git(home, ["commit-tree", tree, "-m", `Copia ${shelf.latest}`]).toString().trim();
  git(home, ["push", "--quiet", `--force-with-lease=refs/heads/${BRANCH}:${there.commit ?? ""}`, remote, `${commit}:refs/heads/${BRANCH}`]);
  // What was there before would pile up here too. It is already sent, and the next time can clean it.
  try {
    git(home, ["update-ref", FETCHED, commit]);
    git(home, ["gc", "--quiet", "--prune=now"]);
  } catch (error) {
    if (!(error instanceof Problem)) throw error;
  }
}

function partsOf(copy: string, compressed: Buffer): { name: string; content: Buffer }[] {
  if (compressed.length <= PART_BYTES) return [{ name: `${copy}.gz`, content: compressed }];
  return Array.from({ length: Math.ceil(compressed.length / PART_BYTES) }, (_, index) => ({
    name: `${copy}.gz.${String(index + 1).padStart(3, "0")}`, content: compressed.subarray(index * PART_BYTES, (index + 1) * PART_BYTES),
  }));
}

function isPartOf(file: string, copy: string): boolean {
  return file === `${copy}.gz` || (file.startsWith(`${copy}.gz.`) && /\.\d{3}$/.test(file));
}

const CACHE_FAILED = Symbol("The cache failed");

/** Runs Git in the cache, without the configuration of the person and without asking them anything. */
function git(home: Home, args: readonly string[], input?: Buffer): Buffer {
  const { cache } = filesOf(home);
  // The copies are already compressed: looking for what they share, or compressing them again, only takes time.
  const settings = ["-c", "pack.window=0", "-c", "core.compression=0", "-c", "gc.auto=0", "-c", "user.name=Atril", "-c", "user.email=atril@localhost"];
  const { status, stdout, stderr, error } = spawnSync("git", ["--git-dir", cache, ...settings, ...args], {
    ...(input === undefined ? {} : { input }), windowsHide: true, timeout: PATIENCE_MS, maxBuffer: Infinity,
    env: {
      ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", GIT_TERMINAL_PROMPT: "0", LC_ALL: "C", GIT_SSH_COMMAND: sshCommand(home), GIT_SSH_VARIANT: "ssh",
    },
  });
  if (error !== undefined) {
    if ("code" in error && error.code === "ENOENT") throw new Problem("Para las copias en GitHub hace falta Git, y no lo encuentro. Se instala con: winget install Git.Git");
    if ("code" in error && error.code === "ETIMEDOUT") throw new Problem("GitHub tardó demasiado. Se prueba de nuevo más tarde.");
    throw error;
  }
  if (status === 0) return stdout;
  throw problemFrom(home, args[0], stderr.toString());
}

/** Only with the access of this installation, only to the GitHub that was known when it was connected, and never asking. */
export function sshCommand(home: Home): string {
  const { access, knownHosts } = filesOf(home);
  const quoted = (path: string) => `'${path.replaceAll("\\", "/").replaceAll("'", "'\\''")}'`;
  const windows = join(process.env["SystemRoot"] ?? "C:\\Windows", "System32", "OpenSSH", "ssh.exe");
  // `UserKnownHostsFile` takes several files, so it needs quotes of its own when there are spaces.
  return [
    existsSync(windows) ? quoted(windows) : "ssh", "-F none", "-i", quoted(access), "-o IdentitiesOnly=yes", "-o BatchMode=yes", "-o StrictHostKeyChecking=yes",
    `-o ${quoted(`UserKnownHostsFile="${knownHosts}"`)}`, "-o GlobalKnownHostsFile=none", "-o ConnectTimeout=20", "-o ServerAliveInterval=15",
  ].join(" ");
}

function problemFrom(home: Home, command: string | undefined, said: string): Error {
  const again = `Para volver a conectarla: ${howTo(home, "conectar")}`;
  // Only a push speaks of the repository. In the others, a reference that is taken is of the cache.
  if (command === "push" && /stale info|fetch first|non-fast-forward|cannot lock ref|failed to update ref/.test(said)) return new Outrun(said);
  if (/No space left on device|disk full/i.test(said)) return new Problem("El disco está lleno. Liberá espacio y probá de nuevo.");
  if (/Host key verification failed|REMOTE HOST IDENTIFICATION/.test(said)) return new Problem(`GitHub no se identificó como siempre, así que no envié nada. ${again}`);
  if (/Could not resolve host|timed out|Connection (?:refused|reset|closed)|Network is unreachable|No route to host/i.test(said)) return new Problem(NO_CONNECTION);
  if (/Permission denied|Repository not found|does not appear to be a git repository|marked as read only|not found in upstream|does not exist/i.test(said)) {
    return new Problem(`GitHub ya no deja entrar a esta computadora: el repositorio no está, o le sacaron el acceso. ${again}`);
  }
  return new Problem(`Git no pudo con las copias. Dice, en inglés: ${said.trim().split(/\r?\n/).at(-1) ?? ""}`, { cause: CACHE_FAILED });
}

export const NO_CONNECTION = "No hay conexión con GitHub. Se prueba de nuevo más tarde.";
