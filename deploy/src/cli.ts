import { spawn } from "node:child_process";
import { existsSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { changeRelease, ensureRunning, stop, versionOf } from "./change.ts";
import { askPerson, isConfirmed } from "./ask-person.ts";
import { changeConfig, readConfig, urlOf, type Config } from "./config.ts";
import { howTo, howToDeploy } from "./command.ts";
import { alone, ask } from "./control.ts";
import { forgetGivenUp } from "./errors.ts";
import { bring, forgetBrought } from "./github/bring.ts";
import { connect, disconnect, hasAnyConnection } from "./github/connect.ts";
import { readConnection, readSendState } from "./github/connection.ts";
import { gh } from "./github/gh.ts";
import { isDue, newestName } from "./github/due.ts";
import { sendWithoutWaiting } from "./github/keep-sending.ts";
import { send } from "./github/send.ts";
import { warnIfNeeded } from "./github/warn.ts";
import { folderOf, homeFrom, Problem, readReleases, type Home, type Releases } from "./home.ts";
import { findOlderCopy } from "./older-copy.ts";
import { menuOf, OPEN, removeMenu } from "./menu.ts";
import { copyStudy, runCommand } from "./service.ts";
import { dateInSpanish, explain, inSpanish, remedyFor, sayBytes, sayChanges } from "./spanish.ts";
import { describeState, nameRelease, sayHowItStarts } from "./state.ts";
import { update } from "./update.ts";
import { deleteTask, hasTask, registerTask, runTask } from "./windows-task.ts";

const options = {
  inicio: { type: "string", says: "Cómo se prende: con-windows o a-mano" },
  "primera-vez": { type: "boolean", says: "Crea el estudio. Solo la primera vez en esta computadora" },
  "sin-pruebas": { type: "boolean", says: "Saltea las pruebas. Los tipos y el contenido se revisan igual" },
  datos: { type: "string", says: "Carpeta donde vive tu estudio" },
  puerto: { type: "string", says: "Puerto de esta computadora (4187)" },
  publica: { type: "string", says: "Dirección con la que lo publica Tailscale, o \"ninguna\"" },
  segunda: { type: "string", says: "Otra carpeta para las copias, mejor en otro disco, o \"ninguna\"" },
  github: { type: "boolean", says: "Trae primero la mejor copia que haya en GitHub" },
  repositorio: { type: "string", says: "Nombre del repositorio, si no es atril-copias" },
} as const;
type Option = keyof typeof options;

/** Long enough to read, in a window that then closes, that it is off. */
const READ_MS = 2500;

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
    run: (home, values) => alone(home, async () => update(home, await withStart(home, configOf(home)), { isFirst: values["primera-vez"] ?? false, skipTests: values["sin-pruebas"] ?? false })),
  },
  configurar: {
    says: "Muestra la configuración, o cambia lo que le digas", options: ["datos", "puerto", "publica", "segunda", "inicio"],
    // How it starts is also in the scheduled task, which an update writes too.
    run: (home, values) => values.inicio === undefined ? configure(home, values) : alone(home, () => configure(home, values)),
  },
  estado: { says: "Dice si está andando, con qué versión, cuándo fue la última copia y qué falló", run: async (home) => console.log(await describeState(home, ...installed(home))) },
  parar: { says: "Hace una copia de lo que anotaste y lo apaga", run: (home) => alone(home, () => halt(home)) },
  arrancar: { says: "Lo prende", run: (home) => alone(home, () => startAgain(home)) },
  volver: { says: "Vuelve a la versión que estaba antes. Otra vez volver lleva a la nueva", run: (home) => alone(home, () => goBack(home)) },
  recuperar: { says: "Recupera el estudio desde la última copia buena. Primero te dice qué cambiaría y te pregunta", options: ["github", "repositorio"], run: startRecovery },
  conectar: { says: "Conecta un repositorio privado de GitHub para la segunda copia. Primero te dice qué se envía y te pregunta", options: ["repositorio"], run: (home, values) => alone(home, async () => { await connectGithub(home, values); }) },
  enviar: { says: "Envía ahora la última copia a GitHub", run: sendNow },
  desconectar: { says: "Deja de enviar copias a GitHub. Las que ya están ahí quedan", run: (home) => alone(home, () => disconnect(home, { gh, say })) },
  desinstalar: { says: "Saca el programa de esta computadora. No toca tu estudio ni sus copias", run: (home) => alone(home, () => uninstall(home)) },
  "open-from-menu": { run: (home) => fromMenu(home, () => openApplication(home)) },
  "stop-from-menu": { run: (home) => fromMenu(home, () => turnOff(home)) },
  "send-copies": { run: sendApart },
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

