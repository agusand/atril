import { useEffect, useRef, useState } from "react";
import { faseDe, lecturaDe, nombreDeLectura, problemaDe, type Paso } from "./datos.ts";
import { ahora, hojaDe, type Progreso } from "./estado.ts";
import { pasoMirado } from "./estudio.tsx";
import { Boton, BotonIcono, Icono, Rico, useTaller } from "./piezas.tsx";
import { irA, type Ruta } from "./rutas.ts";

export interface Mensaje { de: "vos" | "tutor" | "aviso"; html: string }
interface Contexto { clave: string; ve: string; noVe: string; ejemplo: readonly Mensaje[]; sugerencias: readonly { pregunta: string; respuesta: string }[]; paso: Paso | null }

const escapar = (texto: string): string => texto.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

// ES UN EJEMPLO. El tutor todavía no existe: estas conversaciones están escritas a mano para poder juzgar el panel.
const CONVERSACIONES: Readonly<Record<string, readonly Mensaje[]>> = {
  "physics.characteristics-of-force": [
    { de: "vos", html: "¿La fórmula del rozamiento es una ley o un ajuste?" },
    { de: "tutor", html: "Probemos con un caso. Dos bloques de cobre muy limpios, en vacío, apoyados uno sobre otro. ¿Esperás que valga la misma fórmula?" },
    { de: "vos", html: "Supongo que no. Tan limpios se pegarían." },
    { de: "tutor", html: "Se pegan, sí. Entonces la fórmula no sale de un principio: resume lo que pasa entre superficies sucias y ásperas, y vale mientras se parezcan a las que se midieron.<br><br>¿En cuál de tus dos listas de fuerzas la pondrías?" },
  ],
  "physics.climbers-rope": [
    { de: "vos", html: "En el punto 1 puse que abajo de todo la tensión es igual al peso. Me da 785 N." },
    { de: "tutor", html: "Abajo de todo la velocidad es cero. ¿Y un instante después? ¿Se queda quieto o sale para arriba?" },
    { de: "vos", html: "Sale para arriba. Entonces la tensión es más grande que el peso." },
    { de: "tutor", html: "Eso mismo, y no sabés cuánto más, porque no conocés la aceleración ahí. ¿Qué cantidad sí conocés en la salida y en el punto más bajo, sin saber qué pasó en el medio?" },
  ],
};

function contextoDe({ seccion, id }: Ruta, actual: Paso | null, progreso: Progreso): Contexto {
  const base = { paso: actual, noVe: "tu libro ni tu hoja de papel" };
  const conNotas = (paso: string): string => progreso.notas.some((nota) => nota.paso.id === paso) ? ", por qué y tus notas" : " y por qué";
  const paso = seccion === "problemas" && id !== null ? { tipo: "problema", id, fase: problemaDe(id).fase } as const : seccion === "estudio" ? pasoMirado(id, actual) : null;
  if (paso?.tipo === "problema") {
    const problema = problemaDe(paso.id);
    const { pistas, pidioSolucion } = hojaDe(progreso, paso.id);
    return {
      ...base, paso, clave: paso.id, ve: `el enunciado de «${problema.titulo}», lo que escribiste en «Qué te dio» y cuántas pistas abriste (${pistas})`,
      ejemplo: CONVERSACIONES[paso.id] ?? [],
      sugerencias: [{ pregunta: "No sé por dónde empezar", respuesta: `Empecemos por el punto 1. Contame con tus palabras qué pregunta y qué dato te parece que falta.${pistas === 0 ? " Si preferís, abrí la primera pista: está al lado del enunciado." : ""}` },
        ...(pidioSolucion ? [] : [{ pregunta: "Decime el resultado", respuesta: "Todavía no: si lo querés ver, está el botón «Comparar con la solución». Decime qué te dio a vos y buscamos juntos dónde se separa." }])],
    };
  }
  if (paso?.tipo === "lectura") {
    const lectura = lecturaDe(paso.id);
    const fase = faseDe(lectura.fase);
    return {
      ...base, paso, clave: paso.id, ve: `qué te toca leer (${nombreDeLectura(lectura)})${conNotas(paso.id)}`, ejemplo: CONVERSACIONES[paso.id] ?? [],
      sugerencias: [
        { pregunta: "¿Por qué leo esto ahora?", respuesta: `${lectura.porque} La fase entera busca esto: ${fase.logro.charAt(0).toLowerCase()}${fase.logro.slice(1)}` },
        { pregunta: "Haceme una pregunta", respuesta: "Antes de abrir el libro: ¿qué esperás que diga esta lectura? Escribímelo en dos líneas y al terminar lo comparamos." },
      ],
    };
  }
  const general = { pregunta: "¿Por qué la etapa 1 saltea capítulos de Feynman?", respuesta: "Los capítulos 26 a 46 son luz, cuántica y calor. Tienen su lugar en las etapas 5 a 7, cuando ya sabés lo que usan." };
  return { ...base, clave: seccion, ve: `en qué pantalla estás, el programa y por dónde vas`, ejemplo: [], sugerencias: [general] };
}

