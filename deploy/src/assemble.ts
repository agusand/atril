import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { MIGRATIONS } from "../../packages/server/src/personal-schema.ts";
import { folderOf, Problem, readRelease, readReleases, releasesIn, writeJson, type Home, type Release } from "./home.ts";
import { isLate, run } from "./run.ts";
import { sayTime } from "./spanish.ts";

/** The active one, the one before, and another. */
const KEPT = 3;

/** What each part depends on. Its tests run again when any of it changes. */
const parts: Readonly<Record<string, readonly string[]>> = {
  "academic-content": ["packages/academic-content"],
  tutor: ["packages/tutor"],
  server: ["packages/server", "packages/tutor", "packages/academic-content"],
  web: ["packages/web", "packages/server", "packages/tutor", "packages/academic-content", "content"],
  deploy: ["deploy", "packages/server", "packages/tutor", "packages/academic-content", "content"],
};
const EVERYWHERE = ["package-lock.json", "tsconfig.base.json"];

/** Lines of what a check says when it fails. The end has the summary. */
const LONGEST_COMPLAINT = 60;
/** For what is asked to Git, which only reads and takes less than a second. */
const GIT_MS = 2 * 60_000;

/** Not needed to run a package. */
const LEFT_OUT = new Set(["node_modules", "test", "dist"]);

/** Node does not run TypeScript inside `node_modules`: there it is only for whoever writes code. */
const ONLY_TO_COMPILE = /\.(?:[cm]?ts|map)$/;

/** What goes into a release, or decides what goes. Changes in the rest say nothing of it. */
export const RELEASED = ["deploy/src", "content", "packages", "package.json", "package-lock.json", "tsconfig.base.json", ":(exclude,glob)packages/*/test/**", ":(exclude)packages/*/README.md"];

export interface Assembly {
  repository: string;
  /** The built application. */
  web: string;
  now: Date;
  /** The digests with which the tests of each part last passed. */
  tested: Readonly<Record<string, string>>;
}

/** Writes a whole release: its code, what it needs to run, the content and the built application. */
export async function assemble(home: Home, { repository, web, now, tested }: Assembly, signal: AbortSignal): Promise<Release> {
  const commit = git(repository, "rev-parse", "HEAD").trim();
  const id = `${now.toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-")}-${commit.slice(0, 7)}`;
  const folder = folderOf(home, id);
  mkdirSync(home.releases, { recursive: true });
  // Fails if it exists.
  mkdirSync(folder);
  copyInto(join(repository, "deploy", "src"), join(folder, "deploy", "src"));
  copyInto(join(repository, "content"), join(folder, "content"));
  copyInto(web, join(folder, "web"));
  await copyDependencies(repository, folder, signal);
  // Node reads the kind of module of `deploy` here, as in the repository.
  writeJson(join(folder, "package.json"), { private: true, type: "module" });
  // For whoever asks which release is answering.
  writeJson(join(folder, "web", "release.json"), { id });
  const release: Release = {
    id, builtAt: now.toISOString(), commit, hasUncommitted: uncommittedIn(repository, RELEASED).length > 0,
    databaseVersion: MIGRATIONS.length, sources: sourcesOf(repository), tested, from: resolve(repository),
  };
  // The last one: without it, the release is half done.
  writeJson(join(folder, "release.json"), release);
  return release;
}

/** Files with changes that no commit has, of those that are said. */
export function uncommittedIn(repository: string, paths: readonly string[]): string[] {
  return git(repository, "status", "--porcelain", "-z", "--no-renames", "--untracked-files=all", "--", ...paths).split("\0").filter((line) => line !== "").map((line) => line.slice(3));
}