async function configure(home: Home, { datos, puerto, publica, segunda, inicio }: Values): Promise<void> {
  const said = { ...(datos !== undefined && { datos }), ...(puerto !== undefined && { puerto }), ...(publica !== undefined && { publica }), ...(segunda !== undefined && { segunda }) };
  const config = changeConfig(home, { ...said, ...(inicio !== undefined && { inicio }) }, process.env);
  if (inicio !== undefined && readReleases(home) !== undefined) registerTask(home, config.startsWithWindows === true);
  const { dataDirectory, port, publicAddress, second } = config;
  console.log(`Tu estudio: ${dataDirectory}\nPuerto: ${port}\nDirección pública: ${publicAddress ?? "ninguna"}\nSegunda carpeta para las copias: ${second ?? "ninguna"}\n${sayHowItStarts(home, config)}\nGuardado en ${home.config}`);
  if (readReleases(home) === undefined) {
    console.log(`\nPara instalarlo por primera vez: ${howToDeploy("--primera-vez")}\nSi ya tenías un estudio en otra computadora, antes traelo de GitHub: ${howTo(home, "recuperar --github")}`);
  }
  if (Object.keys(said).length > 0 && await ask(home, "status") !== undefined) console.log(`Para que valga, escribí esto, una línea y después la otra:\n  ${howTo(home, "parar")}\n  ${howTo(home, "arrancar")}`);
}

/** The first installation asks how it starts, before it does anything. */
async function withStart(home: Home, config: Config): Promise<Config> {
  if (config.startsWithWindows !== null) return config;
  console.log("¿Cómo querés que se prenda Atril?\n\n" +
    "  1. Solo, cuando entrás a Windows.\n     Está siempre listo, también desde tus otros dispositivos. Ocupa unos 100 MB de memoria todo el tiempo, aunque no estudies.\n\n" +
    `  2. A mano, cuando vas a estudiar.\n     Se prende y se apaga con doble clic, en el menú Inicio. Apagado no ocupa memoria, pero tampoco se abre desde tus otros dispositivos.\n\n` +
    "Lo podés cambiar cuando quieras.");
  const answer = (await askPerson("Escribí 1 o 2: ")).trim();
  if (answer === "1" || answer === "2") {
    console.log("Anotado.\n");
    return changeConfig(home, { inicio: answer === "1" ? "con-windows" : "a-mano" }, process.env);
  }
  throw new Problem(`No entendí cuál querés, así que no seguí. No cambié nada. Probá de nuevo, o decilo antes con una de estas:\n  ${howTo(home, "configurar --inicio con-windows")}\n  ${howTo(home, "configurar --inicio a-mano")}`);
}

/** The window of a shortcut closes when this ends, so a failure waits until it is read. */
async function fromMenu(home: Home, work: () => Promise<void>): Promise<void> {
  try {
    await alone(home, work);
  } catch (error) {
    console.error(explain(error));
    await askPerson("\nApretá Enter para cerrar esta ventana. ");
    process.exitCode = 1;
  }
}

async function openApplication(home: Home): Promise<void> {
  console.log("Prendiendo Atril…");
  await startAgain(home);
  // The program of Windows that opens an address in the browser of the person.
  spawn(join(process.env["SystemRoot"] ?? "C:\\Windows", "System32", "rundll32.exe"), ["url.dll,FileProtocolHandler", urlOf(configOf(home))], { detached: true, stdio: "ignore" }).unref();
}

async function turnOff(home: Home): Promise<void> {
  console.log("Apagando Atril…");
  await halt(home);
  await setTimeout(READ_MS);
}

async function halt(home: Home): Promise<void> {
  const [config, { active }] = installed(home);
  const wasRunning = await stop(home);
  // Whoever stops it knows that it is stopped.
  forgetGivenUp(home);
  if (!wasRunning) return console.log("Atril ya estaba parado.");
  console.log(`Atril quedó parado. ${config.startsWithWindows ? "Vuelve a prenderse solo cuando entres a Windows. Para prenderlo antes" : "Para prenderlo"}: "${OPEN}" en el menú Inicio, o ${howTo(home, "arrancar")}`);
  // The service copies when it starts and each day. Whoever studies for an hour and stops it would have today's work only in one place.
  if (copyStudy(home, active, config) !== null) console.log("Lo que anotaste ya está en una copia.");
  if (sendWithoutWaiting(home)) console.log("También va a GitHub, aparte: no hace falta esperar.");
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
  if (changed.status === "changed") return console.log(`Listo. Atril quedó ${await ask(home, "status") === undefined ? "apagado, " : "andando "}con la versión del ${nameRelease(home, previous)}.`);
  throw new Problem(`La otra versión no arrancó bien. ${changed.problem}\n${
    changed.status === "returned" ? "Dejé la que estaba, que funciona." : `Para ver qué pasa: ${howTo(home, "estado")}`}`);
}

/**
 * Says what would change and asks while Atril goes on, so closing the window leaves everything as it was. Only after a yes it stops,
 * and the service decides again what it has to put back.
 */
