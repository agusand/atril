import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Copied to the folder where Atril is installed. The scheduled task and `atril.cmd` run it, so neither knows of releases, and
// going back to one brings back all of its code. It uses nothing else, because it has to work with every release.
process.env["ATRIL_HOME"] = fileURLToPath(new URL(".", import.meta.url)).replace(/[\\/]$/, "");
const state: unknown = JSON.parse(readFileSync(new URL("releases.json", import.meta.url), "utf8"));
if (typeof state !== "object" || state === null || !("active" in state) || typeof state.active !== "string") throw new Error("releases.json names no release.");
await import(new URL(`releases/${state.active}/deploy/src/cli.ts`, import.meta.url).href);
