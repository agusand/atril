import type { Act, Piece } from "./study/session-state.ts";
import type { Relation, RemarkKind } from "./study/study-session.ts";

/** Everything the interface says. What belongs to an activity comes from the content, never from here. */
const decimal = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const short = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const acts = {
  retomar: { name: "Retomar", go: "Empezar" },
  predecir: { name: "Predecir", go: "Hacer una predicción" },
  leer: { name: "Leer", go: "Abrir el libro" },
  explicar: { name: "Explicar", go: "Cerré el libro" },
  comparar: { name: "Comparar", go: "Comparar" },
  terminar: { name: "Terminar", go: "Terminar por hoy" },
} as const satisfies Record<Act, { name: string; go: string }>;

const remarks = {
  errata: "Ojo", skippable: "Podés saltearlo", attention: "Mirá bien", stop: "Dónde parar",
} as const satisfies Record<RemarkKind, string>;

const relations = {
  strict: "Hace falta antes", recommended: "Ayuda", "acquired-during": "Se aprende acá", "deepened-later": "Vuelve más adelante", review: "Conviene repasarlo",
} as const satisfies Record<Relation, string>;

const pieces = {
  prediction: "Tu predicción", questions: "Las preguntas", explanation: "Tu explicación", notes: "Tus dudas",
} as const satisfies Record<Piece, string>;

export const texts = {
  brand: "Atril",
  acts,
  session: "La sesión",
  unsaved: "Todavía no se guarda nada",
  mood: { day: "Pasar a modo claro", night: "Pasar a modo oscuro", dayShort: "Claro", nightShort: "Oscuro" },
  page: (n: number) => `pág. ${n}`,
  pages: (from: number, to: number) => `págs. ${from} a ${to}`,
  step: (n: number, total: number) => `Paso ${n} de ${total}`,

  retomar: {
    recall: "De memoria",
    count: (n: number, total: number) => `${n} de ${total}`,
    yes: "Me acuerdo",
    no: "No me sale",
    again: "Volver a esta pregunta",
    remind: "Recordármelo",
    explained: (book: string, place: string) => `Está en ${book}, ${place}.`,
    fresh: "Lo tenés fresco. Ya podés seguir.",
  },
  predecir: {
    title: "Antes de abrir el libro",
    label: "Tu predicción",
    placeholder: "Me parece que… porque…",
    commit: "Confirmar mi predicción",
    revise: "Cambiar mi predicción",
    committed: "Predijiste",
  },
  leer: {
    title: "Con el libro",
    where: "Estás en la página",
    previous: "Página anterior",
    next: "Página siguiente",
    rail: "Página del libro",
    mine: "Vos dijiste:",
    remarks,
    noteOpen: "Anotar una duda en esta página",
    noteChange: "Cambiar lo que anoté",
    noteLabel: (page: number) => `Tu duda en la página ${page}`,
    notePlaceholder: "No entiendo por qué…",
    noteDone: "Seguir leyendo",
    skipTo: (page: number) => `Ir a la ${page}`,
  },
  explicar: {
    title: "Con el libro cerrado",
    speak: (minutes: number) => `Empezar los ${minutes === 2 ? "dos" : minutes} minutos`,
    speaking: "Hablá. La línea se completa cuando pasa el tiempo.",
    stop: "Ya lo expliqué",
    spoken: "Listo. Si algo se te trabó, anotalo: es lo que más sirve después.",
    label: "O escribilo con tus palabras",
    placeholder: "El principio dice que…",
  },
  comparar: {
    title: "Al lado de lo tuyo",
    pieces,
    open: "Abrir la explicación",
    openAnswer: "Ver la respuesta",
    sealed: "Leé primero lo tuyo. La explicación está acá cuando la quieras.",
    nothingPredicted: "No escribiste una predicción.",
    predict: "Hacerla ahora",
    nothingExplained: "No escribiste nada. Si lo dijiste en voz alta, acordate de cómo empezaste.",
    explain: "Escribir ahora",
    backTo: (page: number) => `Volver a la página ${page}`,
    criteria: "Lo tenés si…",
  },
  terminar: {
    where: "¿En qué página quedaste?",
    close: (page: number) => `Terminar en la página ${page}`,
    judge: "¿Cómo te quedó?",
    judgeOptional: "No hace falta contestar. Haberlo leído y haberlo entendido son dos cosas distintas.",
    judgements: { understood: "Lo entendí", review: "Quiero repasarlo" },
    closed: "Listo por hoy",
    stopped: (page: number) => `Quedaste en la página ${page}.`,
    finished: (page: number) => `Llegaste al final, en la página ${page}.`,
    judged: { understood: "Dijiste que lo entendiste.", review: "Querés repasarlo." },
    predicted: "Lo que predijiste",
    explained: "Lo que explicaste",
    aloud: "Lo dijiste en voz alta.",
    doubted: "Tus dudas",
    nothing: "Nada escrito.",
    next: "Lo que sigue",
    notYet: "Ese paso todavía no está en Atril.",
    optional: "Si te quedaste con ganas",
    reopen: "Volver al libro",
    startAgain: "Empezar de nuevo",
    willErase: "Se borra todo lo que escribiste en esta sesión.",
    erase: "Borrar y empezar",
    keep: "No, dejarlo como está",
  },
  hand: {
    open: "Notación y fuentes",
    title: "Notación y fuentes",
    close: "Cerrar",
    place: "Dónde está este paso",
    here: "estás acá",
    optional: "optativo",
    notation: "Notación",
    questions: "Preguntas de lectura",
    prerequisites: "Qué hace falta antes",
    relations,
    objectives: "Para qué es este paso",
    copy: "Tu ejemplar",
    checks: "De dónde sale y qué se comprobó",
    verified: (date: string) => `Comprobado el ${date}`,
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
      "other-force": "¿Y con la otra fuerza? Dejá el camino doblado y cambiala.",
      "other-duration": "¿Y con otra duración? Llevala de una punta a la otra.",
      "look-back": "¿Qué queda de tu predicción?",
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
    veiled: "La acción aparece cuando confirmes tu predicción.",
    unveil: "Mostrar la acción sin predecir",
    more: "más acción",
    less: "menos",
    halfPeriod: "medio período",
    example: "Ver el caso",
    assumptions: "Qué supone la figura",
    assumed: (mass: number, reach: number, period: number) =>
      `Masa de ${mass} kg que va de −${reach} m a ${reach} m. El oscilador tiene su centro a mitad de camino y un período de ${period} s. La línea punteada es el movimiento que cumple la ley de Newton. La acción se calcula sumando ½m(v² − ω²x²) a lo largo del camino; para la partícula libre, ω = 0.`,
  },
};
