/**
 * The books that the person has: the list that they gave (L18 in `odd/brief.md`), with what was known of each copy. It is personal and
 * belongs to no program, so its place is the study, next to the progress. It is here only while the service has nowhere to record it.
 */
export interface OwnBook {
  /** In the catalogue. When no program reads it, or it is not there, the book is only to consult. */
  work?: string;
  title: string;
  authors: readonly string[];
  /** Whether it is certain that this is their book. */
  isSure: boolean;
  known: string;
  check: string;
}

const unknownEdition = "Título seguro, edición desconocida.";

export const ownBooks: readonly OwnBook[] = [
  { work: "apostol-calculus-1", title: "Calculus I", authors: ["Apostol"], isSure: true, known: "Título seguro, edición por confirmar.", check: "que sea la 2.ª edición" },
  { work: "apostol-calculus-2", title: "Calculus II", authors: ["Apostol"], isSure: true, known: "Título seguro, edición por confirmar.", check: "que sea la 2.ª edición, con espacios lineales en el 1, determinantes en el 3 y autovalores en el 4" },
  { work: "marsden-tromba-vector-calculus", title: "Cálculo Vectorial", authors: ["Marsden", "Tromba"], isSure: true, known: unknownEdition, check: "divergencia y rotor en 4.3–4.4; integrales múltiples en 5–6; Green, Stokes y Gauss en 8" },
  { work: "zill-shanahan-complex-analysis", title: "Introducción al Análisis Complejo", authors: ["Zill", "Shanahan"], isSure: true, known: unknownEdition, check: "capítulos de integración y residuos" },
  { work: "simmons-differential-equations", title: "Ecuaciones Diferenciales", authors: ["Simmons"], isSure: true, known: unknownEdition, check: "capítulos de segundo orden, de series y de sistemas" },
  { work: "feynman-lectures-1", title: "Lecciones de Física I", authors: ["Feynman", "Leighton", "Sands"], isSure: true, known: unknownEdition, check: "edición y numeración de capítulos" },
  { work: "king-vibrations-and-waves", title: "Vibrations and Waves", authors: ["King"], isSure: true, known: "Se supone la de 2009; existe una 2.ª de 2026.", check: "año e índice completo" },
  { work: "halliday-resnick-krane-physics-2", title: "Física II, versión ampliada", authors: ["Halliday", "Resnick", "Krane"], isSure: true, known: "Edición desconocida.", check: "número de edición: la 5.ª numera el electromagnetismo desde el 25" },
  { title: "Física II, Campos y Ondas", authors: ["Alonso", "Finn"], isSure: true, known: unknownEdition, check: "edición e índice" },
  { title: "Física universitaria", authors: [], isSure: true, known: "No se sabe de quién es ni qué edición.", check: "autor, edición y año" },
  { work: "zemansky-heat-and-thermodynamics", title: "Calor y Termodinámica", authors: ["Zemansky"], isSure: true, known: "Edición desconocida.", check: "edición y si figura Dittman como coautor" },
  { work: "adkins-equilibrium-thermodynamics", title: "Termodinámica del Equilibrio", authors: ["Adkins"], isSure: false, known: "**Pendiente de confirmación.** El autor y el título coinciden con Reverté, 1977, ISBN 978-84-291-4145-0.", check: "autor, año, ISBN y el capítulo de Carathéodory" },
  { work: "sears-salinger-statistical-thermodynamics", title: "Termodinámica, teoría cinética y termodinámica estadística", authors: ["Sears", "Salinger"], isSure: false, known: "Material impreso. **Pendiente de confirmación.** Candidato: Reverté, ISBN 9788429141610.", check: "cualquier portada o encabezado; si 9 y 10 son teoría cinética y transporte" },
];
