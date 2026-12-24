import { createContext, useContext, useEffect, useRef, type ButtonHTMLAttributes, type Dispatch, type ReactNode } from "react";
import { lecturaDe, libroDe, mayuscula, problemaDe, type Paso } from "./datos.ts";
import type { Accion, Nota, Progreso, Situacion } from "./estado.ts";
import { irA } from "./rutas.ts";

export interface Taller { progreso: Progreso; hacer: Dispatch<Accion>; ir: (destino: string) => void; actual: Paso | null }
export const ContextoDelTaller = createContext<Taller | null>(null);
export function useTaller(): Taller {
  const taller = useContext(ContextoDelTaller);
  if (taller === null) throw new Error("useTaller va adentro de la aplicación");
  return taller;
}

export type NombreDeIcono = "house" | "book-open" | "list-tree" | "square-pen" | "notebook-pen" | "library" | "search" | "message-square-text" | "sun" | "moon"
  | "keyboard" | "arrow-left" | "arrow-right" | "chevron-right" | "check" | "skip-forward" | "undo-2" | "x" | "eye" | "eye-off" | "lightbulb" | "ellipsis"
  | "arrow-left-right" | "circle-question-mark" | "atom" | "arrow-up" | "trash-2" | "clock" | "unplug" | "list-checks" | "rotate-ccw" | "plus" | "corner-down-left";
export const Icono = ({ nombre, tamano = 16 }: { nombre: NombreDeIcono; tamano?: number }) =>
  <svg className="icono" width={tamano} height={tamano} aria-hidden="true"><use href={`#i-${nombre}`} /></svg>;

export const Tecla = ({ children }: { children: string }) =>
  <span className="teclas" aria-hidden="true">{children.split(" ").map((tecla) => <kbd key={tecla}>{tecla}</kbd>)}</span>;

interface PropsDeBoton extends ButtonHTMLAttributes<HTMLButtonElement> {
  clase?: "principal" | "comun" | "callado"; icono?: NombreDeIcono; atajo?: string;
}
export const Boton = ({ clase = "comun", icono, atajo, children, ...resto }: PropsDeBoton) => (
  <button type="button" className={`boton ${clase}`} {...resto}>
    {icono === undefined ? null : <Icono nombre={icono} />}{children}{atajo === undefined ? null : <Tecla>{atajo}</Tecla>}
  </button>
);

interface PropsDeBotonIcono extends ButtonHTMLAttributes<HTMLButtonElement> {
  icono: NombreDeIcono; nombre: string; atajo?: string; lado?: "abajo" | "arriba" | "izquierda";
}
export const BotonIcono = ({ icono, nombre, atajo, lado = "abajo", ...resto }: PropsDeBotonIcono) => (
  <button type="button" className="boton-icono" aria-label={nombre} data-ayuda={atajo === undefined ? nombre : `${nombre}  ${atajo}`} data-lado={lado} {...resto}>
    <Icono nombre={icono} />
  </button>
);

/** Texto del programa, con sus fórmulas ya dibujadas por construir.ts a partir de content/. */
export const Rico = ({ html, clase = "", en: Etiqueta = "span" }: { html: string; clase?: string; en?: "span" | "div" | "p" }) =>
  <Etiqueta className={clase} dangerouslySetInnerHTML={{ __html: html }} />;

/** Qué se lee de un libro en una etapa planeada. Algunos todavía no tienen los capítulos elegidos. */
export const Tramo = ({ donde, nota }: { donde: string; nota: string | null }) =>
  <span>{donde === "" ? "Capítulos por definir" : mayuscula(donde)}{nota === null ? null : <Rico clase="menor" html={nota} />}</span>;

