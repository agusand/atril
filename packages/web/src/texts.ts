import type { Away } from "./saving/copies-state.ts";
import type { Notice, Saving } from "./saving/view.ts";
import type { Act } from "./study/acts.ts";
import type { Standing } from "./study/home.ts";
import type { Mark, ProblemStanding } from "./study/route.ts";
import type { Prompt, Relation, Remark, StageKind } from "./study/study-session.ts";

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

const list = new Intl.ListFormat("es", { type: "conjunction" });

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

interface StageName { number: number; title: string }
const howMany = (stages: number): string => (stages === 1 ? "Es una sola etapa." : `Son ${number(stages)} etapas.`);
/** Which stages can be studied, by their numbers. */
const written = (stages: number, ready: readonly StageName[]): string => {
  if (stages === ready.length) return howMany(stages);
  const rest = stages - ready.length === 1 ? "La otra todavía es un plan" : "Las demás todavía son un plan";
  if (ready.length === 0) return `${howMany(stages)} Todavía no hay ninguna escrita: es un plan, con lo que se lee en cada una.`;
  return `${howMany(stages)} Podés estudiar ${list.format(ready.map((stage) => `la ${stage.number}`))}. ${rest}, con lo que se lee en cada una.`;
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
  toHome: "Ir al inicio",
  toRoute: "Ver el recorrido",
  nextStep: (n: number) => `Ir al paso ${n}`,
  session: "La sesión",
  mood: { day: "Pasar a modo claro", night: "Pasar a modo oscuro" },
  page: (n: number) => `pág. ${n}`,
  pages: (from: number, to: number) => `págs. ${from} a ${to}`,
  onPage: (n: number) => `la página ${n}`,
  toRead: (what: string) => `Para hoy: ${what}`,
  stepNumber: (n: number) => `Paso ${n}`,
  step: (n: number, total: number) => `Paso ${n} de ${total}`,
  questions: "Preguntas",
  aQuestion: (n: number) => `la pregunta ${n}`,
  question: (n: number, total: number) => `Pregunta ${n} de ${total}`,
  nextQuestion: "Siguiente pregunta",
  length: ({ amount, unit }: NonNullable<Prompt["length"]>) => `Con ${amountOf(amount, unit)} alcanza`,

  inicio: {
    programs: "Programas",
    standing: { first: "Empezá por acá", resume: "Donde quedaste", next: "Lo que sigue", done: "Hasta acá está escrito", unwritten: "Todavía es un plan" } as const satisfies Record<Standing["kind"], string>,
    how: (acts: readonly Act[], reading: Reading) => `Así va una sesión: ${list.format(acts.flatMap((act) => ways(reading)[act] ?? []))}. Podés parar donde quieras.`,
    howLight: "Sentate con el libro y leé. Cuando termines, marcala como leída.",
    readUntil: (place: string, last: string) => `Vas por ${place}, y la lectura llega hasta ${last}.`,
    readAll: (last: string) => `Leíste hasta el final, ${last}.`,
    missing: (acts: readonly Act[]) => `Te falta ${list.format(acts.flatMap((act) => pending[act] ?? []))}.`,
    justBegun: "Recién lo empezás.",
    onlyClose: "Ya podés cerrarlo.",
    doubt: (step: string | null) => (step === null ? "Te quedó una duda" : `Te quedó una duda de «${step}»`),
    wrote: (step: string | null) => (step === null ? "Escribiste" : `Escribiste en «${step}»`),
    finished: "Terminaste",
    after: "Después",
    leftOpen: "Lo que dejaste empezado",
    toClose: "Para cerrar una fase",
    career: "La carrera entera",
    written,
    start: "Empezar",
    goOn: (act: Act, place: string | null) => (act === "leer" && place !== null ? `Seguir en ${place}` : resumes[act]),
    allDone: "Terminaste todos los pasos",
    allDoneWhat: "Es todo lo que está escrito por ahora. Podés volver a cualquiera.",
    unwritten: "Todavía no hay nada para estudiar acá",
    unwrittenWhat: "Este programa es un plan. En el recorrido está qué se lee en cada etapa, en qué orden y para qué.",
  },
  ruta: {
    title: "Recorrido",
    open: "Están en este orden por lo que cada una le da a la siguiente. Podés entrar a cualquiera.",
    written,
    kinds: { destination: "Después del tronco", branch: "Ramas" },
    kindsWhat: { destination: "Hacia las fronteras, una detrás de otra.", branch: "Para cuando te den ganas. Ninguna hace falta para seguir." },
    place: (kind: StageKind, n: number, total: number) => ({ trunk: `Etapa ${n} de ${total}`, destination: `Después del tronco, ${n} de ${total}`, branch: "Una rama" })[kind],
    here: (isBegun: boolean) => (isBegun ? "Estás acá" : "Empezá por acá"),
    isWritten: "Para estudiar",
    isPlanned: "Todavía no está escrita",
    why: "Por qué va acá",
    leadsTo: "Te prepara para",
    reading: "Qué se lee, en orden",
    unsure: "La numeración de los capítulos está sin confirmar.",
    whole: "Entero",
    toConsult: "Para consultar, si te hace falta.",
    remarks: { skippable: "Podés saltear", attention: "Mirá bien" },
    phase: (n: number) => `Fase ${n}`,
    outcome: "Al terminar",
    phasePlanned: "Todavía no está escrita.",
    changes: { new: (book: string) => `Abrí ${book}`, back: (book: string) => `Volvé a ${book}` },
    skipIf: "Podés saltearla si",
    closing: "El problema que la cierra",
    noClosing: "El problema que la cierra todavía no está escrito.",
    marks: { read: "Ya la leí", known: "Ya lo sé", pending: "Dejarla pendiente" } as const satisfies Record<Mark, string>,
    leaveOut: "Saltearla",
    markOf: (mark: string, title: string) => `${mark}: ${title}`,
    phaseRead: "Marcar leída toda la fase",
    books: "Sus libros",
    text: "Un texto nuestro, para leer acá.",
    optional: "Optativo.",
    progress: { started: "Empezado.", closed: "Terminado.", skipped: "Salteado." },
    read: "Leída.",
    problem: { untouched: "Sin empezar.", started: "Empezado.", postponed: "Para después.", done: "Hecho." } as const satisfies Record<ProblemStanding, string>,
  },
  biblioteca: {
    title: "Biblioteca",
    open: "Cada libro está una vez. Tocalo para ver qué capítulos se leen, y en qué etapas.",
    what: (books: number) => `Son los ${books} libros, apuntes y artículos de tu recorrido, en el orden en que se leen.`,
    reading: "Estás leyendo",
    byPage: (page: number | null) => (page === null ? "" : `, por la página ${page}`),
    isWritten: "Se estudian acá",
    isPlanned: "Los nombra el plan",
    spine: (title: string, authors: string, page: number | null | undefined) => `${title}${authors === "" ? "" : `, ${authors}`}${page === null || page === undefined ? "" : `. Vas por la página ${page}`}`,
    toConsult: "Tuyos, para consultar",
    goOn: (page: number | null) => (page === null ? "Seguir leyendo" : `Seguir en la página ${page}`),
    titleUnsure: "El título está sin confirmar: fijate en la tapa.",
    own: "Lo tenés",
    maybeOwn: "Creemos que lo tenés",
    look: "Fijate en tu ejemplar:",
    copy: "Qué ejemplar se supone",
    uses: "Qué se lee, y en qué etapas",
    use: (what: string, program: string | null) => [what === "" ? "Entero" : what, program].filter(Boolean).join(" · "),
    errata: "Erratas conocidas",
    printings: (range: Remark["printings"]) => (range === null ? "En cualquier ejemplar" : `Sólo${printings(range).replace(/^, /, " ")}`),
    beforeBuying: "Lo nombra el plan de la carrera, sin haberlo revisado entero. Confirmá título y edición antes de comprarlo.",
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
  lectura: {
    read: "Qué leer",
    skip: "Podés saltearla si",
    optional: "Es optativa.",
    more: "Si te quedaste con ganas",
    progress: { untouched: "Sentate con el libro. Cuando termines, marcala.", started: "La tenés empezada.", closed: "Ya la leíste.", skipped: "La salteaste." },
    following: (title: string) => `Seguir: ${title}`,
  },
  problema: {
    closes: (phase: string) => `Cierra la fase «${phase}»`,
    loose: "Un problema en papel",
    materials: "Qué tener a mano",
    time: "Cuánto lleva",
    where: "El enunciado está en el libro:",
    hints: "Pistas",
    hint: (n: number, total: number) => `Ver la pista ${n} de ${total}`,
    hintNumber: (n: number) => `Pista ${n}`,
    label: "Qué te dio, o dónde te trabaste",
    placeholder: "Llegué a…",
    solution: "La solución",
    sealed: "Está acá cuando la quieras. Anotá primero lo tuyo.",
    open: "Ver la solución",
    none: "Todavía no tiene una solución escrita.",
    reasoning: "Cómo se llega",
    criteria: "Una buena respuesta tiene",
    mistakes: "Errores frecuentes",
    brings: "Qué junta",
    check: "Quién la comprobó",
    further: "Para ir más lejos",
    openFurther: "Ver a dónde lleva",
    openQuestion: "Es una pregunta abierta.",
    judge: "¿Cómo te fue?",
    judgements: { understood: "Lo entendí", review: "Quiero repasarlo" },
    earlier: "Lo que escribiste antes",
    standing: { untouched: "Se hace en papel, con tiempo.", started: "Lo tenés empezado.", postponed: "Lo dejaste para después.", done: "Ya lo hiciste." } as const satisfies Record<ProblemStanding, string>,
    postpone: "Dejarlo para después",
    done: "Ya lo hice",
    again: "Empezarlo de nuevo",
    pending: "Dejarlo pendiente",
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
    objectives: "Para qué es este paso",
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
