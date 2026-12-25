import type { Away } from "./saving/copies-state.ts";
import type { Notice, Saving } from "./saving/view.ts";
import type { Act } from "./study/acts.ts";
import type { NoteKind } from "./study/notes.ts";
import type { Count, Mark, ProblemStanding, Status } from "./study/route.ts";
import type { Availability, Prompt, Relation, Remark, StageKind } from "./study/study-session.ts";
import type { SpotKind } from "./tutor/spot.ts";
import type { Ending } from "./tutor/live.ts";

/** Everything the interface says. What belongs to an activity comes from the content, never from here. */
const decimal = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const short = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const acts = {
  empezar: "Empezar", retomar: "Retomar", intentar: "Intentar", leer: "Leer", reconstruir: "Reconstruir", comparar: "Comparar",
  conversar: "Conversar", despues: "Más adelante", terminar: "Terminar",
} as const satisfies Record<Act, string>;

/** What an activity gives to read, if anything. */
type Reading = "book" | "text" | null;

/** What the way on says, by where it goes, with a book on the desk. */
const goes = {
  empezar: "Empezar", retomar: "Retomar", intentar: "Probar antes de leer", leer: "Abrir el libro", reconstruir: "Cerré el libro",
  comparar: "Comparar", conversar: "Empezar la conversación", despues: "Ver las de más adelante", terminar: "Terminar por hoy",
} as const satisfies Record<Act, string>;

/** What changes when there is no book. */
const withoutBook: Readonly<Record<"text" | "nothing", Partial<Record<Act, string>>>> = {
  text: { leer: "Leer el texto", reconstruir: "Tapar el texto" },
  nothing: { intentar: "Probar primero", reconstruir: "Hacerlo sin mirar" },
};

const languages = new Intl.DisplayNames("es", { type: "language" });
const list = new Intl.ListFormat("es", { type: "conjunction" });
const dayAndMonth = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long" });
const counted = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;
/** "3 de 8 lecturas y 4 optativas". What is optional and was read is said too. */
const readings = ({ done, all, optional }: Count): string => {
  if (all === 0 && optional.all > 0) return `${optional.done} de ${counted(optional.all, "lectura optativa", "lecturas optativas")}`;
  return `${done} de ${counted(all, "lectura", "lecturas")}${andOptional(optional)}`;
};
const andOptional = ({ done, all }: Count["optional"]): string => (all === 0 ? "" : ` y ${done === 0 ? "" : `${done} de `}${counted(all, "optativa", "optativas")}`);
const ordinals = ["primera", "segunda", "tercera", "cuarta", "quinta", "sexta"];

/** What one does in each act, for whoever has not seen one. */
const ways = (reading: Reading): Partial<Record<Act, string>> => ({
  retomar: "recordás lo que hace falta", intentar: "probás", leer: reading === "book" ? "leés con el libro" : "leés",
  reconstruir: "lo contás sin mirar", comparar: "comparás",
});
/** What is left to do. */
const pending: Partial<Record<Act, string>> = {
  retomar: "contestar de memoria", intentar: "probar antes de leer", leer: "leer hasta el final", reconstruir: "contarlo sin mirar",
  comparar: "compararlo", conversar: "la conversación",
};
/** The way back to where one was. */
const resumes = {
  empezar: "Empezar", retomar: "Seguir de memoria", intentar: "Seguir probando", leer: "Seguir leyendo", reconstruir: "Seguir sin mirar",
  comparar: "Seguir comparando", conversar: "Seguir conversando", despues: "Seguir con las preguntas", terminar: "Ir a terminarlo",
} as const satisfies Record<Act, string>;

const moments = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** "3 de enero de 2027 a las 10:30". */
const moment = (time: string): string => moments.format(new Date(time));
/** Of a day that the content says, whatever the hour is here. */
const days = new Intl.DateTimeFormat("es-AR", { dateStyle: "long", timeZone: "UTC" });
/** The day of the person when they did it, wherever it is read. Without their local time, the one of this device. */
const dayOf = (at: number, utcOffset: number | null): string =>
  (utcOffset === null ? new Date(at).toLocaleDateString("es-AR", { dateStyle: "long" }) : days.format(new Date(at + utcOffset * 60_000)));
/** The copy outside of the computer, as far as it is known. */
const away = (copy: Away): string => {
  const thereIs = (time: string | null): string =>
    (time === null ? "Tu estudio todavía no tiene una copia fuera de la computadora." : `Tu estudio tiene una copia fuera de la computadora, del ${moment(time)}.`);
  switch (copy.kind) {
    case "kept": return `${thereIs(copy.time)} Si la computadora se rompe, esa queda.`;
    case "behind": return `${thereIs(copy.time)} Todavía no tiene lo último que hiciste.`;
    case "failed": return `${thereIs(copy.time)} La última vez algo falló al mandarla, y se vuelve a probar solo.`;
    case "none": return thereIs(null);
    case "unknown": return "No sé si tu estudio tiene una copia fuera de la computadora.";
    case "public": return "Atril encontró tu copia de GitHub a la vista de cualquiera, con todo lo que escribiste. Entrá ya a GitHub y hacé privado el repositorio. " +
      "Después conectala de nuevo desde la computadora, como la primera vez: hasta entonces no se manda nada más.";
  }
};
const changes = (count: number): string => (count === 1 ? "un cambio" : `${count} cambios`);

/** Why something was not accepted, after "Un texto que". */
const problems: Readonly<Record<string, string>> = {
  "invalid-request": "no se puede guardar así. Quizá pasa de 20.000 letras: acortalo donde lo escribiste, o partilo en dos.",
  "implausible-time": "tiene una fecha imposible. Fijate si el reloj de este dispositivo está bien y probá de nuevo.",
  "unknown-reference": "es de un paso que el programa que guarda todavía no conoce. Espera acá hasta que se actualice.",
  "content-unavailable": "espera, porque el programa que guarda no tiene los contenidos. Hay que revisarlo en la computadora.",
  "disk-full": "no entra: el disco de la computadora está lleno. Hacé lugar y se guarda solo.",
  "read-only": "espera, porque la carpeta del estudio no se puede escribir.",
  "newer-database": "espera, porque el estudio es de una versión más nueva de Atril. Hay que actualizar el programa que guarda.",
};

const relations = {
  strict: "Hace falta antes", recommended: "Ayuda", "acquired-during": "Se aprende acá", "deepened-later": "Vuelve más adelante", review: "Conviene repasarlo",
} as const satisfies Record<Relation, string>;