async function recover(home: Home, copies?: string): Promise<void> {
  const { dataDirectory, second: usual, startsWithWindows } = configOf(home);
  const second = copies ?? usual;
  const active = readReleases(home)?.active;
  const folder = active === undefined ? fileURLToPath(new URL("../..", import.meta.url)) : folderOf(home, active);
  const isNew = !hadStudy(dataDirectory);
  const run = (answer = "") => {
    const result = runCommand(folder, ["recover", "--data", dataDirectory, ...(second === null ? [] : ["--second", second])], answer);
    // Without an answer it says that it did nothing. The question is asked here.
    return { ...result, stdout: result.stdout.replace(/Write yes to put this copy back: Nothing was changed\.\s*$/, "") };
  };
  const plan = run();
  if (plan.stdout.trim() !== "") console.log(inSpanish(isNew ? withoutLoss(plan.stdout) : plan.stdout));
  if (isNew && plan.isWell) console.log("En esta computadora todavía no hay un estudio, así que no se pierde nada.");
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
    if (wasRunning || (active !== undefined && startsWithWindows === true && hasTask(home))) {
      if (failure === undefined) await startAgain(home);
      // What it throws here would hide why the study could not be recovered.
      else await startAgain(home).catch((error: unknown) => { console.error(explain(error)); });
    }
  }
}

/** Whether there is a study in a folder, or signs that there was one. */
function hadStudy(dataDirectory: string): boolean {
  return existsSync(dataDirectory) && readdirSync(dataDirectory).some((name) => /^(?:personal\.db|content\.db|backups|restoring\.partial|replaced-)/.test(name));
}

/** Where there was no study, the service speaks of one that it could not read. */
function withoutLoss(said: string): string {
  return said.split(/\r?\n/).filter((line) => !/^The study cannot be read, so |^What is there now is not deleted/.test(line)).join("\n");
}

async function startRecovery(home: Home, values: Values): Promise<void> {
  if (values.repositorio !== undefined && !values.github) throw new UsageError('"--repositorio" va junto con --github.');
  await alone(home, () => (values.github ? recoverFromGithub(home, values) : recover(home)));
}

/** The best copy that is in GitHub goes on with the usual recovery, which decides if it is better than those here. */
async function recoverFromGithub(home: Home, values: Values): Promise<void> {
  configOf(home);
  const connected = readConnection(home)?.repository;
  const { repositorio } = values;
  if (connected !== undefined && repositorio !== undefined && connected.split("/")[1] !== repositorio) {
    throw new Problem(`Atril está conectado con ${connected}, y no con "${repositorio}". No cambié nada. Para usar ese otro, primero: ${howTo(home, `conectar --repositorio ${repositorio}`)}`);
  }
  if (connected === undefined && !await connectGithub(home, values, true)) return;
  try {
    const { folder, copy, isLatest, other } = await bring(home);
    console.log(`Traje de GitHub la copia del ${dateInSpanish(copy.time)}, con ${sayChanges(copy.changes)}. Llegó entera.`);
    if (other !== undefined) {
      console.log(`OJO: en GitHub hay además otra copia con cosas que esta no tiene, del ${dateInSpanish(other.time)}, con ${sayChanges(other.changes)} (${sayBytes(other.bytes)}). ` +
        "No la traje, y sigue ahí. El archivo LEEME.md del repositorio dice cómo bajarla.");
    } else if (!isLatest) console.log("No es la última que se envió, pero es la que más cosas tiene. La otra sigue en GitHub.");
    await recover(home, folder);
  } finally {
    forgetBrought(home);
  }
}

async function connectGithub(home: Home, { repositorio }: Values, mustExist = false): Promise<boolean> {
  configOf(home);
  if (!await connect(home, { gh, say, confirm: isConfirmed, mustExist, ...(repositorio === undefined ? {} : { name: repositorio }) })) {
    console.log("No cambié nada.");
    return false;
  }
  if (!mustExist) await sendNow(home);
  return true;
}

async function sendNow(home: Home): Promise<void> {
  const sent = await send(home);
  if (sent.status === "nothing-yet") return console.log("Todavía no hay ninguna copia para enviar. La primera se envía sola cuando se haga.");
  console.log(sent.status === "sent" ? `Copia enviada a GitHub, con ${sayChanges(sent.changes)}.` : `GitHub ya tenía la última copia, con ${sayChanges(sent.changes)}.`);
  if (sent.apart > 0) console.log(`Ahí también se guarda lo que este estudio no tiene (copias: ${sent.apart}). No se borra.`);
}

/** What the supervisor starts. How it went is written down for `estado`, and nobody sees what it says. */
async function sendApart(home: Home): Promise<void> {
  if (isDue(readSendState(home), newestName(configOf(home).dataDirectory), new Date())) await send(home).catch(() => { process.exitCode = 1; });
  await warnIfNeeded(home, new Date());
}

function say(line: string): void {
  console.log(line);
}

async function uninstall(home: Home): Promise<void> {
  await stop(home);
  // Before the rest: while a copy is being sent it refuses, and then the installation is still whole.
  if (hasAnyConnection(home)) await disconnect(home, { gh, say });
  deleteTask(home);
  removeMenu(menuOf(home));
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
