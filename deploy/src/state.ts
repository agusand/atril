import { join } from "node:path";
import { namesIn } from "../../packages/server/src/copies.ts";
import { aheadOf, backupsAnswer, type BackupsAnswer } from "../../packages/server/src/protocol.ts";
import { urlOf } from "./change.ts";
import { howTo } from "./command.ts";
import type { Config } from "./config.ts";
import { ask } from "./control.ts";
import { readErrors } from "./errors.ts";
import { folderOf, readRelease, type Home, type Releases } from "./home.ts";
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
    status === undefined ? `Atril está parado. Para arrancarlo: ${howTo(home, "arrancar")}`
      : why === undefined ? `Atril está andando desde el ${dateInSpanish(status.since)}.`
      : `Atril está intentando arrancar, pero todavía no contesta bien. ${why}`,
    `Versión: ${nameRelease(home, status?.release ?? active)}`,
    `La otra versión guardada, a la que lleva "volver": ${previous === null ? "no hay" : nameRelease(home, previous)}`,
    `En esta computadora: ${urlOf(config)}`,
    `En tus otros dispositivos: ${config.publicAddress === null ? "no está publicado" : `${config.publicAddress}/`}`,
    `Tu estudio: ${config.dataDirectory}`,
    ...(copies === undefined ? describeNames(home, config) : describeCopies(home, copies)),
    `Arranca con Windows: ${hasTask(home) ? "sí" : "no. Se arregla con: npm run deploy"}`,
  ];
  const errors = readErrors(home).slice(-SHOWN_ERRORS);
  lines.push(errors.length === 0 ? "Últimos errores: ninguno" : "Últimos errores:", ...errors.map(({ time, said }) => `  ${dateInSpanish(time)}: ${reasonIn(said)}${remedyFor(home, said)}`));
  if (errors.length > 0) lines.push(`  El detalle, en inglés, está en ${home.errors} y en ${join(config.dataDirectory, "service.log")}`);
  return lines.join("\n");
}

export function nameRelease(home: Home, id: string): string {
  const release = readRelease(folderOf(home, id));
  if (release === undefined) return `${id} (falta su carpeta)`;
  return `${dateInSpanish(release.builtAt)} (${release.commit}${release.hasUncommitted ? ", con cambios sin guardar en Git" : ""})`;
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
  const ahead = aheadOf(copies);
  if (ahead) lines.push(`Atención: la copia del ${dateInSpanish(ahead.time)} tiene cosas que el estudio no tiene (${ahead.missing}). Para verlo, sin cambiar nada hasta que digas que sí: ${howTo(home, "recuperar")}`);
  return lines;
}

const sayNoSecond = (home: Home) => `no hay. Si se rompe el disco se pierden el estudio y las copias. Para elegir una: ${howTo(home, "configurar --segunda <carpeta>")}`;

function sayLast(time: string | null | undefined): string {
  return time ? dateInSpanish(time) : "todavía no hay";
}

function sayTrouble({ failure }: BackupsAnswer["main"]): string {
  return failure === null ? "" : `. La última vez no se pudo hacer (${failure})`;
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
