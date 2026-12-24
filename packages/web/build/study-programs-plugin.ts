import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadContentDirectory } from "academic-content";
import { fingerprintOf } from "server/content-fingerprint";
import type { Plugin } from "vite";
import type { LibraryBook } from "../src/study/study-session.ts";
import { buildPrograms, type Built } from "./build-program.ts";
import { buildLibrary } from "./library.ts";
import { ownBooks } from "./own-books.ts";
import { readContent } from "./read-content.ts";

/** The index, and one module for each session and each problem, whose name ends in its identifier. */
const INDEX = "virtual:study-programs";
const [SESSION, PROBLEM] = [`${INDEX}/session/`, `${INDEX}/problem/`];
const contentDirectory = fileURLToPath(new URL("../../../content", import.meta.url));

type Whole = Built & { library: LibraryBook[]; contentFingerprint: string | null };

/** Gives the browser the programs as data, validated and rendered. A change in `content/` reloads it. */
export function studyPrograms(): Plugin {
  /** All the modules come from the same reading of the files. */
  let whole: Promise<Whole> | undefined;
  const build = async (warn: (message: string) => void): Promise<Whole> => {
    const { content: result, contentFingerprint } = await readContent({ fingerprint: () => fingerprintOf(contentDirectory), load: () => loadContentDirectory(contentDirectory) });
    if (!result.ok) throw new Error(result.problems.map(({ file, path, message, remedy }) => `${file} ${path}: ${message} ${remedy}`).join("\n"));
    const built = buildPrograms(result.content, warn);
    return { ...built, contentFingerprint, library: buildLibrary(result.content, built.programs, ownBooks) };
  };
  return {
    name: "study-programs",
    buildStart: () => { whole = undefined; },
    resolveId: { filter: { id: /^virtual:study-programs/ }, handler: (id) => `\0${id}` },
    load: {
      filter: { id: /^\0virtual:study-programs/ },
      async handler(resolved) {
        const id = resolved.slice(1);
        const { programs, sessions, problems, library, contentFingerprint } = await (whole ??= build((message) => this.warn(message)));
        if (id === INDEX) {
          return [
            `export default ${JSON.stringify(programs)};`, `export const library = ${JSON.stringify(library)};`, `export const contentFingerprint = ${JSON.stringify(contentFingerprint)};`,
            `export const sessions = ${loadersOf(SESSION, sessions.keys())};`, `export const problems = ${loadersOf(PROBLEM, problems.keys())};`,
          ].join("\n");
        }
        const found = id.startsWith(SESSION) ? sessions.get(id.slice(SESSION.length)) : problems.get(id.slice(PROBLEM.length));
        return found === undefined ? null : `export default ${JSON.stringify(found)};`;
      },
    },
    configureServer(server) {
      server.watcher.add(contentDirectory);
      server.watcher.on("all", (_event, file) => {
        if (!file.startsWith(join(contentDirectory, "")) || !/\.ya?ml$/i.test(file)) return;
        whole = undefined;
        const { moduleGraph, hot } = server.environments.client;
        for (const [id, module] of moduleGraph.idToModuleMap) if (id.startsWith(`\0${INDEX}`)) moduleGraph.invalidateModule(module);
        hot.send({ type: "full-reload" });
      });
    },
  };
}

/** An object with a function for each one, which asks for its file. */
function loadersOf(beginning: string, ids: Iterable<string>): string {
  return `{${[...ids].map((id) => `${JSON.stringify(id)}: () => import(${JSON.stringify(beginning + id)})`).join(", ")}}`;
}
