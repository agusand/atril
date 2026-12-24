/** Lo que el prototipo lee de content/. El HTML ya viene con las fórmulas dibujadas. */
export type Html = string;

export interface Libro { id: string; corto: string; titulo: string; autores: string; tipo: "book" | "paper" | "other" | "website"; edicion: string; nota: Html | null }
export interface Lugar { libro: string; donde: string }
export interface Lectura {
  id: string; numero: number; fase: string; titulo: string; porque: Html; lugar: Lugar; extra: { lugar: Lugar; nota: Html } | null;
  optativa: boolean; nota: Html | null; indicaciones: Html | null; salteala: Html | null; atencion: Html[];
}
export interface Problema {
  id: string; fase: string; titulo: string; materiales: string; tiempo: string; enunciado: Html; pistas: Html[];
  respuesta: Html; desarrollo: Html; criterios: Html[]; errores: Html[]; masLejos: Html | null;
}
export interface Fase { id: string; numero: number; titulo: string; logro: string; lecturas: string[]; problema: string }
export interface Tramo { libro: string; donde: string; nota: Html | null }
export type Parte = "tronco" | "destinos" | "ramas";
export interface Etapa { id: string; numero: number; parte: Parte; titulo: string; resumen: string; proposito: Html; porqueAca: Html | null; fases: string[]; tramos: Tramo[] }
export interface Programa {
  id: string; titulo: string; descripcion: string; etapas: Etapa[]; fases: Fase[]; lecturas: Lectura[]; problemas: Problema[]; libros: Libro[];
}