const units = { minutes: ["un minuto", "minutos"], lines: ["un renglón", "renglones"], words: ["una palabra", "palabras"], pages: ["una página", "páginas"] } as const;
const numbers = ["cero", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
/** "la pág. 4", "las págs. 4 a 6". */
const the = (pages: string): string => `${pages.startsWith("págs.") ? "las" : "la"} ${pages}`;
const number = (n: number): string => numbers[n] ?? String(n);
const amountOf = (n: number, unit: keyof typeof units): string => (n === 1 ? units[unit][0] : `${number(n)} ${units[unit][1]}`);

/** Whether something holds for the copy at hand can depend on its printing. */
function printings(range: Remark["printings"]): string {
  if (range === null) return "";
  if (range.to !== null && (range.from ?? 1) === range.to) return range.to === 1 ? ", si es la primera impresión" : `, si es la ${range.to}.ª impresión`;
  if (range.from === null || range.from === 1) return range.to === null ? "" : `, si es una de las primeras ${number(range.to)} impresiones`;
  return range.to === null ? `, de la ${range.from}.ª impresión en adelante` : `, impresiones ${range.from} a ${range.to}`;
}

function remark({ kind, section, printings: range }: Remark): string {
  switch (kind) {
    case "opening": return "Antes de empezar";
    case "errata": return `Hay un error${printings(range)}`;
    case "skippable": return `${section === null ? "Podés saltearlo" : `Podés saltear ${section}`}${printings(range)}`;
    case "omitted": return `La sección ${section ?? ""} no hace falta${printings(range)}`;
    case "attention": return `${section === null ? "Mirá bien" : `Mirá bien ${section}`}${printings(range)}`;
    case "stop": return `${section === null ? "Podés parar acá" : `Podés parar al final de ${section}`}${printings(range)}`;
  }
}

export const texts = {
  brand: "Atril",
  acts,
  go: (act: Act, reading: Reading): string => (reading === "book" ? goes[act] : withoutBook[reading ?? "nothing"][act] ?? goes[act]),
  goOn: "Seguir",
  session: "La sesión",
  mood: { day: "Pasar a modo claro", night: "Pasar a modo oscuro" },
  page: (n: number) => `pág. ${n}`,
  pages: (from: number, to: number) => `págs. ${from} a ${to}`,
  somePages: (count: number, said: string) => `${count === 1 ? "pág." : "págs."} ${said}`,
  onPage: (n: number) => `la página ${n}`,
  questions: "Preguntas",
  aQuestion: (n: number) => `la pregunta ${n}`,
  question: (n: number, total: number) => `Pregunta ${n} de ${total}`,
  nextQuestion: "Siguiente pregunta",
  length: ({ amount, unit }: NonNullable<Prompt["length"]>) => `Con ${amountOf(amount, unit)} alcanza`,

  shell: {
    main: "Principal",
    sections: { home: "Inicio", study: "Estudio", route: "Programa", problems: "Problemas", notes: "Notas", library: "Biblioteca" },
    programs: "Programas",
    others: "Más",
    where: "Dónde estás",
    up: "Volver",
    back: "Atrás",
    forward: "Adelante",
    search: "Buscar",
    shortcuts: "Atajos del teclado",
    doubts: (count: number) => counted(count, "duda abierta", "dudas abiertas"),
    undo: "Deshacer",
    dismiss: "Cerrar el aviso",
    phase: (n: number) => `Fase ${n}`,
    does: {
      read: "Marcar como leída", known: "Saltear, ya lo sé", later: "Dejar el problema para después", note: "Escribir una nota", tutor: "Preguntarle al tutor", mark: "Marcar lo que ya leí", shortcuts: "Ver los atajos del teclado",
    },
    palette: {
      name: "Buscar o hacer algo", placeholder: "Buscá una lectura, un problema, un libro o una acción", results: "Resultados",
      nothing: (words: string) => `No encontré «${words}». Probá con el autor, el número de capítulo o una palabra del título.`,
      groups: { actions: "Acciones", places: "Ir a", steps: "Lecturas", problems: "Problemas", route: "Programa", books: "Libros" },
    },
    keys: {
      move: "Moverte", study: "En una lectura", any: "En cualquier lado",
      search: "Buscar o hacer algo", tutor: "Hablar con el tutor", backAndForward: "Atrás y adelante", read: "Marcar como leída", known: "Saltear o dejar para después", note: "Escribir una nota", undo: "Deshacer", these: "Estos atajos",
    },
  },
  status: {
    read: "Leída", skipped: "Salteada", done: "Hecho", later: "Para después", now: "Ahora", started: "Empezada", pending: "Pendiente",
  } as const satisfies Record<Status, string>,
  marks: { read: "Marcar como leída", known: "Ya lo sé", pending: "Volver a pendiente" } as const satisfies Record<Mark, string>,
  marked: { read: (name: string) => `Leíste ${name}`, known: (name: string) => `Salteaste ${name}`, pending: (name: string) => `${name} vuelve a estar pendiente` } as const satisfies Record<Mark, (name: string) => string>,
  leaveOut: "Saltear",
  objectives: {
    title: "Lo que tenés que saber al terminar",
    ofPhase: (n: number) => `Lo que tenés que saber al terminar la fase ${n}`,
    before: "No hace falta saberlo ahora. Es para que sepas qué buscar.",
    after: "Con el libro cerrado, contate cada una. Si alguna no te sale, volvé a esa parte o anotala como duda.",
    closed: (n: number) => `Cerraste la fase ${n}`,
  },
  /** Which book it is, and where it opens. Only what the catalogue says. */
  libro: {
    /** With which name, when there are several, and which part, when each one has its address. */
    open: (book: string, part: string) => `Abrir ${[book, part].filter(Boolean).join(", ") || "el libro"}`,
    /** What was just named, which can be an article. */
    openIt: "Abrirlo",
    free: "Gratis",
    how: ({ isFree, language }: Availability) => [isFree ? "gratis" : "", language === null || language === "es" ? "" : `en ${languages.of(language) ?? language}`].filter(Boolean).join(", "),
    outside: "Se abre en otra pestaña",
    who: (title: string, authors: readonly string[]) => (authors.length === 0 ? title : `${title}, de ${list.format(authors)}`),
    note: (book: string) => `Antes de empezar con ${book}`,
    missing: "No lo tenés",
  },
  /** The same reading with a book that can take the place of the main one. */
  otherWay: {
    name: (book: string) => `Si vas con ${book}`,
    instead: (books: readonly string[]) => `Va en lugar de ${list.format(books)}.`,
    what: (what: string, pages: string) => `${what}${pages === "" ? "" : `, ${pages}`}.`,
    same: "Es la misma lectura: con un camino alcanza, y se marca igual.",
    remark: (each: Remark, place: string) => `${remark(each)}${place === "" ? "" : `, ${place}`}`,
  },
  inicio: {
    title: "Tus programas",
    begins: (stage: string, phases: number) => `Empieza por la etapa 1, ${stage}${phases === 0 ? "" : `: ${counted(phases, "fase", "fases")}`}.`,
    going: (stage: number, phase: number | null, of: number, title: string) => (phase === null ? `Vas por la etapa ${stage}: ${title}.` : `Vas por la fase ${phase} de ${of} de la etapa ${stage}: ${title}.`),
    done: "Terminaste todo lo que está escrito por ahora. Podés volver a lo que quieras.",
    unwritten: "Todavía es un plan: podés ver qué se lee en cada etapa, en qué orden y para qué.",
    first: "Empezás por",
    next: "Te toca",
    start: "Empezar",
    goOn: "Seguir",
    seeRoute: "Ver el programa",
    leftOpen: "Lo que dejaste empezado",
    phases: (stage: number) => `Fases de la etapa ${stage}`,
    phaseIs: (name: string, state: "closed" | "here" | "open") => `${name}: ${{ closed: "cerrada", here: "estás acá", open: "sin cerrar" }[state]}`,
    single: "Por ahora hay uno solo. Cuando sumes otro programa, aparece acá.",
    soFar: "Lo que llevás hecho",
    nothing: "Todavía nada. Cuando marques la primera lectura, acá vas a ver qué leíste, cómo te fue con los problemas y qué dudas anotaste. Si ya leíste una parte, marcala de una vez.",
    mark: "Marcar lo que ya leí",
    reads: (count: number) => (count === 1 ? "lectura" : "lecturas"),
    skipped: (count: number) => ` y ${counted(count, "salteada", "salteadas")}`,
    ofBook: ({ done, all, optional }: Count) => {
      if (done + optional.done === 0) return "Sin empezar";
      return all === 0 ? `${optional.done} de ${counted(optional.all, "optativa", "optativas")}` : `${done} de ${all}${andOptional(optional)}`;
    },
    solved: (count: number) => (count === 1 ? "problema hecho" : "problemas hechos"),
    closed: (count: number) => ` y ${counted(count, "fase cerrada", "fases cerradas")}`,
    noProblems: "El primero llega al terminar la fase 1.",
    doubts: (count: number) => (count === 1 ? "duda abierta" : "dudas abiertas"),
    noDoubts: "Las que anotes mientras leés quedan acá.",
    allNotes: "Ver todas las notas",
    weeks: "Últimas semanas",
    noWeeks: "Lo que marques desde hoy va quedando acá.",
    atOnce: (count: number) => (count === 1 ? "Una lectura que marcaste junto con otras no está acá: no sé cuándo la leíste." : `${count} lecturas que marcaste de una vez no están acá: no sé cuándo las leíste.`),
    asking: "Contando…",
    unknown: "Ahora no puedo contarlo, porque no hay conexión con tu estudio. Lo que hiciste está igual.",
    week: { this: "Esta semana", last: "La semana pasada", of: (monday: number) => `Semana del ${dayAndMonth.format(new Date(monday))}` },
    more: (count: number) => `y ${count} más`,
  },
  estudio: {
    now: "Leé ahora", ahead: "Más adelante", begun: "La tenés empezada", read: "Leída", skipped: "Salteada", optional: "optativa",
    backToNow: "Volver a lo que toca",
    skipIf: "Salteala si",
    goOn: (name: string) => `Seguir con ${name}`,
    toRoute: "Ver el programa",
    toHome: "Ir al inicio",
    while: "Mientras leés",
    more: "Además, si te quedaste con ganas",
    problem: "Un problema en papel:",
    doubts: "Tus dudas de esta lectura",
    doubtPlaceholder: "¿Qué no te cierra? Escribilo acá: se guarda solo.",
    edition: "¿Los números no coinciden con tu libro?",
    sources: "De dónde sale y qué se comprobó",
    how: (acts: readonly Act[], reading: Reading) => `Tiene preguntas para acompañarte: ${list.format(acts.flatMap((act) => ways(reading)[act] ?? []))}. Podés parar donde quieras.`,
    start: "Empezar",
    resume: (act: Act, place: string | null) => (act === "leer" && place !== null ? `Seguir en ${place}` : resumes[act]),
    missing: (acts: readonly Act[]) => `Te falta ${list.format(acts.flatMap((act) => pending[act] ?? []))}.`,
    closes: (n: number | null) => (n === null ? "Un problema para cerrar" : `Un problema para cerrar la fase ${n}`),
    problemReady: "Ya leíste lo que pide. Se hace en papel.",
    openProblem: "Abrir el problema",
    later: "Dejarlo para después",
    leftForLater: "El problema te espera en Problemas",
    following: "Lo que sigue",
    phaseOf: (n: number, of: number) => `Fase ${n} de ${of}`,
    changes: { new: (book: string) => `Abrís ${book}`, back: (book: string) => `Volvés a ${book}` },
    onPaper: "Problema, en papel",
    left: ({ done, all, optional }: Count) => {
      const [left, apart] = [all - done, optional.all - optional.done];
      const needed = left === 0 ? "Ya están todas las lecturas." : `${left === 1 ? "Falta" : "Faltan"} ${counted(left, "lectura", "lecturas")}.`;
      return `${needed}${apart === 0 ? "" : ` Hay además ${counted(apart, "optativa", "optativas")}.`}`;
    },
    then: (name: string) => ` Después viene la ${name}.`,
    allDone: "Terminaste lo que está escrito",
    unwritten: "Todavía no hay nada para leer acá",
  },
  programa: {
    title: "Programa",
    what: "Toda la carrera, en orden. Tocá una etapa para ver qué se lee.",
    marking: "Elegí lo que leíste antes de usar Atril. «Hasta acá» elige también todo lo anterior. Los problemas de esas fases te esperan en Problemas.",
    mark: "Marcar lo que ya leí",
    kinds: { trunk: "Tronco", destination: "Destinos", branch: "Ramas" } as const satisfies Record<StageKind, string>,
    kindsWhat: { trunk: "Las etapas en orden", destination: "A dónde lleva el tronco. Elegís vos", branch: "Desvíos optativos" } as const satisfies Record<StageKind, string>,
    planned: "Planeada",
    closedPhases: (closed: number, all: number) => `${closed} de ${counted(all, "fase cerrada", "fases cerradas")}`,
    readings,
    here: "Estás acá",
    missingProblem: "Falta el problema",
    closed: "Cerrada",
    phasePlanned: "Todavía no está escrita.",
    noClosing: "El problema que la cierra todavía no está escrito.",
    problem: "Problema",
    onPaper: "en papel",
    optional: " (optativa)",
    leadsTo: "Te prepara para",
    reading: "Qué se lee, en orden",
    whole: "Entero",
    toConsult: "Para consultar, si te hace falta.",
    remarks: { skippable: "Podés saltear", attention: "Mirá bien" },
    unsure: "La numeración de los capítulos está sin confirmar.",
    until: "Hasta acá",
    untilWhat: (name: string) => `Hasta ${name}`,
    choose: "Elegí lecturas o fases",
    chosen: (count: number) => counted(count, "lectura elegida", "lecturas elegidas"),
    cancel: "Cancelar",
    markChosen: "Marcar como leídas",
    markedMany: (count: number) => `Marcaste ${counted(count, "lectura", "lecturas")}`,
    bar: "Marcar lo leído",
    outside: "Lo que ya no está en el recorrido",
    outsideWhat: "Lecturas que marcaste o donde escribiste. No hace falta seguirlas",
  },
  notas: {
    title: "Notas",
    what: "Lo que escribiste, cada cosa con la lectura, la fase o el problema de donde salió.",
    own: "Tus notas",
    write: "Escribir una nota",
    about: (name: string) => `Nota sobre ${name}`,
    placeholder: "Una idea, una cuenta, algo para recordar. Las fórmulas van entre $ y $.",
    savesItself: "Se guarda sola.",
    done: "Listo",
    change: "Cambiarla",
    delete: "Borrarla",
    deleted: "Borraste una nota",
    search: "Buscar en lo que escribiste",
    unknown: "Ahora no hay conexión con tu estudio. Esto es lo que tiene esta pantalla.",
    more: "Ver más",
    gone: "Algo que ya no está en el programa",
    nothingFound: (words: string) => `No encontré nada con «${words}».`,
    filter: "Qué ver",
    filters: { all: "Todo", note: "Notas", doubt: "Dudas" },
    kinds: { note: "Nota", doubt: "Duda", answer: "Respuesta", result: "Qué te dio", earlier: "De antes de empezar de nuevo" } as const satisfies Record<NoteKind, string>,
    at: (place: string) => `en ${place}`,
    none: { all: "Todavía no escribiste nada. Tus notas, tus dudas y lo que te dio cada problema quedan acá.", note: "Todavía no escribiste ninguna nota.", doubt: "No anotaste ninguna duda." },
    day: (at: number) => dayAndMonth.format(new Date(at)),
  },
  biblioteca: {
    title: "Biblioteca",
    what: "Los libros del programa y qué se lee de cada uno.",
    filter: "Qué libros ver",
    filters: { all: "Todos", own: "Los que tengo", missing: "Me faltan" },
    shelves: { written: "Los que se leen primero", planned: "Más adelante", toConsult: "Tuyos, para consultar" },
    none: "No hay ninguno.",
    reads: readings,
    someStages: (names: readonly string[]) => (names.length > 2 ? `${names.length} etapas` : list.format(names)),
    kindOf: { trunk: (n: number) => `Etapa ${n}`, destination: (n: number) => `Destino ${n}`, branch: (n: number) => `Rama ${n}` } as const satisfies Record<StageKind, (n: number) => string>,
    own: "Lo tenés",
    maybeOwn: "Creemos que lo tenés",
    look: "Fijate en tu ejemplar:",
    whole: "Entero",
    titleUnsure: "El título está sin confirmar: fijate en la tapa.",
    errataIn: (range: Remark["printings"], count: number) => `Erratas conocidas (${count}), ${range === null ? "en cualquier ejemplar" : `sólo${printings(range).replace(/^, /, " ")}`}`,
    beforeBuying: "Lo nombra el plan de la carrera, sin haberlo revisado entero. Confirmá título y edición antes de comprarlo.",
    byPage: (page: number) => `Vas por la página ${page}`,
  },
  empezar: {
    needed: "Conviene haber hecho",
    now: "Hoy o mañana",
    later: "Dentro de unas semanas",
    count: (n: number) => `${n} preguntas`,
  },
  retomar: {
    recall: "De memoria",
    count: (n: number, total: number) => `${n} de ${total}`,
    yes: "Me acuerdo",
    no: "No me sale",
    change: "Cambiar",
    remind: "Recordármelo",
    check: "Comprobarlo",
    where: "Dónde está",
    inBook: "Está en",
    inStep: "Lo viste en",
    advice: "Conviene repasar lo que no salió. Si preferís, seguí igual.",
    fresh: "Lo tenés fresco. Ya podés seguir.",
  },
  escribir: { didOnPaper: "Lo hice en papel", onPaper: "Lo hiciste en papel.", writeHere: "Escribirlo acá" },
  intentar: {
    title: (reading: Reading) => (reading === "book" ? "Antes de abrir el libro" : "Antes de leer"),
    label: "Tu respuesta",
    placeholder: "Me parece que… porque…",
    confirm: "Confirmar mi respuesta",
    revise: "Cambiarla",
    confirmed: "Respondiste",
    answeredAt: (pages: string) => `Esta pregunta vuelve en ${the(pages)}. Después la comparás con lo que escribiste.`,
  },
  leer: {
    title: "Con el libro",
    where: "Estás en",
    previous: "Atrás",
    next: "Adelante",
    rail: "Página del libro",
    mine: "Vos dijiste:",
    ends: (section: string) => `Termina ${section}, empieza`,
    waitsAt: (pages: string) => `Para ${the(pages)}`,
    from: (pages: string) => `Quedó de ${the(pages)}`,
    remark,
    says: "Dice",
    answer: "Contestar",
    changeAnswer: "Cambiar mi respuesta",
    answerLabel: "Tu respuesta",
    answerPlaceholder: "Me parece que…",
    doubt: "Anotar una duda",
    changeDoubt: "Cambiar la duda",
    doubtLabel: "Tu duda",
    doubtPlaceholder: "No entiendo por qué…",
    goOn: "Seguir leyendo",
    skipTo: (page: number) => `Ir a la ${page}`,
  },
  texto: {
    index: "Partes del texto",
    task: (n: number) => `Pregunta ${n}`,
    taskOf: (n: number, total: number) => `Te toca a vos. Pregunta ${n} de ${total}`,
    toTask: (n: number) => (n === 1 ? "Ahora te toca a vos" : "Siguiente"),
    label: "Tu respuesta",
    placeholder: "Empezaría por…",
  },
  reconstruir: {
    title: (reading: Reading) => (reading === "book" ? "Con el libro cerrado" : "Sin mirar"),
    speak: (minutes: number) => `Decirlo en voz alta, ${amountOf(minutes, "minutes")}`,
    speakAgain: "Explicarlo otra vez",
    speaking: "Hablá. La línea se completa cuando pasa el tiempo.",
    stop: "Ya lo dije",
    spoken: "Listo. Si algo se te trabó, anotalo: es lo que más sirve después.",
    orWrite: "O escribilo con tus palabras",
    write: "Escribilo con tus palabras",
    placeholder: "Empieza así…",
    deliverables: "Lo que vas a producir",
  },
  comparar: {
    title: "Al lado de lo tuyo",
    pieces: { attempts: "Antes de leer", guides: "Mientras leías", closing: "Al cerrar", debrief: "Para redondear", doubts: "Tus dudas" },
    briefly: { attempts: "Antes", guides: "Leyendo", closing: "Cierre", debrief: "Además", doubts: "Dudas" },
    open: "Abrir la explicación",
    openAnswer: "Ver la respuesta",
    sealed: "Leé primero lo tuyo. La explicación está acá cuando la quieras.",
    debrief: "Lo que no entra en ninguna pregunta. Para el final, con todo lo demás ya pensado.",
    nothing: "No escribiste nada.",
    write: "Hacerlo ahora",
    aloud: "Lo dijiste en voz alta. Acordate de cómo empezaste.",
    onPaper: "Lo hiciste en papel. Ponelo al lado.",
    backTo: (place: string) => `Volver a ${place}`,
    criteria: "Lo tenés si…",
    look: "Fijate si…",
    short: "Dónde suele quedar corta",
    further: "Si te salió, seguí con esto",
  },
  conversar: {
    label: "Contestá en voz alta y anotá lo principal",
    placeholder: "Diría que…",
    open: "Ver una buena respuesta",
    another: "Otra pregunta",
    openNow: "Contestarlas ahora igual",
  },
  terminar: {
    where: "¿En qué página quedaste?",
    whereInText: "¿Hasta dónde llegaste?",
    close: (place: string | null) => (place === null ? "Terminar" : `Terminar en ${place}`),
    judge: "¿Cómo te quedó?",
    judgeOptional: "No hace falta contestar. Haberlo leído y haberlo entendido son dos cosas distintas.",
    judgeWhole: "No hace falta contestar. Es sólo para vos, para cuando vuelvas.",
    judgements: { understood: "Lo entendí", review: "Quiero repasarlo" },
    closed: "Listo por hoy",
    stopped: (place: string) => `Quedaste en ${place}.`,
    finished: (place: string) => `Llegaste al final, en ${place}.`,
    judged: { understood: "Dijiste que lo entendiste.", review: "Te quedó para repasar." },
    stillOpen: "Este paso queda abierto. Cuando vuelvas, seguís desde ahí.",
    doubted: "Tus dudas",
    nothing: "Esta vez no escribiste nada.",
    onlyRead: "Esta vez leíste, sin escribir.",
    next: "Lo que sigue",
    last: "Terminaste todos los pasos que hay por ahora.",
    optional: "Si te quedaste con ganas",
    exercise: "Un problema en papel:",
    skipped: "La marcaste como sabida, sin leerla.",
    reopen: "Volver a este paso",
    startAgain: "Empezarlo de nuevo",
    willErase: "Empieza en blanco. Lo que escribiste no se borra: queda en «Lo que escribiste antes», junto a la notación y las fuentes.",
    erase: "Empezar de nuevo",
    keep: "No, dejarlo como está",
  },
  problemas: {
    title: "Problemas",
    what: "Uno por fase, largo y en papel, como un parcial. Podés abrir cualquiera cuando quieras.",
    closing: "Los que cierran una fase",
    others: "Los de las sesiones",
    othersWhat: "Más cortos, para quien se quedó con ganas",
    outsideWhat: "Problemas que hiciste o empezaste. No hace falta seguirlos",
    ready: "Listo para hacer",
    readFirst: "Faltan lecturas",
    inPhase: (n: number, title: string) => `Fase ${n}, ${title}`,
    closes: (n: number, title: string) => `Cierra la fase ${n}, ${title}`,
    loose: "Un problema en papel",
    materials: "Hace falta",
    time: "Cuánto lleva",
    before: "Antes conviene leer",
    beforeWhat: (count: number) => `${count === 1 ? "Una lectura" : `${count} lecturas`} de esa fase. Podés probar igual.`,
    forIt: "Para resolverlo",
    where: "El enunciado está en el libro:",
    hints: "Pistas",
    hintsSeen: (seen: number, all: number) => `${seen} de ${all}`,
    hint: (n: number) => `Ver la ${ordinals[n - 1] ?? `${n}.ª`} pista`,
    allHints: "Ya las viste todas.",
    label: "Qué te dio",
    placeholder: "Tus resultados, punto por punto. El desarrollo queda en el papel.",
    solution: "Solución",
    open: "Comparar con la solución",
    sealed: "Hasta que no la pidas, no aparece en ningún lado.",
    none: "Todavía no tiene una solución escrita.",
    whole: "Desarrollo completo",
    criteria: "Qué tiene una buena respuesta",
    mistakes: "Errores frecuentes",
    brings: "Qué junta",
    check: "Quién la comprobó",
    further: "Para ir más lejos",
    openFurther: "Ver a dónde lleva",
    openQuestion: "Es una pregunta abierta.",
    judge: "¿Cómo te fue?",
    judgeWhy: "Es un registro para vos: no cambia lo que sigue.",
    judgements: { understood: "Me salió", review: "Quiero repasarlo" },
    earlier: "Lo que escribiste antes",
    standing: { untouched: "Sin empezar", started: "Empezado", postponed: "Para después", done: "Hecho" } as const satisfies Record<ProblemStanding, string>,
    done: "Ya lo hice",
    markedDone: (title: string) => `Hiciste «${title}»`,
    postpone: "Dejarlo para después",
    again: "Empezarlo de nuevo",
    pending: "Volver a pendiente",
    backToPending: (title: string) => `«${title}» vuelve a estar pendiente`,
    goOn: "Seguir leyendo",
  },
  loading: {
    lost: "No puedo abrir esto",
    lostWhat: "No llegó lo que hace falta para mostrarlo. Puede ser la conexión, o que haya una versión nueva de Atril. Lo que escribiste está guardado.",
    ifItGoesOn: "Si sigue así, cargá la página de nuevo.",
    retry: "Probar de nuevo",
  },
  saving: {
    title: "Dónde se guarda",
    about: (state: string) => `${state}. Saber más`,
    state: { none: "Acá no se guarda nada", saved: "Guardado", saving: "Guardando…", offline: "Sin conexión, falta guardar", attention: "Hay algo sin guardar" } as const satisfies Record<Saving, string>,
    explained: {
      none: "Esta copia de Atril no tiene dónde guardar. Podés usarla igual, pero al cerrar o recargar la página se pierde lo que hagas.",
      saved: "Todo lo que hiciste está guardado.",
      saving: "Se está guardando. Si cerrás ahora, sigue la próxima vez que abras Atril en este navegador.",
      offline: "No hay conexión con el estudio. Podés seguir: lo que hacés queda en este navegador y se guarda solo cuando vuelva.",
      attention: "Algo de lo que hiciste todavía no se pudo guardar.",
    } as const satisfies Record<Saving, string>,
    shelfFull: "Este navegador no puede guardar lo que falta: no tiene lugar, o no lo deja. No cierres la página hasta que diga «Guardado».",
    shelfSilent: "El navegador no me deja leer lo que quedó sin guardar la última vez. Suele pasar si se cerró mal. Cerrá todas sus ventanas y abrilo de nuevo: no se perdió.",
    broken: "El programa que guarda responde, pero falla. Lo que hacés queda en este navegador. Si sigue así, cerralo y volvé a abrirlo.",
    unknownStep: "Un paso que ya no está",
    unreadableTitle: "Algo que quedó sin guardar",
    unreadable: "No lo puedo leer: se dañó, o es de otra versión de Atril. Está tal cual quedó, por si querés copiar algo.",
    unplaced: {
      what: (count: number) => (count === 1 ? "Escribiste algo sobre una pregunta que ya no está" : `Escribiste ${count} cosas sobre preguntas que ya no están`),
      noTitle: "Una pregunta que ya no está",
      move: "Pasarlo a la pregunta nueva",
      putAside: "Sacarlo de acá",
      kept: "Aunque lo saques, sigue en tu historial.",
    },
    outdated: {
      what: "Hay una versión más nueva de Atril. Podés cargarla cuando quieras: lo que escribiste no se pierde.",
      load: "Cargarla",
      later: "Ahora no",
    },
    left: {
      what: (count: number) => (count === 1 ? "Un texto que tenías acá no está en el estudio que se abrió." : `${count} textos que tenías acá no están en el estudio que se abrió.`),
      why: "Parece uno más viejo. Si fue sin querer, fijate en el inicio: si hay una copia del último, dice cómo volver.",
      bringBack: (count: number) => (count === 1 ? "Guardarlo de nuevo" : "Guardarlos de nuevo"),
      see: "Ver qué falta",
      letGo: "Dejarlo como está",
    },
    aText: "Un texto que",
    aMark: "Una marca de por dónde vas, que",
    because: (code: string): string => problems[code] ?? `no se aceptó (${code}). Copialo si te hace falta.`,
    retry: "Probar de nuevo",
    discard: "Ya no lo quiero",
    willDiscard: "Se tira sólo esto, y no se puede recuperar.",
    discardIt: "Tirarlo",
    keepIt: "No, dejarlo",
    hereTitle: "Qué queda sólo en este navegador",
    here: "Cómo dejaste las figuras y qué respuestas abriste. Es de esta pantalla, así que en otro dispositivo no aparece.",
    opening: "Buscando lo tuyo…",
    lost: "No puedo traer lo tuyo",
    lostWhat: "Lo que tenías guardado sigue en la computadora, pero ahora no hay conexión con ella. Sigo probando solo.",
    lostButHere: "Lo último que hiciste acá está en este navegador y se guarda cuando vuelva.",
    otherAnswer: "Otra versión de tu respuesta",
    otherDoubt: "Otra versión de tu duda",
    erasedAnswer: "Borraste lo que habías escrito.",
    erasedDoubt: "Borraste una duda.",
    undo: "Deshacer",
    reworded: {
      what: "La pregunta decía otra cosa",
      on: (at: number, utcOffset: number | null, isSure: boolean) => `Cuando lo escribiste, el ${dayOf(at, utcOffset)}, la pregunta ${isSure ? "decía" : "quizá decía"}:`,
    },
    leaveOut: "Sacarlo de acá",
    notices: {
      "kept-both": "Un texto tenía además otros cambios, hechos en otra pestaña, en otro dispositivo o antes de un cierre inesperado. Guardé las dos versiones: la otra está debajo de lo que escribiste.",
      "came-back": "Borraste un texto que había cambiado en otro lugar. Lo dejé, por si lo querés.",
      "begun-again": "En otro dispositivo empezaste un paso de nuevo. Lo que habías escrito en él está, dentro de ese paso, en «Lo que escribiste antes», junto a la notación y las fuentes.",
      "mark-elsewhere": "Algo que marcaste sin conexión no quedó: en otro dispositivo lo cambiaste o lo sacaste, con una hora posterior.",
      "went-on-elsewhere": "En otro dispositivo seguiste más adelante. Te dejé ahí.",
    } as const satisfies Record<Notice, string>,
  },
  copies: {
    title: "Las copias",
    none: "Todavía no hay ninguna.",
    last: (time: string) => `La última es del ${moment(time)}.`,
    failed: (code: string, where: "main" | "second") => (code === "damaged"
      ? "El estudio está dañado y no se copia más. Conviene volver a la última copia buena: más abajo dice cómo."
      : `No se pudo hacer la última copia${where === "second" ? " en el otro disco" : ""}${code === "disk-full" ? ", porque no hay lugar" : ""}. Lo que hacés se sigue guardando, y se vuelve a probar solo.`),
    away,
    awayHow: "Para asegurarte de tener una, conectá Atril con GitHub desde la computadora, o elegí otra carpeta para las copias en un pendrive o en otro disco.",
    newer: (copies: readonly { time: string; changes: number | null }[]) => {
      const [last] = copies;
      if (last === undefined) return "";
      const of = `del ${moment(last.time)}${last.changes === null ? "" : `, con ${changes(last.changes)}`}`;
      const [what, how] = copies.length === 1 ? [`Hay una copia de una versión más nueva de Atril, ${of}`, "No está dañada: para usarla, actualizá Atril. No la borres: puede"] : [`Hay ${copies.length} copias de una versión más nueva de Atril. La última es ${of}`, "No están dañadas: para usarlas, actualizá Atril. No las borres: pueden"];
      return `${what}. ${how} tener algo que no está en otro lado.`;
    },
    ahead: (time: string, missing: number) => `Una copia del ${moment(time)} tiene ${changes(missing)} que acá no ${missing === 1 ? "está" : "están"}.`,
    later: (count: number) => `Acá hay ${changes(count)} que ella no tiene.`,
    whatNow: "Puede que se haya abierto un estudio viejo o vacío.",
    bringBack: "Cómo traerlo de vuelta",
    iKnow: "Ya lo sé, dejarlo así",
    notSaid: "No se pudo anotar. Probá en un rato.",
    recover: "Volver a una copia",
    steps: [
      "Hacelo en la computadora donde está Atril.",
      "Abrí la carpeta de Atril, tocá un lugar vacío con el botón derecho y elegí «Abrir en Terminal».",
      "Pegá esta línea y apretá Enter. Si te dice que Atril está andando, cerralo primero:",
    ],
    copy: "Copiar la línea",
    copied: "Copiada",
    nothingIsDeleted: "Antes de cambiar algo te dice de cuándo es la copia, qué vuelve y qué faltaría, y espera que escribas «sí». Lo que hay ahora no se borra: queda al lado, con otro nombre. Después abrí Atril como siempre.",
  },
  tutor: {
    title: "Tutor",
    close: "Cerrar el tutor",
    begin: "Empezar otra conversación",
    list: "Conversaciones",
    talk: "La conversación",
    sees: { label: "Veo", not: "No veo", knows: "Sé que estás en" },
    seen: {
      reading: (name: string) => `qué estás leyendo (${name}), qué buscar, y tus notas y dudas de esta lectura.`,
      problem: (name: string) => `el enunciado de «${name}», lo que escribiste acá y las pistas que abriste. Si tiene solución, también la sé: no te la digo hasta que la pidas.`,
      phase: (name: string) => `la fase «${name}», sus lecturas y tus notas de la fase.`,
      program: (name: string) => `el programa, ${name}, y por dónde vas. Para algo de una lectura, abrila.`,
    } as const satisfies Record<SpotKind, (name: string) => string>,
    unseen: "tu libro ni tu hoja de papel.",
    copy: "Copiame el párrafo",
    copyWhy: "y te contesto mucho mejor.",
    passage: "El párrafo del libro",
    passagePlaceholder: "Escribilo como está. Las fórmulas van entre $ y $.",
    withoutPassage: "Quitar el párrafo",
    addPassage: "Copiar un párrafo del libro",
    empty: "Preguntá algo de lo que tenés en pantalla. Si es un problema, primero te ayudo a pensarlo. Si me pedís el resultado, te lo digo.",
    goesOut: {
      title: "Cuando preguntás, esto sale de tu computadora y va a Anthropic (Claude), con tu suscripción:",
      what: [
        "tu pregunta y lo que ya hablaron en esa conversación;",
        "lo que hay en la pantalla, por dónde vas, y tus notas y dudas de este lugar;",
        "en un problema, también las pistas y la solución que no abriste;",
        "tu correo, tu usuario de Windows, la versión del sistema y la fecha. Esto lo agrega Claude Code.",
      ],
      more: "Más sobre esto",
      detail: [
        "Nada sale hasta que mandás una pregunta. Después, en «Qué se mandó», debajo de cada respuesta, está todo tal cual salió, hasta que cargues la página de nuevo.",
        "Las pistas y la solución van para que el tutor te oriente. Tiene la orden de no mostrártelas si no se las pedís.",
        "Tu correo es el de tu cuenta de Claude. Tu usuario está en el nombre de la carpeta en la que trabaja Claude Code. Atril no puede evitar que los agregue.",
        "Cuánto tiempo lo guarda Anthropic depende de cómo tengas tu cuenta.",
      ],
    },
    gone: "Esa conversación ya no está: se borró en otro dispositivo o en otra pestaña. Esta es nueva.",
    cannotShow: "No puedo mostrar esta conversación. Podés borrarla desde «Conversaciones», o empezar otra.",
    field: "Tu pregunta",
    placeholder: "Preguntá sobre esta pantalla",
    send: "Preguntar",
    cut: "Cortar la respuesta",
    you: "Vos:",
    tutor: "Tutor:",
    copied: "Copiaste del libro",
    fromHere: "Sobre",
    phases: {
      sending: "Mandando tu pregunta", accepted: "Pensando", thinking: "Pensando", writing: "Escribiendo",
      starting: "Arrancando. La primera vez puede tardar más de un minuto; después contesta enseguida",
      lost: "Se cortó la conexión. Estoy viendo qué llegó. No hace falta que preguntes de nuevo",
    },
    starting: "El tutor está arrancando. Puede tardar más de un minuto. Ya podés preguntar: contesta cuando esté.",
    doubtful: "Si ya lo arreglaste, preguntá: es la única forma de saberlo.",
    lost: "No hay conexión con Atril. Podés seguir escribiendo: no se pierde.",
    noTutor: "Esta copia de Atril no tiene tutor. Todo lo demás funciona igual.",
    offTitle: "El tutor no está disponible",
    whatToDo: {
      "turned-off": "Las versiones nuevas de Atril lo traen activado: actualizalo en la computadora.",
      unsafe: "Para reiniciarlo, en el menú Inicio de la computadora: «Apagar Atril» y después «Abrir Atril».",
      closed: "Para volver a tenerlo, abrí Atril desde el menú Inicio de la computadora.",
    } as Readonly<Record<string, string>>,
    retry: "Probar de nuevo",
    elsewhere: "El tutor está contestando en otra pestaña o en otro dispositivo.",
    cutOther: "Cortar esa respuesta",
    inAnother: "Está contestando en otra conversación.",
    goThere: "Ir a esa",
    waitingText: "Esto quedó sin mandar:",
    keepText: "Guardarlo como nota",
    notSent: "No llegó a mandarse.",
    deletedElsewhere: "Se cortó la conexión y, mientras tanto, esta conversación se borró en otro dispositivo o en otra pestaña. Tu pregunta sigue acá. Si la mandás de nuevo, empieza otra conversación.",
    refused: "No se pudo mandar. Tu pregunta está acá, como la escribiste.",
    sendAgain: "Mandarla de nuevo",
    changeIt: "Cambiarla",
    unanswered: "Quedó sin respuesta, porque Atril se cerró antes.",
    askAgain: "Preguntarla de nuevo",
    nothingSaid: "No llegó a decir nada.",
    endings: {
      cancelled: "Se cortó acá.",
      "no-quota": "Se cortó: tu suscripción había llegado a su límite de uso.",
      "signed-out": "Se cortó: se había vencido la sesión de Claude.",
      "too-slow": "Se cortó: tardó demasiado.",
      "long-answer": "Se cortó: se hizo demasiado larga.",
      "engine-failed": "Se cortó por una falla del tutor.",
      "could-not-start": "El tutor no pudo arrancar.",
      "not-installed": "No encontré Gentle Shell en la computadora.",
      closed: "Se cortó: Atril se estaba cerrando.",
      unsafe: "Se cortó: el tutor no estaba cerrado como tiene que estar.",
      busy: "El tutor estaba con otra pregunta.",
      "empty-question": "La pregunta estaba vacía.",
      "long-question": "La pregunta era demasiado larga.",
    } as const satisfies Record<Exclude<Ending, "complete">, string>,
    goOn: "Seguir desde ahí",
    goOnSaid: "Seguí desde donde quedaste.",
    fromMemory: "Lo que dice «de memoria» no lo está leyendo: fijate en tu libro.",
    attempts: (count: number) => (count === 1 ? "Un texto le pidió algo que no puede hacer, y no lo hizo" : `Le pidieron ${count} cosas que no puede hacer, y no las hizo`),
    attemptsWhy: "Suele ser una frase de algo copiado. No abre archivos, no usa internet y no cambia nada de tu estudio.",
    sentTitle: "Qué se mandó",
    sentWhat: "Con tu pregunta salió esto, tal cual:",
    sentUnknown: "Atril guarda la pregunta y la respuesta, pero no el detalle de lo que fue con ella. Sólo está mientras no cargues la página de nuevo.",
    isPrivate: "Esto todavía no lo abriste. El tutor lo tiene para orientarte.",
    showPrivate: "Mostrármelo igual",
    isCut: "No entró entero: fue una parte.",
    addedTitle: "Lo que no pone Atril",
    toNote: "Guardar en mis notas",
    choose: "Elegí qué parte te sirve",
    chooseThis: "Guardar lo elegido",
    cancel: "Cancelar",
    inNotes: (title: string) => `Quedó en tus notas de ${title}.`,
    seeNotes: "Ver las notas",
    unread: "No pude traer esta conversación.",
    reading: "Buscando la conversación…",
    past: {
      here: "De acá",
      others: "De otros lugares",
      all: "Todas",
      search: "Buscar por tema o por lo que preguntaste",
      none: "Todavía no le preguntaste nada.",
      nothingFound: (words: string) => `No encontré ninguna con «${words}».`,
      asking: "Buscando tus conversaciones…",
      unknown: "Ahora no puedo traerlas, porque no hay conexión con tu estudio.",
      about: (title: string, day: string, count: number) => `${title}, ${day}, ${counted(count, "mensaje", "mensajes")}`,
      gone: "Algo que ya no está en el programa",
      erase: "Borrarla",
      erased: (question: string) => `Borraste «${question}».`,
      remains: "Ya no aparece en Atril ni la recibe el tutor. Sus palabras siguen en el historial de tu estudio y en las copias.",
      undo: "Deshacer",
      notErased: (code: string) => (code === "changed-later" ? "No la borré: siguió en otro lado después de que la miraste. Fijate de nuevo." : code === "lost" ? "No pude: no hay conexión con tu estudio." : "No pude. Fijate cómo quedó en la lista."),
      day: (at: number) => dayAndMonth.format(new Date(at)),
    },
    ask: {
      point: "Preguntame sobre esto",
      points: "y el tutor te pregunta sobre ese punto.",
      press: "Tocá",
      aPoint: (point: string) => `Preguntame sobre esto, a ver si lo sé: ${point}`,
      doubt: "Preguntarle al tutor",
      aDoubt: (text: string, place: string | null) => (place === null ? text : `Sobre ${place}: ${text}`),
      problem: "Con el tutor",
      problemWhat: "Ya tiene el enunciado y lo que escribiste.",
      review: "Revisá lo que hice",
      reviewSaid: "Revisá lo que hice y decime en qué paso está el problema, si hay alguno.",
      /** When there is nothing written, the person says it. */
      reviewBegin: "Revisá lo que hice. En el papel puse: ",
      hint: "Una pista",
      hintSaid: "Dame una pista.",
      result: "Decime el resultado",
      resultSaid: "Decime el resultado, con la cuenta.",
      question: "Haceme una pregunta",
      questionSaid: "Haceme una pregunta sobre esto, para ver si lo entendí.",
      whyNow: "¿Por qué leo esto ahora?",
      toKnow: "¿Qué tengo que saber al terminar?",
      where: "¿Por dónde voy y qué sigue?",
    },
  },
  hand: {
    title: (ownText: boolean) => (ownText ? "El texto y sus fuentes" : "Notación y fuentes"),
    close: "Cerrar",
    text: "El texto",
    notation: "Antes de empezar",
    questions: "Preguntas de lectura",
    earlier: "Lo que escribiste antes",
    writtenOn: dayOf,
    doubtOf: (place: string | null) => (place === null ? "Una duda" : `Una duda de ${place}`),
    prerequisites: "Qué hace falta antes",
    relations,
    copy: (title: string) => `Tu ejemplar de ${title}`,
    checks: "De dónde sale y qué se comprobó",
    verified: (day: string) => `Comprobado el ${days.format(new Date(day))}`,
    unverified: "Sin comprobar",
  },
  figure: {
    name: "Camino de una partícula entre dos extremos fijos",
    systems: { free: "Partícula libre", oscillator: "Oscilador" },
    system: "Fuerza",
    duration: "Duración",
    seconds: (value: number) => `${short.format(value)} s`,
    time: "tiempo",
    position: "posición",
    hint: "Arrastrá el punto del medio",
    handles: ["Punto del medio: dobla todo el camino", "Punto del primer tramo: levanta la primera mitad y baja la segunda"],
    bends: [
      (metres: number) => `${decimal.format(metres)} metros respecto del movimiento real`,
      (metres: number) => `${decimal.format(metres)} metros, sin mover el punto del medio`,
    ] as const,
    suggestions: {
      bend: "Arrastrá el punto del medio y mirá qué hace la acción.",
      "other-duration": "¿Y con otra duración? Llevala de una punta a la otra.",
      "look-back": "¿Qué queda de lo que respondiste?",
    },
    real: "movimiento real",
    play: "Ver el movimiento",
    reset: "Volver al movimiento real",
    action: "Acción",
    joules: (value: number) => `${decimal.format(value).replace("-", "−")} J·s`,
    difference: (value: number) => {
      const size = decimal.format(Math.abs(value));
      if (size === decimal.format(0)) return "igual que el movimiento real";
      return `${size} ${value > 0 ? "más" : "menos"} que el movimiento real`;
    },
    veiled: "La acción aparece cuando confirmes tu respuesta.",
    unveil: "Mostrar la acción sin responder",
    more: "más acción",
    less: "menos",
    halfPeriod: "medio período",
    example: "Ver el caso",
    assumptions: "Qué supone la figura",
    assumed: (mass: number, reach: number, period: number) =>
      `Masa de ${mass} kg que va de −${reach} m a ${reach} m. El oscilador tiene su centro a mitad de camino y un período de ${period} s. La línea punteada es el movimiento que cumple la ley de Newton. La acción se calcula sumando ½m(v² − ω²x²) a lo largo del camino; para la partícula libre, ω = 0.`,
  },
};
