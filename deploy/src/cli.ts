import { renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { changeRelease, ensureRunning, stop, urlOf, versionOf } from "./change.ts";
import { changeConfig, readConfig, type Config } from "./config.ts";
import { howTo, howToDeploy } from "./command.ts";
import { alone, ask } from "./control.ts";
import { forgetGivenUp, noteError } from "./errors.ts";
import { folderOf, homeFrom, Problem, readReleases, type Home, type Releases } from "./home.ts";
import { findOlderCopy } from "./older-copy.ts";
import { runCommand } from "./service.ts";
import { dateInSpanish, explain, inSpanish, remedyFor, sayChanges } from "./spanish.ts";
import { describeState, nameRelease } from "./state.ts";
import { supervise } from "./supervisor.ts";
import { update } from "./update.ts";
import { deleteTask, hasTask, runTask } from "./windows-task.ts";

const options = {
  "primera-vez": { type: "boolean", says: "Crea el estudio. Solo la primera vez en esta computadora" },
  "sin-pruebas": { type: "boolean", says: "Saltea las pruebas. Los tipos y el contenido se revisan igual" },
  datos: { type: "string", says: "Carpeta donde vive tu estudio" },
  puerto: { type: "string", says: "Puerto de esta computadora (4187)" },
  publica: { type: "string", says: "Dirección con la que lo publica Tailscale, o \"ninguna\"" },
  segunda: { type: "string", says: "Otra carpeta para las copias, mejor en otro disco, o \"ninguna\"" },
} as const;
type Option = keyof typeof options;

/** Something wrong in what was typed. */
class UsageError extends Error {}

interface Command {
  /** Without it, it is not for a person. */
  says?: string;
  options?: readonly Option[];
  run: (home: Home, values: Values) => void | Promise<void>;
}
type Values = ReturnType<typeof read>["values"];

const commands: Readonly<Record<string, Command>> = {
  actualizar: {
    says: "Pone en uso lo que hay en el proyecto (es lo mismo que npm run deploy)", options: ["primera-vez", "sin-pruebas"],
    run: (home, values) => alone(home, () => update(home, configOf(home), { isFirst: values["primera-vez"] ?? false, skipTests: values["sin-pruebas"] ?? false })),
  },
  configurar: { says: "Muestra la configuración, o cambia lo que le digas", options: ["datos", "puerto", "publica", "segunda"], run: configure },
  estado: { says: "Dice si está andando, con qué versión, cuándo fue la última copia y qué falló", run: async (home) => console.log(await describeState(home, ...installed(home))) },
  parar: { says: "Lo para hasta que lo arranques o vuelvas a entrar a Windows", run: (home) => alone(home, () => halt(home)) },
  arrancar: { says: "Lo arranca", run: (home) => alone(home, () => startAgain(home)) },
  volver: { says: "Vuelve a la versión que estaba antes. Otra vez volver lleva a la nueva", run: (home) => alone(home, () => goBack(home)) },
  recuperar: { says: "Recupera el estudio desde la última copia buena. Primero te dice qué cambiaría y te pregunta", run: (home) => alone(home, () => recover(home)) },
  desinstalar: { says: "Saca el programa de esta computadora. No toca tu estudio ni sus copias", run: (home) => alone(home, () => uninstall(home)) },
  supervise: { run: keepRunning },
};

try {
  await main(process.argv.slice(2));
} catch (error) {
  if (error instanceof UsageError) {
    console.error(`${error.message}\nPara ver qué se puede hacer: ${howTo(homeFrom(process.env), "").trimEnd()}`);
    process.exitCode = 2;
  } else {
    console.error(explain(error));
    process.exitCode = 1;
  }
}

async function main(args: readonly string[]): Promise<void> {
  const home = homeFrom(process.env);
  const { values, positionals: [name, ...rest] } = read(args);
  if (name === undefined && Object.keys(values).length === 0) return console.log(help(home));
  const command = name !== undefined && Object.hasOwn(commands, name) ? commands[name] : undefined;
  if (command === undefined) throw new UsageError(name === undefined ? "Falta decir qué hacer." : `No conozco "${name}".`);
  const foreign = [...rest, ...Object.keys(values).filter((option) => !command.options?.some((known) => known === option)).map((option) => `--${option}`)];
  if (foreign.length > 0) throw new UsageError(`"${name}" no lleva ${foreign.join(" ")}.`);
  await command.run(home, values);
}

function read(args: readonly string[]) {
  try {
    return parseArgs({ args: [...args], options, allowPositionals: true });
  } catch {
    throw new UsageError(`No entiendo: ${args.join(" ")}`);
  }
}

function help(home: Home): string {
  const lines = Object.entries(commands).flatMap(([name, { says, options: own = [] }]) => says === undefined ? [] : [
    `  ${name.padEnd(12)} ${says}`, ...own.map((option) => `      ${`--${option}`.padEnd(14)} ${options[option].says}`),
  ]);
  return `Atril en esta computadora.\n\n${howTo(home, "<qué hacer>")}\n\n${lines.join("\n")}`;
}

function configOf(home: Home): Config {
  const config = readConfig(home);
  if (config === undefined) throw new Problem(`Atril no está configurado en esta computadora. Empezá con: ${howTo(home, "configurar")}`);
  return config;
}

function installed(home: Home): [Config, Releases] {
  const config = configOf(home);
  const releases = readReleases(home);
  if (releases === undefined) throw new Problem(`Atril está configurado, pero todavía no está instalado. Se instala con: ${howToDeploy()}`);
  return [config, releases];
}

async function configure(home: Home, { datos, puerto, publica, segunda }: Values): Promise<void> {
  const said = { ...(datos !== undefined && { datos }), ...(puerto !== undefined && { puerto }), ...(publica !== undefined && { publica }), ...(segunda !== undefined && { segunda }) };
  const { dataDirectory, port, publicAddress, second } = changeConfig(home, said, process.env);
  console.log(`Tu estudio: ${dataDirectory}\nPuerto: ${port}\nDirección pública: ${publicAddress ?? "ninguna"}\nSegunda carpeta para las copias: ${second ?? "ninguna"}\nGuardado en ${home.config}`);
  if (Object.keys(said).length > 0 && await ask(home, "status") !== undefined) console.log(`Para que valga, escribí esto, una línea y después la otra:\n  ${howTo(home, "parar")}\n  ${howTo(home, "arrancar")}`);
}

async function halt(home: Home): Promise<void> {
  installed(home);
  const wasRunning = await stop(home);
  // Whoever stops it knows that it is stopped.
  forgetGivenUp(home);
  console.log(wasRunning ? `Atril quedó parado. Vuelve a arrancar solo cuando entres a Windows, o con: ${howTo(home, "arrancar")}` : "Atril ya estaba parado.");
}

async function startAgain(home: Home): Promise<void> {
  const [config] = installed(home);
  const outcome = await ensureRunning(home, () => runTask(home)).catch((error: unknown) => {
    throw new Problem(`${explain(error)}\nPara ver más: ${howTo(home, "estado")}`, { cause: error });
  });
  console.log(`Atril ${outcome === "already" ? "ya estaba" : "está"} andando en ${urlOf(config)}`);
}

async function goBack(home: Home): Promise<void> {
  const [{ dataDirectory }, { active, previous, copyBefore }] = installed(home);
  if (previous === null) throw new Problem("No hay otra versión guardada a la cual volver. No cambié nada.");
  console.log(`Ahora: ${nameRelease(home, active)}\nLa otra: ${nameRelease(home, previous)}`);
  const cannotRead = versionOf(home, previous) < versionOf(home, active);
  const copy = cannotRead ? findOlderCopy(dataDirectory, copyBefore, versionOf(home, previous)) : undefined;
  if (cannotRead) {
    if (copy === undefined) throw new Problem("La otra versión no puede leer el estudio como está ahora, y no hay una copia de antes de actualizar que se pueda usar. No cambié nada.");
    console.log(`La otra versión no puede leer el estudio como está ahora. Para volver, pondría la copia del ${dateInSpanish(copy.time)}, que tiene ${sayChanges(copy.changes)}.\n` +
      `${copy.lost === null ? "No pude contar qué tiene el estudio que esa copia no tiene. Todo eso dejaría" : `El estudio tiene ${sayChanges(copy.lost)} que esa copia no tiene. Dejarían`} de estar en el estudio. ` +
      "No se borra: lo que hay ahora queda en la misma carpeta con otro nombre.");
    if (!await isConfirmed()) return console.log("No cambié nada.");
  }
  const changed = await changeRelease(home, { to: previous, start: () => runTask(home), ...(copy === undefined ? {} : { restore: copy.file }) });
  if (changed.status === "changed") return console.log(`Listo. Atril está andando con la versión del ${nameRelease(home, previous)}.`);
  throw new Problem(`La otra versión no arrancó bien. ${changed.problem}\n${
    changed.status === "returned" ? "Dejé la que estaba, que sigue andando." : `Para ver qué pasa: ${howTo(home, "estado")}`}`);
}

/**
 * Says what would change and asks while Atril goes on, so closing the window leaves everything as it was. Only after a yes it stops,
 * and the service decides again what it has to put back.
 */
async function recover(home: Home): Promise<void> {
  const { dataDirectory, second } = configOf(home);
  const active = readReleases(home)?.active;
  const folder = active === undefined ? fileURLToPath(new URL("../..", import.meta.url)) : folderOf(home, active);
  const run = (answer = "") => {
    const result = runCommand(folder, ["recover", "--data", dataDirectory, ...(second === null ? [] : ["--second", second])], answer);
    // Without an answer it says that it did nothing. The question is asked here.
    return { ...result, stdout: result.stdout.replace(/Write yes to put this copy back: Nothing was changed\.\s*$/, "") };
  };
  const plan = run();
  if (plan.stdout.trim() !== "") console.log(inSpanish(plan.stdout));
  if (!plan.isWell) throw new Problem(`${inSpanish(plan.stderr)}${remedyFor(home, plan.stderr)}`);
  if (!plan.stdout.includes("The copy to put back is")) return;
  if (!await isConfirmed()) return console.log("No cambié nada.");

  const wasRunning = await stop(home);
  let failure: unknown;
  try {
    if (run().stdout !== plan.stdout) throw new Problem("Mientras contestabas se anotó algo más en el estudio, así que no lo cambié. Probá de nuevo.");
    const done = run("yes\n");
    if (!done.isWell) throw new Problem(inSpanish(done.stderr));
    console.log(inSpanish(done.stdout.slice(done.stdout.indexOf("Restored"))));
  } catch (error) {
    failure = error;
    throw error;
  } finally {
    if (wasRunning || (active !== undefined && hasTask(home))) {
      if (failure === undefined) await startAgain(home);
      // What it throws here would hide why the study could not be recovered.
      else await startAgain(home).catch((error: unknown) => { console.error(explain(error)); });
    }
  }
}

async function uninstall(home: Home): Promise<void> {
  await stop(home);
  deleteTask(home);
  for (const path of [home.releases, home.rehearsal, home.state, home.errors, home.gaveUp, home.launcher, home.command]) {
    rmSync(path, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
  console.log("Atril ya no está instalado en esta computadora.");
  let config: Config | undefined;
  try {
    config = readConfig(home);
  } catch {
    // Aside, so that Atril can be configured and installed again.
    const aside = join(home.folder, `config.damaged-${Date.now()}.json`);
    renameSync(home.config, aside);
    return console.log(`No toqué tu estudio, pero no puedo decirte dónde está: la configuración no se entiende. La dejé en ${aside}\n` +
      `Antes de instalar Atril de nuevo: ${howTo(home, "configurar")}`);
  }
  if (config === undefined) return;
  const { dataDirectory, second } = config;
  console.log(`Tu estudio y sus copias siguen en ${dataDirectory}${second === null ? "" : ` y en ${second}`}. No los toqué.\nLa configuración quedó en ${home.config}`);
}

/** Anything that is not a clear yes is a no, also when nobody can answer. */
async function isConfirmed(): Promise<boolean> {
  const input = createInterface({ input: process.stdin, output: process.stdout });
  const closed = new Promise<string>((resolve) => { input.once("close", () => resolve("")); });
  try {
    return /^\s*s[ií]\s*$/i.test(await Promise.race([input.question("Escribí sí para hacerlo, o cualquier otra cosa para dejar todo como está: "), closed]));
  } finally {
    input.close();
  }
}

/** What the scheduled task runs. Nobody sees what it writes. */
async function keepRunning(home: Home): Promise<void> {
  try {
    process.exitCode = await supervise(home);
  } catch (error) {
    noteError(home, error instanceof Error ? error.message : String(error));
    throw error;
  }
}
