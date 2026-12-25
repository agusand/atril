/** Why there is no answer, in words for the person who studies. The rest of Atril never depends on any of these. */
export const problems = {
  "empty-question": "Escribí una pregunta.",
  "long-question": "La pregunta es demasiado larga. Dejá sólo la parte que hace falta y mandala de nuevo.",
  busy: "El tutor todavía está con otra pregunta. Esperá a que termine o cancelala.",
  closed: "Atril se está cerrando, y el tutor con él.",
  "not-installed": "No encuentro en esta computadora Gentle Shell con su conexión a Claude, que es lo que usa el tutor. Todo lo demás funciona igual.",
  "could-not-start": "El tutor no pudo arrancar. Probá de nuevo; si sigue igual, abrí Gentle Shell por tu cuenta y fijate si anda. Todo lo demás funciona igual.",
  "signed-out": "Se venció la sesión de Claude que usa el tutor. Entrá de nuevo con Claude Code en esta computadora y volvé a preguntar.",
  "no-quota": "Tu suscripción llegó por ahora a su límite de uso. El tutor vuelve cuando se renueve; Atril no paga ni usa otra cosa en su lugar.",
  "engine-failed": "El tutor se cortó antes de terminar. Lo que llegó a decir quedó guardado; podés preguntar de nuevo.",
  "too-slow": "El tutor tardó demasiado y lo corté. Lo que llegó a decir quedó guardado; probá con una pregunta más corta.",
  "long-answer": "La respuesta se hizo demasiado larga y la corté. Lo que llegó a decir quedó guardado.",
  unsafe: "El tutor no estaba cerrado como tiene que estar, así que lo apagué. Puede pasar después de actualizar Gentle Shell. Queda apagado hasta que Atril se reinicie, y conviene revisarlo antes. Todo lo demás funciona igual.",
} as const;

export type ProblemCode = keyof typeof problems;

/** `message` is for the person. `cause` is for whoever maintains Atril and can quote private text: log only `code`. */
export class TutorProblem extends Error {
  override readonly name = "TutorProblem";
  readonly code: ProblemCode;

  constructor(code: ProblemCode, options?: ErrorOptions) {
    super(problems[code], options);
    this.code = code;
  }
}
