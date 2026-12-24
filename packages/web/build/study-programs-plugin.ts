import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadContentDirectory } from "academic-content";
import type { Plugin } from "vite";
import { buildPrograms } from "./build-program.ts";

const name = "virtual:study-programs";
const resolved = `\0${name}`;
const contentDirectory = fileURLToPath(new URL("../../../content", import.meta.url));

/** Gives the browser every session as data, validated and rendered. A change in `content/` reloads it. */
export function studyPrograms(): Plugin {
  return {
    name: "study-programs",
    resolveId: { filter: { id: /^virtual:study-programs$/ }, handler: () => resolved },
    load: {
      filter: { id: /study-programs$/ },
      async handler(id) {
        if (id !== resolved) return null;
        const result = await loadContentDirectory(contentDirectory);
        if (!result.ok) {
          return this.error(result.problems.map(({ file, path, message, remedy }) => `${file} ${path}: ${message} ${remedy}`).join("\n"));
        }
        return `export default ${JSON.stringify(buildPrograms(result.content, (message) => this.warn(message)))};`;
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
