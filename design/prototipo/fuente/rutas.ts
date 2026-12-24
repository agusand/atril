import { useCallback, useEffect, useState } from "react";

export type Seccion = "inicio" | "estudio" | "programa" | "problemas" | "notas" | "biblioteca";
/** `id` nombra lo que se mira dentro de la sección: una lectura, una fase, un problema o un libro. */
export interface Ruta { seccion: Seccion; id: string | null }
const SECCIONES: readonly Seccion[] = ["inicio", "estudio", "programa", "problemas", "notas", "biblioteca"];

export const irA = (seccion: Seccion, id?: string): string => `#/${seccion}${id === undefined ? "" : `/${id}`}`;
const leerRuta = (): Ruta => {
  const [, seccion = "", id] = location.hash.split("/");
  const conocida = SECCIONES.find((nombre) => nombre === seccion);
  return conocida === undefined ? { seccion: "inicio", id: null } : { seccion: conocida, id: id === undefined || id === "" ? null : decodeURIComponent(id) };
};

export interface Navegacion { ruta: Ruta; clave: string; sentido: "adelante" | "atras"; hayAtras: boolean; hayAdelante: boolean; ir: (destino: string) => void }

/** La dirección es la ruta: los botones de la barra, los del navegador y Alt con las flechas hacen lo mismo. */
export function useNavegacion(): Navegacion {
  const [{ lista, posicion, sentido }, setHistoria] = useState<{ lista: readonly string[]; posicion: number; sentido: "adelante" | "atras" }>(
    () => ({ lista: [location.hash], posicion: 0, sentido: "adelante" }));
  useEffect(() => {
    const alCambiar = (): void => setHistoria((historia) => {
      const nuevo = location.hash;
      if (nuevo === historia.lista[historia.posicion]) return historia;
      if (nuevo === historia.lista[historia.posicion - 1]) return { ...historia, posicion: historia.posicion - 1, sentido: "atras" };
      if (nuevo === historia.lista[historia.posicion + 1]) return { ...historia, posicion: historia.posicion + 1, sentido: "adelante" };
      return { lista: [...historia.lista.slice(0, historia.posicion + 1), nuevo], posicion: historia.posicion + 1, sentido: "adelante" };
    });
    addEventListener("hashchange", alCambiar);
    return () => removeEventListener("hashchange", alCambiar);
  }, []);
  const ir = useCallback((destino: string): void => { location.hash = destino; }, []);
  return { ruta: leerRuta(), clave: lista[posicion] ?? "", sentido, hayAtras: posicion > 0, hayAdelante: posicion < lista.length - 1, ir };
}
