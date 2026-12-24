import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Copied to the folder where Atril is installed. The scheduled task and `atril.cmd` run it, so neither knows of releases, and
// going back to one brings back all of its code. It uses nothing else, because it has to work with every release.
process.env["ATRIL_HOME"] = fileURLToPath(new URL(".", import.meta.url)).replace(/[\\/]$/, "");
const active = readActive();
if (active === undefined) {
  console.error(`No puedo entender el archivo ${process.env["ATRIL_HOME"]}\\releases.json, que dice qué versión de Atril usar.\n` +
    "Tu estudio está en otra carpeta. Para instalar Atril de nuevo, desde la carpeta del proyecto:\n  npm run atril -- desinstalar\n  npm run deploy");
  process.exitCode = 1;
} else await import(new URL(`releases/${active}/deploy/src/cli.ts`, import.meta.url).href);

function readActive(): string | undefined {
  try {
    const state: unknown = JSON.parse(readFileSync(new URL("releases.json", import.meta.url), "utf8"));
    return typeof state === "object" && state !== null && "active" in state && typeof state.active === "string" ? state.active : undefined;
  } catch {
    return undefined;
  }
}
