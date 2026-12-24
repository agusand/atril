import crudo from "./datos.json";
import type { Fase, Lectura, Libro, Problema, Programa } from "./modelo.ts";

export const programa = crudo as Programa;

const indice = <T extends { id: string }>(lista: readonly T[]) => {
  const mapa = new Map(lista.map((dato) => [dato.id, dato]));
  return (id: string): T => {
    const dato = mapa.get(id);
    if (dato === undefined) throw new Error(`No existe ${id}`);
    return dato;
  };
};
export const lecturaDe: (id: string) => Lectura = indice(programa.lecturas);
export const problemaDe: (id: string) => Problema = indice(programa.problemas);
export const faseDe: (id: string) => Fase = indice(programa.fases);
export const libroDe: (id: string) => Libro = indice(programa.libros);

/** El orden de la carrera: las lecturas de cada fase y, al final, su problema. */
export type Paso = { tipo: "lectura"; id: string; fase: string } | { tipo: "problema"; id: string; fase: string };
export const pasos: readonly Paso[] = programa.fases.flatMap((fase): Paso[] => [
  ...fase.lecturas.map((id): Paso => ({ tipo: "lectura", id, fase: fase.id })),
  { tipo: "problema", id: fase.problema, fase: fase.id },
]);

export const nombreDeLectura = ({ lugar }: Lectura): string => `${libroDe(lugar.libro).corto}, ${lugar.donde}`;
export const mayuscula = (texto: string): string => texto.charAt(0).toUpperCase() + texto.slice(1);
export const contar = (cantidad: number, uno: string, varios: string): string => `${cantidad} ${cantidad === 1 ? uno : varios}`;
