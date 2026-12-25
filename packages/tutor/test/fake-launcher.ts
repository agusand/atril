/** The shape of the real one: a launcher that starts the engine behind it, on the same input and output. */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const engine = fileURLToPath(new URL("fake-engine.ts", import.meta.url));
const child = spawn(process.execPath, [engine, ...process.argv.slice(2)], { stdio: "inherit", windowsHide: true });
child.on("exit", (code) => process.exit(code ?? 1));