/** A digest for each part, of the files that Git has or would add. */
export function sourcesOf(repository: string): Record<string, string> {
  return Object.fromEntries(Object.entries(parts).map(([part, paths]) => {
    const files = git(repository, "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ...paths, ...EVERYWHERE).split("\0");
    const hash = createHash("sha256");
    for (const file of [...new Set(files)].filter((name) => name !== "").sort()) hash.update(`${file}\0`).update(digestOf(join(repository, file)));
    return [part, hash.digest("hex")];
  }));
}

export function changedParts(now: Readonly<Record<string, string>>, before: Readonly<Record<string, string>> | undefined): string[] {
  return Object.keys(now).filter((part) => now[part] !== before?.[part]);
}

/** Deletes the releases that are half done and the oldest ones, but never the active one and the previous one. */
export function discardOld(home: Home): void {
  const { active, previous } = readReleases(home) ?? {};
  const inUse = (id: string) => id === active || id === previous;
  const whole = releasesIn(home).filter((id) => readRelease(folderOf(home, id)) !== undefined);
  const others = whole.filter((id) => !inUse(id)).slice(0, Math.max(0, KEPT - whole.filter(inUse).length));
  for (const id of releasesIn(home)) {
    if (!inUse(id) && !others.includes(id)) rmSync(folderOf(home, id), { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

/**
 * Copies the packages that the service needs to run, as they are installed here: what was tested is what runs, and it needs no
 * network. The packages of this repository go to the same place as in it, with a link, because Node does not run TypeScript
 * inside `node_modules`.
 */
async function copyDependencies(repository: string, folder: string, signal: AbortSignal): Promise<void> {
  const root = realpathSync.native(repository);
  const listed = (await npm(repository, signal, "ls", "--omit=dev", "--workspace", "server", "--all", "--parseable")).split(/\r?\n/).filter((line) => line !== "");
  for (const path of listed) {
    const real = realpathSync.native(path);
    const place = relative(root, real);
    if (place === "") continue;
    if (place.startsWith("..")) throw new Problem(`${path} está afuera del proyecto, y no sé cómo incluirlo en la versión.`);
    const isOurs = !place.split(sep).includes("node_modules");
    copyInto(real, join(folder, place), isOurs ? (name) => LEFT_OUT.has(name) : (name) => name === "node_modules" || ONLY_TO_COMPILE.test(name));
    const linked = relative(root, path);
    if (linked === place) continue;
    mkdirSync(dirname(join(folder, linked)), { recursive: true });
    // A junction: the other kinds of link need administrator rights.
    symlinkSync(join(folder, place), join(folder, linked), "junction");
  }
}

/** Each file is on the disk when it ends, so that a power cut does not leave a release that only seems whole. */
function copyInto(from: string, to: string, isLeftOut: (name: string) => boolean = () => false): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    if (isLeftOut(entry.name)) continue;
    const [source, target] = [join(from, entry.name), join(to, entry.name)];
    if (entry.isDirectory()) copyInto(source, target, isLeftOut);
    else writeFileSync(target, readFileSync(source), { flush: true });
  }
}

/** A file that was deleted and is still in the index of Git counts as empty. */
function digestOf(file: string): Buffer {
  try {
    return createHash("sha256").update(readFileSync(file)).digest();
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return Buffer.alloc(0);
    throw error;
  }
}

function git(repository: string, ...args: string[]): string {
  const { status, stdout, stderr, error } = spawnSync("git", ["-C", repository, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, windowsHide: true, timeout: GIT_MS });
  if (isLate(error)) throw new Problem(`Git no contestó en ${sayTime(GIT_MS)}, así que no seguí. La computadora puede estar muy ocupada, u otro programa puede estar usando el proyecto. Probá de nuevo en un rato.`);
  if (error !== undefined) throw error;
  return wellOr(status, stdout, stderr);
}

/** The npm that is running this, without a shell in between. The signal ends it, with all that it started. */
export async function npm(repository: string, signal: AbortSignal, ...args: string[]): Promise<string> {
  const { status, stdout, stderr } = await run(process.execPath, [npmCli(), "--prefix", repository, ...args], { signal });
  return wellOr(status, stdout, stderr);
}

function npmCli(): string {
  return process.env["npm_execpath"] ?? join(dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js");
}

function wellOr(status: number | null, stdout: string, stderr: string): string {
  if (status !== 0) throw new Problem((stdout + stderr).trim().split(/\r?\n/).slice(-LONGEST_COMPLAINT).join("\n"));
  return stdout;
}
