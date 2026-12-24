import { join } from "node:path";
import { namesIn } from "../../packages/server/src/copies.ts";
import { aheadOf, backupsAnswer, type BackupsAnswer } from "../../packages/server/src/protocol.ts";
import { howTo, howToDeploy } from "./command.ts";
import { urlOf, type Config } from "./config.ts";
import { ask, type Status } from "./control.ts";
import { readErrors, readGivenUp } from "./errors.ts";
import { readSendState } from "./github/connection.ts";
import { describeGithub } from "./github/describe.ts";
import { folderOf, readRelease, readReleases, type Home, type Releases } from "./home.ts";
import { OPEN, TURN_OFF } from "./menu.ts";
import { whyNotServing } from "./service.ts";
import { dateInSpanish, reasonIn, remedyFor } from "./spanish.ts";
import { hasTask } from "./windows-task.ts";

const SHOWN_ERRORS = 3;

/** What `estado` says. It only looks. */
export async function describeState(home: Home, config: Config, { active, previous }: Releases): Promise<string> {
  const status = await ask(home, "status");
  const why = status === undefined ? undefined : await whyNotServing(urlOf(config), status.release);
  const copies = status === undefined ? undefined : await copiesOf(urlOf(config));
  const lines = [
    ...sayWhetherItRuns(home, status, why, previous !== null),
    `Versión: ${nameRelease(home, status?.release ?? active)}`,
    `La otra versión guardada, a la que lleva "volver": ${previous === null ? "no hay" : nameRelease(home, previous)}`,
    `En esta computadora: ${urlOf(config)}`,
    `En tus otros dispositivos: ${config.publicAddress === null ? "no está publicado" : `${config.publicAddress}/`}`,
    `Tu estudio: ${config.dataDirectory}`,
    ...(copies === undefined ? describeNames(home, config) : describeCopies(home, copies)),
    ...describeGithub(home, new Date()),
    sayHowItStarts(home, config),
  ];
  const errors = readErrors(home).slice(-SHOWN_ERRORS);
  lines.push(errors.length === 0 ? "Últimos errores: ninguno" : "Últimos errores:", ...errors.map(({ time, said }) => `  ${dateInSpanish(time)}: ${reasonIn(said)}${remedyFor(home, said)}`));
  if (errors.length > 0) lines.push(`  El detalle, en inglés, está en ${home.errors} y en ${join(config.dataDirectory, "service.log")}`);
  return lines.join("\n");
}

export function sayHowItStarts(home: Home, { startsWithWindows }: Config): string {
  if (startsWithWindows === null) return "Cómo se prende: te lo pregunta al instalarlo";
  const change = (inicio: string) => howTo(home, `configurar --inicio ${inicio}`);
  const broken = readReleases(home) !== undefined && !hasTask(home) ? `. Falta su tarea en Windows, así que no se puede prender. Se arregla con: ${howToDeploy()}` : "";
  if (startsWithWindows) return `Se prende solo, al entrar a Windows${broken}. Para prenderlo vos: ${change("a-mano")}`;
  return `Se prende a mano, con "${OPEN}" y "${TURN_OFF}" en el menú Inicio${broken}. Para que se prenda solo: ${change("con-windows")}`;
}

function sayWhetherItRuns(home: Home, status: Status | undefined, why: string | undefined, hasOther: boolean): string[] {
  if (status !== undefined) {
    if (why === undefined) return [`Atril está andando desde el ${dateInSpanish(status.since)}.`];
    if (status.failures > 0) return [`Atril se cayó y está intentando arrancar de nuevo (van ${status.failures}). ${why}`];
    return [`Atril está prendido, pero no contesta bien. ${why}`, `  Si recién arrancó, esperá un minuto. Para arrancarlo de nuevo: ${howTo(home, "arrancar")}`];
  }
  const gaveUp = readGivenUp(home);
  if (gaveUp === undefined) return [`Atril está parado. Para arrancarlo: ${howTo(home, "arrancar")}`];
  return [
    `${gaveUp.falls === 1 ? `Atril no pudo arrancar el ${dateInSpanish(gaveUp.time)}.` : `Atril dejó de intentar arrancar el ${dateInSpanish(gaveUp.time)}, porque se cayó varias veces seguidas.`} ${reasonIn(gaveUp.said)}${remedyFor(home, gaveUp.said)}`,
    `  Para probar otra vez: ${howTo(home, "arrancar")}`,
    ...(hasOther ? [`  Para usar la otra versión guardada: ${howTo(home, "volver")}`] : []),
  ];
}