interface PropsDeTutor {
  abierto: boolean; ruta: Ruta; conectado: boolean; charlas: Readonly<Record<string, readonly Mensaje[]>>;
  alHablar: (clave: string, mensajes: readonly Mensaje[]) => void; alCerrar: () => void; alReconectar: () => void;
}
export function Tutor({ abierto, ruta, conectado, charlas, alHablar, alCerrar, alReconectar }: PropsDeTutor) {
  const { progreso, hacer, actual } = useTaller();
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);
  const final = useRef<HTMLDivElement>(null);
  const contexto = contextoDe(ruta, actual, progreso);
  const mensajes = charlas[contexto.clave] ?? contexto.ejemplo;
  const usadas = new Set(mensajes.filter(({ de }) => de === "vos").map(({ html }) => html));
  const libres = contexto.sugerencias.filter(({ pregunta }) => !usadas.has(pregunta));

  // En el teléfono no: abriría el teclado encima de la conversación.
  useEffect(() => { if (abierto && matchMedia("(hover: hover)").matches) campo.current?.focus({ preventScroll: true }); }, [abierto]);
  useEffect(() => { final.current?.scrollIntoView({ block: "end" }); }, [mensajes.length, pensando, contexto.clave]);

  const responder = (pregunta: string, respuesta: string): void => {
    const conPregunta = [...mensajes, { de: "vos", html: pregunta } as const];
    alHablar(contexto.clave, conPregunta);
    setPensando(true);
    setTimeout(() => { alHablar(contexto.clave, [...conPregunta, { de: "tutor", html: respuesta }]); setPensando(false); }, 700);
  };
  // El tutor de verdad no existe: lo que se escribe a mano muestra qué pasa cuando no puede contestar. Nada se pierde.
  const preguntar = (): void => {
    const pregunta = texto.trim();
    const paso = contexto.paso;
    if (pregunta === "" || paso === null) return;
    const cuando = ahora();
    hacer({ tipo: "anotar", nota: { id: cuando, tipo: "duda", texto: pregunta, paso, cuando, resuelta: false }, aviso: "Pregunta guardada como duda" });
    alHablar(contexto.clave, [...mensajes, { de: "vos", html: escapar(pregunta) }, { de: "aviso", html: "Ahora no puedo contestar. Tu pregunta quedó guardada en Notas, como duda." }]);
    setTexto("");
  };

  return (
    <aside className="tutor" data-abierto={abierto} inert={!abierto} aria-label="Tutor">
      <header><h2>Tutor</h2><BotonIcono icono="x" nombre="Cerrar el tutor" atajo="T" lado="izquierda" onClick={alCerrar} /></header>
      <div className="tutor-ve">
        <p><Icono nombre="eye" tamano={14} /><span><b>Veo</b> {contexto.ve}.</span></p>
        <p><Icono nombre="eye-off" tamano={14} /><span><b>No veo</b> {contexto.noVe}. Si importa, copiame la frase.</span></p>
      </div>
      <div className="charla" role="log" aria-label="Conversación" tabIndex={0}>
        {conectado ? null : (
          <div className="sin-tutor">
            <Icono nombre="unplug" tamano={20} />
            <h3>El tutor no está disponible</h3>
            <p>Lo demás funciona igual. Si te quedó una pregunta, escribila abajo: se guarda como duda.</p>
            <Boton icono="rotate-ccw" onClick={alReconectar}>Probar de nuevo</Boton>
          </div>
        )}
        {conectado && mensajes.length === 0 ? <p className="vacio">Preguntá algo de lo que tenés en pantalla. Prefiero que lo intentes vos primero, así que a veces te contesto con otra pregunta.</p> : null}
        {conectado ? mensajes.map(({ de, html }, i) => (
          <div className={`mensaje de-${de}`} key={`${contexto.clave}${i}`}>
            <span className="solo-lector">{de === "vos" ? "Vos:" : "Tutor:"}</span><Rico en="p" html={html} />
            {de === "aviso" ? <a className="boton callado" href={irA("notas")}>Ver en Notas</a> : null}
          </div>
        )) : null}
        {pensando ? <p className="menor pensando">Pensando</p> : null}
        <div ref={final} />
      </div>
      {conectado && libres.length > 0 && !pensando ? (
        <div className="sugerencias">{libres.map(({ pregunta, respuesta }) => <button key={pregunta} type="button" onClick={() => responder(pregunta, respuesta)}>{pregunta}</button>)}</div>
      ) : null}
      <form className="escribir" onSubmit={(evento) => { evento.preventDefault(); preguntar(); }}>
        <textarea ref={campo} rows={2} value={texto} aria-label="Tu pregunta" placeholder={conectado ? "Preguntá sobre esta pantalla" : "Escribí tu duda"} onChange={(evento) => setTexto(evento.target.value)}
          onKeyDown={(evento) => { if (evento.key === "Enter" && !evento.shiftKey) { evento.preventDefault(); preguntar(); } }} />
        <button type="submit" className="enviar" aria-label={conectado ? "Preguntar" : "Guardar como duda"} disabled={texto.trim() === ""}><Icono nombre="arrow-up" /></button>
      </form>
    </aside>
  );
}
