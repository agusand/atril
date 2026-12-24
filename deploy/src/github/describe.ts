import { howTo } from "../command.ts";
import type { Home } from "../home.ts";
import { dateInSpanish, explain, sayChanges } from "../spanish.ts";
import { readConnection, readSendState } from "./connection.ts";
import { daysWithout, isLongWithout } from "./due.ts";

/** What `estado` says of the copies in GitHub. It only looks at what was written down here. */
export function describeGithub(home: Home, now: Date): string[] {
  let connection;
  try {
    connection = readConnection(home);
  } catch (error) {
    return [`Copia en GitHub: ${explain(error)} Para conectarla de nuevo: ${howTo(home, "conectar")}`];
  }
  if (connection === undefined) return [`Copia en GitHub: no está conectada. Para conectarla: ${howTo(home, "conectar")}`];
  const state = readSendState(home);
  const { lastWell, sent, apart, problem, isPublic } = state;
  // It can have gone well with nothing to send.
  const last = sent === null || lastWell === null ? "todavía no se envió nada" : `al día el ${dateInSpanish(lastWell)}, con ${sayChanges(sent.changes)}`;
  const lines = [`Copia en GitHub: ${connection.repository}, ${last}`];
  if (apart > 0) lines.push(`  Ahí también se guarda${apart === 1 ? " 1 copia" : `n ${apart} copias`} con algo que este estudio no tiene. No se borra${apart === 1 ? "" : "n"}.`);
  if (problem === null) return lines;
  if (isPublic) lines.push(`  ATENCIÓN: ${problem}`);
  else if (isLongWithout(state, connection.connectedAt, now)) lines.push(`  ATENCIÓN: hace ${daysWithout(lastWell, connection.connectedAt, now)} días que no se puede enviar. ${problem}`);
  else lines.push(`  La última vez no se pudo enviar. ${problem}`);
  return lines;
}