export function nameRelease(home: Home, id: string): string {
  const release = readRelease(folderOf(home, id));
  if (release === undefined) return `${id} (falta su carpeta)`;
  return `${dateInSpanish(release.builtAt)} (${release.commit.slice(0, 7)}${release.hasUncommitted ? ", con cambios sin guardar en Git" : ""})`;
}

/** Only the service can say more. The names are enough to know of when they are. */
function describeNames(home: Home, { dataDirectory, second }: Config): string[] {
  const last = namesIn(join(dataDirectory, "backups"))[0]?.time;
  return [`Última copia: ${sayLast(last)}`, `Segunda carpeta: ${second ?? sayNoSecond(home)}`];
}

/** From what the service answers. */
export function describeCopies(home: Home, copies: Pick<BackupsAnswer, "main" | "second">): string[] {
  const { main, second: other } = copies;
  const lines = [`Última copia: ${sayLast(main.last)}${sayTrouble(main)}`];
  lines.push(other === null ? `Segunda carpeta: ${sayNoSecond(home)}` : `Segunda carpeta: ${other.folder}. Última copia: ${sayLast(other.last)}${sayTrouble(other)}${
    other.sameVolume ? ". Ojo: está en el mismo disco que el estudio" : ""}`);
  const newer = [main, ...(other === null ? [] : [other])].flatMap(newerIn).length;
  if (newer > 0) lines.push(`Hay ${newer === 1 ? "1 copia" : `${newer} copias`} de una versión más nueva de Atril, que esta no puede leer. No ${newer === 1 ? "está dañada" : "están dañadas"}, y se van a poder usar cuando actualices.`);
  const ahead = aheadOf(copies);
  if (ahead) lines.push(`Atención: la copia del ${dateInSpanish(ahead.time)} tiene cosas que el estudio no tiene (${ahead.missing}). Para verlo, sin cambiar nada hasta que digas que sí: ${howTo(home, "recuperar")}`);
  return lines;
}

const sayNoSecond = (home: Home) => readSendState(home).sent !== null ? "no hay" : `no hay. Si se rompe el disco se pierden el estudio y las copias. Para elegir una: ${howTo(home, "configurar --segunda <carpeta>")}`;

function sayLast(time: string | null | undefined): string {
  return time ? dateInSpanish(time) : "todavía no hay";
}

/** The codes of the service, for the person. One that is not here is shown as it is. */
const failures: Readonly<Record<string, string>> = {
  damaged: "el estudio está dañado", "newer-database": "hay algo de una versión más nueva de Atril", "disk-full": "el disco está lleno",
  "read-only": "no se puede escribir ahí", locked: "otro programa lo está usando", "in-use": "se estaba haciendo otra copia",
  "copy-failed": "no se pudo escribir ahí", "cannot-open": "no se pudo abrir la carpeta",
};

function sayTrouble({ failure }: BackupsAnswer["main"]): string {
  return failure === null ? "" : `. La última vez no se pudo hacer: ${failures[failure] ?? failure}`;
}

/** The copies that a newer version wrote. Only the services that tell them apart say them. */
function newerIn(folder: object): unknown[] {
  return "newer" in folder && Array.isArray(folder.newer) ? folder.newer : [];
}

/** Undefined when it does not answer, or it is a release that says it in another way. */
async function copiesOf(url: string): Promise<BackupsAnswer | undefined> {
  try {
    const answer = await fetch(new URL("api/1/backups", url), { signal: AbortSignal.timeout(5000) });
    return backupsAnswer.safeParse(await answer.json()).data;
  } catch {
    return undefined;
  }
}
