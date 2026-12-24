import type { Paso } from "./datos.ts";
import type { Progreso } from "./estado.ts";

// ES UN EJEMPLO. Nada de esto lo hizo la persona: fechas, resultados y notas están inventados para poder juzgar las pantallas.
// Los libros sí son de su lista (L18 de odd/brief.md).
const leida = (dia: string) => ({ como: "leida", cuando: `${dia}T21:00:00.000Z` }) as const;
const hecho = (dia: string, resultado: "salio" | "en-parte" | "no-salio", pistas: number, loQueDio: string) =>
  ({ pistas, pidioSolucion: true, loQueDio, resultado, pospuesto: false, cuando: `${dia}T21:00:00.000Z` });

const en = (id: string, fase: string): Paso => ({ tipo: "lectura", id, fase });

export const progresoDeEjemplo: Progreso = {
  lecturas: {
    "physics.atoms-in-motion": leida("2026-11-10"),
    "physics.basic-physics": leida("2026-11-12"),
    "physics.physics-and-other-sciences": { como: "salteada", cuando: "2026-11-12T21:10:00.000Z" },
    "physics.energy-conservation": leida("2026-11-14"),
    "physics.time-and-distance": leida("2026-11-20"),
    "math.induction-and-sums": { como: "salteada", cuando: "2026-11-20T21:30:00.000Z" },
    "physics.probability": leida("2026-11-22"),
    "physics.law-of-gravitation": leida("2026-11-29"),
    "math.limits-and-continuity": leida("2026-12-01"),
    "math.derivative": leida("2026-12-03"),
    "physics.motion": leida("2026-12-04"),
    "math.integral": leida("2026-12-08"),
    "physics.newtons-laws": leida("2026-12-10"),
    "physics.momentum-conservation": leida("2026-12-17"),
    "math.vectors-and-dot-product": leida("2026-12-19"),
    "physics.vectors-in-physics": leida("2026-12-22"),
  },
  problemas: {
    "physics.water-cohesion": hecho("2026-11-16", "salio", 0, "2.260 J por gramo y 1,8 × 10⁻¹⁰ m. En el punto 4 me dieron cinco veces más moléculas de las que hay."),
    "physics.hearth-age": hecho("2026-11-26", "en-parte", 2, "9.000 años. El margen lo calculé sin restar el error del detector vacío."),
    "physics.stopped-moon": hecho("2026-12-14", "salio", 3, "4,9 días con la tabla. La elipse aplastada la entendí después de la pista 3."),
    "physics.jupiter-flyby": { pistas: 0, pidioSolucion: false, loQueDio: "", resultado: null, pospuesto: true, cuando: null },
  },
  notas: [
    { id: "n4", tipo: "duda", texto: "Si F = ma define la fuerza, ¿qué parte de la ley podría salir mal en un experimento?", paso: en("physics.characteristics-of-force", "what-a-force-does"), cuando: "2026-12-23T21:00:00.000Z", resuelta: false },
    { id: "n3", tipo: "nota", texto: "Un vector no es una flecha: es algo que cambia como un desplazamiento cuando giro los ejes.", paso: en("physics.vectors-in-physics", "what-a-collision-keeps"), cuando: "2026-12-22T21:00:00.000Z", resuelta: false },
    { id: "n2", tipo: "duda", texto: "¿Por qué Apostol define la integral antes que la derivada?", paso: en("math.integral", "describing-motion"), cuando: "2026-12-08T21:00:00.000Z", resuelta: false },
    { id: "n1", tipo: "duda", texto: "¿Por qué la suma de los errores no crece igual que la cantidad de mediciones?", paso: en("physics.probability", "measuring-the-unseen"), cuando: "2026-11-22T21:00:00.000Z", resuelta: true },
  ],
  libros: ["feynman-lectures-1", "apostol-calculus-1", "simmons-differential-equations", "king-vibrations-and-waves", "marsden-tromba-vector-calculus", "zill-shanahan-complex-analysis"],
};
