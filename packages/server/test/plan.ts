import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Files } from "./fixtures.ts";

const folder = fileURLToPath(new URL("../../academic-content/test/fixtures/reading-plan/", import.meta.url));

/** The program with phases, short readings, a closing problem and planned stages that shows the format of the content. */
export const plan: Files = Object.fromEntries(readdirSync(folder).map((name) => [name, readFileSync(join(folder, name), "utf8")]));
export const rope = "exercise:physics.climbers-rope";
