import { copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { assemble, changedParts, discardOld, npm, sourcesOf, uncommittedIn } from "./assemble.ts";
import { changeRelease, type Changed } from "./change.ts";
import { howTo, howToDeploy, writeCommand } from "./command.ts";
import { urlOf, type Config } from "./config.ts";
import { ask } from "./control.ts";
import { checkPortIsFree } from "./free-port.ts";
import { folderOf, Problem, readRelease, readReleases, type Home, type Release } from "./home.ts";
import { NAMED_BY_FINGERPRINT, noteContent } from "./installed-contents.ts";
import { menuOf, OPEN, removeMenu, TURN_OFF, writeMenu } from "./menu.ts";
import { createStudy, discardRehearsal, rehearse } from "./rehearse.ts";
import { copyStudy } from "./service.ts";
import { explain } from "./spanish.ts";
import { nameRelease } from "./state.ts";
import { deleteTask, registerTask, runTask } from "./windows-task.ts";

export interface UpdateOptions {
  /** Creates the study. Only the person knows that there was none. */
  isFirst: boolean;
  skipTests: boolean;
}

const repository = fileURLToPath(new URL("../..", import.meta.url));

/** Checks what is in the repository, prepares a release with it and puts it in use. Until it is in use, nothing of what runs changes. */
export async function update(home: Home, config: Config, options: UpdateOptions): Promise<void> {
  if (existsSync(join(repository, "release.json"))) throw new Problem(`Actualizar se hace desde el proyecto, con: ${howToDeploy()}`);
  const before = readReleases(home);
  if (options.isFirst && before !== undefined) throw new Problem(`Atril ya está instalado y tiene un estudio. Para actualizarlo: ${howToDeploy()}`);
  checkContentIsCommitted();
  if (await ask(home, "status") === undefined) await checkPortIsFree(config.port);
  discardOld(home);
  discardRehearsal(home);

  const note = ({ id, commit }: Release) => noteContent(config.dataDirectory, { release: id, folder: folderOf(home, id), commit, now: new Date() });
  const release = await orSayNothingChanged(home, async () => {
    const prepared = await prepare(home, before === undefined ? undefined : readRelease(folderOf(home, before.active)), options);
    await tryWithCopy(home, config, prepared.id, before?.active ?? prepared.id, options.isFirst);
    if (!options.isFirst) await note(prepared);
    return prepared;
  });
  if (options.isFirst) {
    await step("Creo el estudio", async () => {
      await createStudy(home, config, release.id);
      await note(release);
    }).catch((error: unknown) => {
      throw new Problem(`${explain(error)}\n\nAtril no quedó instalado. Si el estudio llegó a crearse, seguí con: ${howToDeploy()}`, { cause: error });
    });
  }
  copyFileSync(new URL("launcher.mjs", import.meta.url), home.launcher);
  writeCommand(home);
  registerTask(home, config.startsWithWindows === true);
  writeMenu(home, menuOf(home));
  const changed = await step("Cambio a la versión nueva y miro que conteste", () => changeRelease(home, { to: release.id, start: () => runTask(home) }), ({ status }) => status === "changed");
  if (changed.status === "nothing-before") {
    deleteTask(home);
    removeMenu(menuOf(home));
  }
  if (changed.status !== "changed") throw new Problem(sayFailure(home, changed));
  discardOld(home);
  const isRunning = await ask(home, "status") !== undefined;
  console.log(`\nListo. Atril quedó ${isRunning ? "andando" : "instalado y apagado"}, con la versión del ${nameRelease(home, release.id)}.`);
  console.log(isRunning ? `En esta computadora: ${urlOf(config)}` : `Para estudiar, buscá "${OPEN}" en el menú Inicio. Al terminar, "${TURN_OFF}".`);
  if (isRunning && config.publicAddress !== null) console.log(`En tus otros dispositivos: ${config.publicAddress}/`);
}

/** The study keeps the fingerprint of what one had in view, and only Git says what that was. */
function checkContentIsCommitted(): void {
  const changed = uncommittedIn(repository, NAMED_BY_FINGERPRINT);
  if (changed.length === 0) return;
  throw new Problem(`Hay cambios sin guardar en Git en los programas de estudio:\n${changed.map((file) => `  ${file}`).join("\n")}\n` +
    "Si se usaran así, más adelante nadie podría saber qué decía una respuesta cuando la viste. Hay que guardarlos en Git (git commit) y probar de nuevo.\nAtril sigue como estaba.");
}

async function prepare(home: Home, active: Release | undefined, { skipTests }: UpdateOptions): Promise<Release> {
  const sources = sourcesOf(repository);
  await step("Reviso los tipos", () => npm(repository, "run", "typecheck") + npm(repository, "run", "typecheck:deploy"));
  await step("Reviso el contenido", () => npm(repository, "run", "check:content"));
  if (skipTests) console.log("· Pruebas: salteadas, como pediste.");
  else for (const part of changedParts(sources, active?.tested)) {
    await step(`Pruebo ${part}`, () => part === "deploy" ? npm(repository, "run", "test:deploy") : npm(repository, "run", "test", "--workspace", part));
  }
  await step("Construyo la aplicación", () => npm(repository, "run", "build"));
  const release = await step("Armo la versión completa", () => assemble(home, {
    repository, web: join(repository, "packages", "web", "dist"), now: new Date(), tested: skipTests ? active?.tested ?? {} : sources,
  }));
  if (changedParts(release.sources, sources).length === 0) return release;
  throw new Problem("Algo del proyecto cambió mientras preparaba la versión, así que no es lo mismo que revisé. Probá de nuevo.");
}

async function tryWithCopy(home: Home, config: Config, id: string, active: string, isFirst: boolean): Promise<void> {
  const copy = isFirst ? null : await step("Hago una copia del estudio", () => {
    try {
      return copyStudy(home, active, config);
    } catch (error) {
      if (!(error instanceof Problem)) throw error;
      throw new Problem(`${error.message}\nSi es la primera vez en esta computadora: ${howToDeploy("--primera-vez")}\nSi ya tenías algo anotado: ${howTo(home, "recuperar")}`);
    }
  });
  await step("Pruebo la versión nueva aparte, sin tocar el estudio", () => rehearse(home, config, id, copy));
}

function sayFailure(home: Home, { status, problem }: Exclude<Changed, { status: "changed" }>): string {
  const why = `La versión nueva no arrancó bien. ${problem}`;
  switch (status) {
    case "returned":
      return `${why}\nVolví a la versión anterior, que funciona. El estudio está como estaba.`;
    case "not-returned":
      return `${why}\nVolví a la versión anterior, pero tampoco contesta. El estudio no se borró. Mirá qué pasa con: ${howTo(home, "estado")}`;
    case "newer-study":
      return `${why}\nNo volví sola a la versión anterior, porque la nueva cambió la forma en que se guarda el estudio y la anterior ya no lo puede leer.\n` +
        `No se perdió nada. Fijate qué pasa con: ${howTo(home, "estado")}\nPara volver igual, con la copia de antes de actualizar: ${howTo(home, "volver")}`;
    case "unreadable":
      return `${why}\nQuise volver a la versión anterior, pero no puede leer algo que se anotó con la nueva. Dejé puesta la nueva, y no se perdió nada.\n` +
        `Fijate qué pasa con: ${howTo(home, "estado")}`;
    case "nothing-before":
      return `${why}\nNo había una versión anterior, así que Atril quedó sin instalar. El estudio no se tocó.`;
  }
}

/** The release that was not used stays until the next update, which deletes it if it is one too many. */
async function orSayNothingChanged<T>(home: Home, work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    // One that is half done only takes space, which may be what was missing.
    try {
      discardOld(home);
    } catch {
      // The next update tries again.
    }
    throw new Problem(`${explain(error)}\n\nNo cambié nada: Atril sigue como estaba.`, { cause: error });
  }
}

/** Says what it is doing and how long it took, because some steps take a while. */
async function step<T>(name: string, work: () => T | Promise<T>, isWell: (result: T) => boolean = () => true): Promise<T> {
  process.stdout.write(`· ${name}… `);
  const begun = Date.now();
  try {
    const result = await work();
    console.log(`${isWell(result) ? "listo" : "no salió"} (${Math.round((Date.now() - begun) / 1000)} s).`);
    return result;
  } catch (error) {
    console.log("no salió.");
    throw error;
  }
}
