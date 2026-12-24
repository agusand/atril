import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadContentDirectory } from "academic-content";
import { fingerprintOf } from "server/content-fingerprint";
import type { Plugin } from "vite";
import { buildPrograms, type Plans } from "./build-program.ts";
import { stagesOfPlan } from "./career.ts";

const name = "virtual:study-programs";
const resolved = `\0${name}`;
const contentDirectory = fileURLToPath(new URL("../../../content", import.meta.url));
const mapOf = (program: string): string => fileURLToPath(new URL(`../../../docs/curriculum/${program}/README.md`, import.meta.url));

/** Gives the browser every session as data, validated and rendered. A change in `content/` reloads it. */
export function studyPrograms(): Plugin {
  return {
    name: "study-programs",
    resolveId: { filter: { id: /^virtual:study-programs$/ }, handler: () => resolved },
    load: {
      filter: { id: /study-programs$/ },
      async handler(id) {
        if (id !== resolved) return null;
        // Before reading them: if one changes in between, it does not match, and the application says that it is old.
        const contentFingerprint = await fingerprintOf(contentDirectory);
        const result = await loadContentDirectory(contentDirectory);
        if (!result.ok) {
          return this.error(result.problems.map(({ file, path, message, remedy }) => `${file} ${path}: ${message} ${remedy}`).join("\n"));
        }
        return `export default ${JSON.stringify(buildPrograms(result.content, (message) => this.warn(message), await plansOf(result.content.programs.keys())))};\nexport const contentFingerprint = ${JSON.stringify(contentFingerprint)};`;
      },
    },
    configureServer(server) {
      server.watcher.add(contentDirectory);
      server.watcher.on("all", (_event, file) => {
        if (!file.startsWith(join(contentDirectory, "")) || !/\.ya?ml$/i.test(file)) return;
        const { moduleGraph, hot } = server.environments.client;
        const module = moduleGraph.getModuleById(resolved);
        if (module !== undefined) moduleGraph.invalidateModule(module);
        hot.send({ type: "full-reload" });
      });
    },
  };
}

/** The maps that there are. A program without one is as long as its content. */
async function plansOf(programs: Iterable<string>): Promise<Plans> {
  const read = async (id: string): Promise<[string, string[]]> => {
    try {
      return [id, stagesOfPlan(await readFile(mapOf(id), "utf8"))];
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") return [id, []];
      throw error;
    }
  };
  return new Map(await Promise.all([...programs].map(read)));
}
