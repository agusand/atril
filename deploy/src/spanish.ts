// What the service says in English, for the person who uses the commands. The tests compare it with the real service, so a
// sentence that changes there is noticed here. What is not known stays as it is: it is better than hiding it.

import { howTo } from "./command.ts";
import type { Home } from "./home.ts";

type Said = readonly [pattern: RegExp, spanish: string | ((...found: string[]) => string)];

const changes = (count = "") => count === "1" ? "1 cambio" : `${count} cambios`;

const sentences: readonly Said[] = [
  // Why it does not start.
  [/^Port (\d+) is in use by another program\..*$/, "El puerto $1 lo está usando otro programa."],
  [/^.* is in use by the study service\..*$/, "Otro Atril está usando este estudio."],
  [/^.* was written by a newer version of the application.*$/, "El estudio lo escribió una versión más nueva de Atril, y esta no lo puede leer."],
  [/^(.*) is in use by another (?:process|operation)\..*$/, "El archivo $1 lo está usando otro programa. Probá de nuevo en un rato."],
  [/^Another copy is being made in (.*?)\. .*$/, "Se está haciendo otra copia en $1. Probá de nuevo cuando termine."],
  [/^(.*) cannot be written\..*$/, "No puedo escribir en $1. Fijate si es de solo lectura."],
  [/^(.*) could not be written: (.*)$/, "No puedo escribir en $1. Windows dice: $2"],
  [/^(.*) could not grow because the disk is full\..*$/, "El disco está lleno, así que no puedo escribir en $1. Liberá espacio y probá de nuevo."],
  [/^(.*) could not be opened\..*$/, "No puedo abrir $1. Fijate si su carpeta existe y se puede escribir en ella."],
  [/^(.*content\.db) (?:is damaged|has data that this version cannot read|was made by an earlier version).*$/,
    "La copia del contenido, $1, no sirve. Borrala con Atril parado: no tiene nada tuyo, y se hace de nuevo."],
  [/^(.*?) has data that this version cannot read\..*$/, "El archivo $1 está dañado. No se borró nada."],
  [/^(.*) is another database, not the one that belongs there\..*$/, "El archivo $1 no es el del estudio. No lo cambié."],
  [/^Migration \d+ of (.*) failed, and the data is as it was before it\..*$/, "No pude pasar $1 a la forma nueva de guardar el estudio. Quedó como estaba."],
  [/^(.*) is in the same folder as the data, so it is not a second place\..*$/, "La carpeta $1 está adentro de la del estudio, así que no es un segundo lugar."],
  [/^(.*) is inside the repository, where .*$/, "La carpeta $1 está adentro del repositorio, donde no van tus datos."],
  [/^(.*) is inside OneDrive, which .*$/, "La carpeta $1 está adentro de OneDrive, que puede dañar el estudio."],
  [/^("[^"]*") is not a public address such as .*$/, "$1 no es una dirección pública como https://nombre.ejemplo.ts.net:8443."],
  [/^(.*?) is damaged(?!.* too).*$/, "El archivo $1 está dañado. No se borró nada."],
  [/^A restore did not end.*$/, "Una recuperación quedó por la mitad."],
  [/^(.*personal\.db) (?:does not exist|is empty|has no tables)\..*$/, "No encuentro el estudio en $1."],
  [/^(.*personal\.db) already exists\..*$/, "Ya hay un estudio en $1. Probá sin --primera-vez."],
  [/^(.*) (?:does not exist|is not a file)\.$/, "No existe $1."],
  [/^(.*) (?:is empty|has nothing)\.$/, "El archivo $1 no tiene nada."],
  [/^(.*) has nothing, but it seems that it existed.*$/, "Falta $1, pero parece que existía."],
  // From the supervisor, when the service said nothing.
  [/^The service ended with code .*$/, "El servicio se cerró de golpe, sin decir por qué."],
  // What recovering says.
  [/^The study in (.*) is as it was written, and has everything that the copies have(, except .*)?\.$/,
    (_all, folder, except) => `El estudio de ${folder} está bien y tiene todo lo que tienen las copias${except ? ", salvo lo que ya dijiste que no te hace falta" : ""}.`],
  [/^Copies with those changes: (\d+)\..*$/, "Copias con esos cambios: $1. No se borran."],
  [/^(?:Write yes to put this copy back: )?Nothing was changed\.$/, "No cambié nada."],
  [/^(.*) is damaged too, so it is not used\.$/, "La copia $1 también está dañada, así que no la uso."],
  [/^There is no good copy to put back in (.*?)\. Nothing was changed\..*$/, "No hay ninguna copia buena para recuperar $1. No cambié nada."],
  [/^The copy to put back is of (.*) and has (\d+) changes?: (.*)\.$/, (_all, date, count, file) => `La copia para recuperar es del ${date} y tiene ${changes(count)}: ${file}.`],
  [/^The study cannot be read, so what was recorded after that copy would be missing\.$/, "El estudio no se puede leer, así que se perdería lo que anotaste después de esa copia."],
  [/^It has nothing that the study does not have\.$/, "No tiene nada que al estudio le falte."],
  [/^It has (\d+) changes? that the study does not have\. They would come back\.$/, (_all, count) => `Tiene ${changes(count)} que al estudio le faltan. Volverían.`],
  [/^Nothing of what the study has would be missing\.$/, "No se perdería nada de lo que tiene el estudio."],
  [/^The study has (\d+) changes? that the copy does not have\. They would be missing\.$/, (_all, count) => `El estudio tiene ${changes(count)} que la copia no tiene. Dejarían de estar en el estudio.`],
  [/^What is there now is not deleted: it stays in the same folder with another name\.$/, "Lo que hay ahora no se borra: queda en la misma carpeta con otro nombre."],
  [/^(?:Write yes to put this copy back: )?Restored (\d+) changes? in (.*)\.$/, (_all, count, folder) => `Listo: el estudio de ${folder} volvió a tener ${changes(count)}.`],
  [/^What the copy does not have, (\d+) changes?, is only in (.*)\.$/, (_all, count, files) => `Lo que la copia no tiene, ${changes(count)}, quedó solamente en ${files.replaceAll(" and ", " y ")}.`],
  [/^What was there is now (.*)\.$/, (_all, files) => `Lo que había antes quedó en ${files.replaceAll(" and ", " y ")}.`],
  [/^You can start the service again\.$/, "Ya se puede arrancar Atril de nuevo."],
];

export function inSpanish(said: string): string {
  return said.trim().split(/\r?\n/).map((line) => {
    const known = sentences.find(([pattern]) => pattern.test(line));
    if (known === undefined) return line;
    const [pattern, spanish] = known;
    return typeof spanish === "string" ? line.replace(pattern, spanish) : line.replace(pattern, spanish);
  }).join("\n");
}

/** Only the reason of a failure. The service follows it with advice about its own commands, which are not those of the person. */
export function reasonIn(said: string): string {
  return inSpanish(said.trim().split(/\r?\n/)[0] ?? "") || "El servicio se cerró sin decir por qué.";
}

/** What the person can do about a failure of the study in use, if there is something. */
export function remedyFor(home: Home, said: string): string {
  if (said.startsWith("There is no good copy")) return ` Si tenés copias en otra carpeta, decila con: ${howTo(home, "configurar --segunda <carpeta>")}`;
  const isAboutStudy = /personal\.db (?:is damaged|has data that this version cannot read)|^A restore did not end|has nothing, but it seems that it existed/m.test(said);
  return isAboutStudy ? ` Para recuperar el estudio: ${howTo(home, "recuperar")}` : "";
}

/** In the clock and the words of the person. */
export function dateInSpanish(time: string | number): string {
  return new Date(time).toLocaleString("es-AR", { dateStyle: "long", timeStyle: "short", hourCycle: "h23" });
}