const TEXTO_DE_SITUACION: Record<Situacion, string> = {
  leida: "Leída", salteada: "Salteada", hecho: "Hecho", pospuesto: "Para después", ahora: "Ahora", pendiente: "Pendiente",
};
/** El estado de un paso. La forma alcanza sin el color, y el nombre va para quien no la ve. */
export function Marca({ situacion, problema = false }: { situacion: Situacion; problema?: boolean }) {
  return (
    <svg className={`marca ${situacion}`} width="16" height="16" viewBox="0 0 16 16" role="img" aria-label={TEXTO_DE_SITUACION[situacion]}>
      <g className="contorno">{problema ? <rect x="2.25" y="2.25" width="11.5" height="11.5" rx="2.75" /> : <circle cx="8" cy="8" r="5.75" />}</g>
      {situacion === "leida" || situacion === "hecho" ? <path className="tilde" d="m5.3 8.2 1.9 1.9 3.6-4" /> : null}
      {situacion === "salteada" ? <path className="raya" d="M5.5 8h5" /> : null}
      {situacion === "pospuesto" ? <path className="raya" d="M8 5.2V8l1.8 1.4" /> : null}
      {situacion !== "ahora" ? null : problema ? <rect className="punto" x="5.2" y="5.2" width="5.6" height="5.6" rx="1.2" /> : <circle className="punto" cx="8" cy="8" r="2.9" />}
    </svg>
  );
}

/** Se despliega en su lugar. Cerrado, lo de adentro no recibe el foco. */
export const Plegable = ({ abierto, id, children }: { abierto: boolean; id: string; children: ReactNode }) =>
  <div className="plegable" data-abierto={abierto} id={id} inert={!abierto}><div>{children}</div></div>;

export function Dialogo({ abierto, alCerrar, nombre, clase, children }: { abierto: boolean; alCerrar: () => void; nombre: string; clase: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialogo = ref.current;
    if (abierto && dialogo?.open === false) dialogo.showModal();
    if (!abierto && dialogo?.open === true) dialogo.close();
  }, [abierto]);
  return (
    <dialog ref={ref} className={clase} aria-label={nombre} onClose={() => { if (abierto) alCerrar(); }} onClick={(evento) => { if (evento.target === ref.current) alCerrar(); }}>
      {abierto ? children : null}
    </dialog>
  );
}

interface PropsDeOpciones<Valor extends string> { nombre: string; valor: Valor | null; opciones: readonly { valor: Valor; texto: string }[]; alElegir: (valor: Valor) => void }
export const Opciones = <Valor extends string>({ nombre, valor, opciones, alElegir }: PropsDeOpciones<Valor>) => (
  <div className="opciones" role="group" aria-label={nombre}>
    {opciones.map((opcion) => <button key={opcion.valor} type="button" aria-pressed={opcion.valor === valor} onClick={() => alElegir(opcion.valor)}>{opcion.texto}</button>)}
  </div>
);

export const fecha = (iso: string): string => new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long" }).format(new Date(iso));
export const enlaceDe = (paso: Paso, actual: Paso | null): string =>
  paso.tipo === "problema" ? irA("problemas", paso.id) : paso.id === actual?.id ? irA("estudio") : irA("estudio", paso.id);

export function FilaDeNota({ nota, conLugar = true }: { nota: Nota; conLugar?: boolean }) {
  const { hacer, actual } = useTaller();
  const esDuda = nota.tipo === "duda";
  const { tipo, id } = nota.paso;
  const lugar = tipo === "problema" ? problemaDe(id).titulo : `${libroDe(lecturaDe(id).lugar.libro).corto}, ${lecturaDe(id).titulo}`;
  return (
    <li className="nota" data-resuelta={nota.resuelta}>
      <span className="nota-tipo"><Icono nombre={esDuda ? "circle-question-mark" : "notebook-pen"} /></span>
      <div className="nota-cuerpo">
        <p>{nota.texto}</p>
        <p className="menor">
          {esDuda ? nota.resuelta ? "Duda resuelta" : "Duda abierta" : "Nota"} · {fecha(nota.cuando)}
          {conLugar ? <> · <a href={enlaceDe(nota.paso, actual)}>{lugar}</a></> : null}
        </p>
      </div>
      <div className="nota-acciones">
        {esDuda ? (
          <Boton clase="callado" icono={nota.resuelta ? "rotate-ccw" : "check"} onClick={() => hacer({ tipo: "resolver", id: nota.id, aviso: nota.resuelta ? "La duda vuelve a estar abierta" : "Duda resuelta" })}>
            {nota.resuelta ? "Reabrir" : "La resolví"}
          </Boton>
        ) : null}
        <BotonIcono icono="trash-2" nombre="Borrar" lado="izquierda" onClick={() => hacer({ tipo: "borrar-nota", id: nota.id, aviso: esDuda ? "Duda borrada" : "Nota borrada" })} />
      </div>
    </li>
  );
}
