import { faseDe, pasos, programa, type Paso } from "./datos.ts";
import { progresoDeEjemplo } from "./ejemplo.ts";

export type Resultado = "salio" | "en-parte" | "no-salio";
export const RESULTADOS: readonly { valor: Resultado; texto: string }[] = [
  { valor: "salio", texto: "Me salió" }, { valor: "en-parte", texto: "En parte" }, { valor: "no-salio", texto: "No me salió" },
];
export const textoDeResultado = (resultado: Resultado | null): string | undefined => RESULTADOS.find(({ valor }) => valor === resultado)?.texto;
export interface MarcaDeLectura { como: "leida" | "salteada"; cuando: string | null }
export interface HojaDeProblema { pistas: number; pidioSolucion: boolean; loQueDio: string; resultado: Resultado | null; pospuesto: boolean; cuando: string | null }
export interface Nota { id: string; tipo: "nota" | "duda"; texto: string; paso: Paso; cuando: string; resuelta: boolean }
export interface Progreso {
  lecturas: Readonly<Record<string, MarcaDeLectura>>;
  problemas: Readonly<Record<string, HojaDeProblema>>;
  notas: readonly Nota[];
  libros: readonly string[];
}
export interface Estado { progreso: Progreso; antes: readonly { progreso: Progreso; aviso: string }[]; aviso: { texto: string; clave: number } | null }

export type Accion =
  | { tipo: "marcar"; ids: readonly string[]; como: MarcaDeLectura["como"]; aviso: string; antesDeAtril?: boolean }
  | { tipo: "desmarcar"; id: string; aviso: string }
  | { tipo: "hoja"; id: string; cambio: Partial<HojaDeProblema>; aviso?: string }
  | { tipo: "anotar"; nota: Nota; aviso: string }
  | { tipo: "resolver"; id: string; aviso: string }
  | { tipo: "borrar-nota"; id: string; aviso: string }
  | { tipo: "libro"; id: string }
  | { tipo: "reemplazar"; progreso: Progreso; aviso: string }
  | { tipo: "deshacer" }
  | { tipo: "cerrar-aviso" };

export const PROGRESO_VACIO: Progreso = { lecturas: {}, problemas: {}, notas: [], libros: [] };
export const HOJA_VACIA: HojaDeProblema = { pistas: 0, pidioSolucion: false, loQueDio: "", resultado: null, pospuesto: false, cuando: null };
export const hojaDe = (progreso: Progreso, id: string): HojaDeProblema => progreso.problemas[id] ?? HOJA_VACIA;
export const ahora = (): string => new Date().toISOString();

const PASOS_ATRAS = 30;

