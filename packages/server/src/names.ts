import type { StudyState, WritingState } from "./study-state.ts";

// What each thing that is recorded is called in Spanish, for the export and for the tutor.

export const statusNames: Readonly<Record<StudyState["value"]["status"], string>> = {
  pending: "pendiente", "in-progress": "en curso", "partially-completed": "completada en parte", completed: "completada", skipped: "omitida",
  "partially-read": "leído en parte", read: "leído", understood: "comprendido", "needs-review": "para repasar", postponed: "para más adelante", done: "hecho",
};
export const kindNames: Readonly<Record<WritingState["value"]["kind"], string>> = {
  prediction: "Predicción", answer: "Respuesta", explanation: "Explicación", doubt: "Duda", note: "Nota",
};
