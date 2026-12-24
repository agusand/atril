import { readFileSync } from "node:fs";
import { enableCompileCache } from "node:module";
import { fileURLToPath } from "node:url";

// Copied to the folder where Atril is installed. The scheduled task and `atril.cmd` run it, so neither knows of releases, and
// going back to one brings back all of its code. It uses nothing else, because it has to work with every release.
// It is JavaScript, with its types checked, because Node would load the compiler of TypeScript for it alone, and keep it in memory.
process.env["ATRIL_HOME"] = fileURLToPath(new URL(".", import.meta.url)).replace(/[\\/]$/, "");
const active = readActive();
if (active === undefined) {
  console.error(`No puedo entender el archivo ${process.env["ATRIL_HOME"]}\\releases.json, que dice qué versión de Atril usar.\n` +
    "Tu estudio está en otra carpeta. Para instalar Atril de nuevo, desde la carpeta del proyecto:\n  npm run atril -- desinstalar\n  npm run deploy");
  process.exitCode = 1;
} else {
  const release = new URL(`releases/${active}/`, import.meta.url);
  // What Node compiles stays with the release. Without it, each process loads the compiler of TypeScript, which takes memory. The
  // variable is for the processes that this one starts.
  process.env["NODE_COMPILE_CACHE"] = fileURLToPath(new URL("cache", release));
  enableCompileCache(process.env["NODE_COMPILE_CACHE"]);
  await import(new URL(`deploy/src/${process.argv[2] === "supervise" ? "keep-running" : "cli"}.ts`, release).href);
}

/** @returns {string | undefined} */
function readActive() {
  try {
    /** @type {unknown} */
    const state = JSON.parse(readFileSync(new URL("releases.json", import.meta.url), "utf8"));
    return typeof state === "object" && state !== null && "active" in state && typeof state.active === "string" ? state.active : undefined;
  } catch {
    return undefined;
  }
}