/** Con `aviso`, el cambio se anuncia y se puede deshacer. Sin él (lo que se escribe) sólo se guarda, y lo anterior ya no se deshace: volver atrás borraría lo escrito. */
export function reducir(estado: Estado, accion: Accion): Estado {
  const { progreso, antes, aviso } = estado;
  const cambiar = (nuevo: Progreso, texto?: string): Estado => texto === undefined
    ? { progreso: nuevo, antes: [], aviso: null }
    : { progreso: nuevo, antes: [...antes, { progreso, aviso: texto }].slice(-PASOS_ATRAS), aviso: { texto, clave: (aviso?.clave ?? 0) + 1 } };
  switch (accion.tipo) {
    case "marcar": {
      const cuando = accion.antesDeAtril === true ? null : ahora();
      const lecturas = { ...progreso.lecturas, ...Object.fromEntries(accion.ids.map((id) => [id, { como: accion.como, cuando }])) };
      // Al marcar de una vez lo leído antes, los problemas de esas fases quedan para después: nunca frenan.
      const problemas = accion.antesDeAtril !== true ? progreso.problemas : {
        ...progreso.problemas,
        ...Object.fromEntries(programa.fases
          .filter((fase) => fase.lecturas.every((id) => lecturas[id] !== undefined) && hojaDe(progreso, fase.problema).resultado === null)
          .map((fase) => [fase.problema, { ...hojaDe(progreso, fase.problema), pospuesto: true }])),
      };
      return cambiar({ ...progreso, lecturas, problemas }, accion.aviso);
    }
    case "desmarcar": {
      const { [accion.id]: _, ...lecturas } = progreso.lecturas;
      return cambiar({ ...progreso, lecturas }, accion.aviso);
    }
    case "hoja":
      return cambiar({ ...progreso, problemas: { ...progreso.problemas, [accion.id]: { ...hojaDe(progreso, accion.id), ...accion.cambio } } }, accion.aviso);
    case "anotar":
      return cambiar({ ...progreso, notas: [accion.nota, ...progreso.notas] }, accion.aviso);
    case "resolver":
      return cambiar({ ...progreso, notas: progreso.notas.map((nota) => nota.id === accion.id ? { ...nota, resuelta: !nota.resuelta } : nota) }, accion.aviso);
    case "borrar-nota":
      return cambiar({ ...progreso, notas: progreso.notas.filter(({ id }) => id !== accion.id) }, accion.aviso);
    case "libro":
      return cambiar({ ...progreso, libros: progreso.libros.includes(accion.id) ? progreso.libros.filter((id) => id !== accion.id) : [...progreso.libros, accion.id] });
    case "reemplazar":
      return cambiar(accion.progreso, accion.aviso);
    case "deshacer": {
      const ultimo = antes.at(-1);
      return ultimo === undefined ? estado
        : { progreso: ultimo.progreso, antes: antes.slice(0, -1), aviso: null };
    }
    case "cerrar-aviso":
      return { ...estado, aviso: null };
  }
}

export type Situacion = "leida" | "salteada" | "hecho" | "pospuesto" | "ahora" | "pendiente";
export const estaResuelto = (progreso: Progreso, { tipo, id }: Paso): boolean =>
  tipo === "lectura" ? progreso.lecturas[id] !== undefined : hojaDe(progreso, id).resultado !== null || hojaDe(progreso, id).pospuesto;
/** Lo que toca: el primer paso, en orden, que no está leído, salteado, hecho ni dejado para después. */
export const pasoActual = (progreso: Progreso): Paso | null => pasos.find((paso) => !estaResuelto(progreso, paso)) ?? null;
export function situacionDe(progreso: Progreso, paso: Paso): Situacion {
  if (paso.tipo === "lectura") {
    const marca = progreso.lecturas[paso.id];
    if (marca !== undefined) return marca.como;
  } else {
    const hoja = hojaDe(progreso, paso.id);
    if (hoja.resultado !== null) return "hecho";
    if (hoja.pospuesto) return "pospuesto";
  }
  return pasoActual(progreso)?.id === paso.id ? "ahora" : "pendiente";
}
export const faseCerrada = (progreso: Progreso, id: string): boolean => {
  const { lecturas, problema } = faseDe(id);
  return lecturas.every((lectura) => progreso.lecturas[lectura] !== undefined) && hojaDe(progreso, problema).resultado !== null;
};

const CLAVE = "atril-prototipo";
/** En el lienzo de diseño no hay dónde guardar: ahí el prototipo empieza siempre en el ejemplo. */
export function estadoGuardado(): Estado {
  const guardado = leerGuardado(CLAVE);
  return { antes: [], aviso: null, progreso: guardado === null ? progresoDeEjemplo : JSON.parse(guardado) as Progreso };
}
export function leerGuardado(clave: string): string | null {
  try { return localStorage.getItem(clave); } catch { return null; }
}
export function guardar(clave: string, valor: string): void {
  try { localStorage.setItem(clave, valor); } catch { /* sin almacenamiento, vive hasta cerrar la página */ }
}
export const guardarProgreso = (progreso: Progreso): void => guardar(CLAVE, JSON.stringify(progreso));
