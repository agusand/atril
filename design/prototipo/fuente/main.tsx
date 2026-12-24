import { useEffect, useLayoutEffect, useReducer, useRef, useState, type ReactNode, type RefObject } from "react";
import { createRoot } from "react-dom/client";
import { faseDe, lecturaDe, nombreDeLectura, problemaDe, programa } from "./datos.ts";
import { progresoDeEjemplo } from "./ejemplo.ts";
import { estadoGuardado, guardar, guardarProgreso, leerGuardado, pasoActual, PROGRESO_VACIO, reducir } from "./estado.ts";
import { Estudio, pasoMirado } from "./estudio.tsx";
import { Inicio } from "./inicio.tsx";
import { Biblioteca, Notas } from "./otras.tsx";
import { Paleta, type Orden } from "./paleta.tsx";
import { BotonIcono, ContextoDelTaller, Dialogo, Icono, Tecla, type NombreDeIcono } from "./piezas.tsx";
import { PantallaProblema, Problemas } from "./problemas.tsx";
import { PantallaPrograma } from "./programa.tsx";
import { irA, useNavegacion, type Ruta, type Seccion } from "./rutas.ts";
import { Tutor, type Mensaje } from "./tutor.tsx";

interface Lugar { seccion: Seccion; texto: string; icono: NombreDeIcono; atajo: string }
const INICIO: Lugar = { seccion: "inicio", texto: "Inicio", icono: "house", atajo: "G I" };
const DEL_PROGRAMA: readonly Lugar[] = [
  { seccion: "estudio", texto: "Estudio", icono: "book-open", atajo: "G E" },
  { seccion: "programa", texto: "Programa", icono: "list-tree", atajo: "G P" },
  { seccion: "problemas", texto: "Problemas", icono: "square-pen", atajo: "G R" },
  { seccion: "notas", texto: "Notas", icono: "notebook-pen", atajo: "G N" },
  { seccion: "biblioteca", texto: "Biblioteca", icono: "library", atajo: "G B" },
];
const LUGARES = [INICIO, ...DEL_PROGRAMA];
const ESPERA_DE_G = 1200;
const DURACION_DEL_AVISO = 7000;

type Capa = "paleta" | "atajos" | "mas" | null;

function Atril() {
  const [{ progreso, antes, aviso }, hacer] = useReducer(reducir, undefined, estadoGuardado);
  const { ruta, clave, sentido, hayAtras, hayAdelante, ir } = useNavegacion();
  const [capa, setCapa] = useState<Capa>(null);
  const [conTutor, setConTutor] = useState(false);
  const [conectado, setConectado] = useState(true);
  const [charlas, setCharlas] = useState<Readonly<Record<string, readonly Mensaje[]>>>({});
  const [claro, setClaro] = useState(() => leerGuardado("atril-prototipo-claro") === "si");
  const [desplegadas, setDesplegadas] = useState<ReadonlySet<string>>(() => new Set([programa.etapas[0]?.id ?? "", pasoActual(progreso)?.fase ?? ""]));
  const campoDeNota = useRef<HTMLTextAreaElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const alturas = useRef(new Map<string, number>());
  const conG = useRef(0);
  const quienAbrio = useRef<HTMLElement | null>(null);

  const actual = pasoActual(progreso);
  const mirado = ruta.seccion === "estudio" ? pasoMirado(ruta.id, actual) : actual;

  useEffect(() => guardarProgreso(progreso), [progreso]);
  useLayoutEffect(() => {
    document.documentElement.dataset["tema"] = claro ? "claro" : "oscuro";
    guardar("atril-prototipo-claro", claro ? "si" : "no");
  }, [claro]);
  useEffect(() => {
    if (aviso === null) return;
    const reloj = setTimeout(() => hacer({ tipo: "cerrar-aviso" }), DURACION_DEL_AVISO);
    return () => clearTimeout(reloj);
  }, [aviso]);

  // Al volver, la página está donde se la dejó; al entrar en otra, empieza arriba y el foco va a su título.
  const claveAnterior = useRef(clave);
  useLayoutEffect(() => {
    document.title = `${migas(ruta).at(-1)?.texto ?? "Inicio"} · Atril`;
    if (claveAnterior.current === clave) return;
    claveAnterior.current = clave;
    if (hoja.current === null) return;
    if (sentido === "atras") hoja.current.scrollTop = alturas.current.get(clave) ?? 0;
    else if (ruta.id === null || ruta.seccion === "estudio" || ruta.seccion === "problemas") hoja.current.scrollTop = 0;
    hoja.current.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  });

  // Al marcar, lo nuevo aparece donde estaba lo anterior: arriba, y con el foco si el botón que lo tenía ya no está.
  useLayoutEffect(() => {
    if (ruta.seccion !== "estudio" || hoja.current === null) return;
    hoja.current.scrollTop = 0;
    if (document.activeElement === document.body) hoja.current.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [mirado?.id]);

  const alternarTutor = (): void => {
    if (!conTutor) quienAbrio.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    else quienAbrio.current?.focus({ preventScroll: true });
    setConTutor(!conTutor);
  };
  const reemplazar = (nuevo: typeof progreso, texto: string): void => { hacer({ tipo: "reemplazar", progreso: nuevo, aviso: texto }); setCharlas({}); ir(irA("inicio")); };

  const pendiente = mirado !== null && progreso.lecturas[mirado.id] === undefined ? mirado : null;
  const delPaso: Orden[] = pendiente === null ? [] : pendiente.tipo === "lectura" ? [
    { id: "leida", grupo: "Acciones", texto: "Marcar como leída", detalle: nombreDeLectura(lecturaDe(pendiente.id)), icono: "check", atajo: "L", hacer: () => hacer({ tipo: "marcar", ids: [pendiente.id], como: "leida", aviso: `Leíste ${nombreDeLectura(lecturaDe(pendiente.id))}` }) },
    { id: "saltear", grupo: "Acciones", texto: "Saltear, ya lo sé", detalle: nombreDeLectura(lecturaDe(pendiente.id)), icono: "skip-forward", atajo: "S", hacer: () => hacer({ tipo: "marcar", ids: [pendiente.id], como: "salteada", aviso: `Salteaste ${nombreDeLectura(lecturaDe(pendiente.id))}` }) },
  ] : [
    { id: "posponer", grupo: "Acciones", texto: "Dejar el problema para después", detalle: problemaDe(pendiente.id).titulo, icono: "clock", atajo: "S", hacer: () => hacer({ tipo: "hoja", id: pendiente.id, cambio: { pospuesto: true }, aviso: "El problema te espera en Problemas" }) },
  ];
  const acciones: Orden[] = [
    ...delPaso,
    { id: "anotar", grupo: "Acciones", texto: "Escribir una nota o una duda", icono: "notebook-pen", atajo: "N", hacer: () => { if (campoDeNota.current === null) ir(irA("notas")); setTimeout(() => campoDeNota.current?.focus(), 60); } },
    { id: "tutor", grupo: "Acciones", texto: conTutor ? "Cerrar el tutor" : "Preguntarle al tutor", icono: "message-square-text", atajo: "T", hacer: alternarTutor },
    ...(antes.length === 0 ? [] : [{ id: "deshacer", grupo: "Acciones", texto: "Deshacer", detalle: antes.at(-1)?.aviso ?? "", icono: "undo-2", atajo: "Ctrl Z", hacer: () => hacer({ tipo: "deshacer" }) } as const]),
    { id: "tema", grupo: "Acciones", texto: claro ? "Pasar a oscuro" : "Pasar a claro", icono: claro ? "moon" : "sun", hacer: () => setClaro(!claro) },
    { id: "atajos", grupo: "Acciones", texto: "Ver los atajos del teclado", icono: "keyboard", atajo: "?", hacer: () => setCapa("atajos") },
    ...LUGARES.map(({ seccion, texto, icono, atajo }): Orden => ({ id: `ir-${seccion}`, grupo: "Ir a", texto, icono, atajo, hacer: () => ir(irA(seccion)) })),
    { id: "ejemplo", grupo: "Prototipo", texto: "Volver al progreso de ejemplo", icono: "rotate-ccw", hacer: () => reemplazar(progresoDeEjemplo, "Volviste al ejemplo") },
    { id: "cero", grupo: "Prototipo", texto: "Ver todo vacío, como el primer día", icono: "rotate-ccw", hacer: () => reemplazar(PROGRESO_VACIO, "Empezaste de cero") },
    { id: "sin-tutor", grupo: "Prototipo", texto: conectado ? "Ver el tutor cuando no está disponible" : "Volver a conectar el tutor", icono: "unplug", hacer: () => { setConectado(!conectado); setConTutor(true); } },
  ];

  useEffect(() => {
    const alTeclear = (evento: KeyboardEvent): void => {
      const { key: tecla, target: destino } = evento;
      if ((evento.ctrlKey || evento.metaKey) && tecla.toLowerCase() === "k") { evento.preventDefault(); setCapa(capa === "paleta" ? null : "paleta"); return; }
      const escribiendo = destino instanceof HTMLElement && destino.matches("textarea, input:not([type=checkbox])");
      if (tecla === "Escape" && capa === null && conTutor) { alternarTutor(); return; }
      if (escribiendo || capa !== null) return;
      if ((evento.ctrlKey || evento.metaKey) && tecla.toLowerCase() === "z") { evento.preventDefault(); hacer({ tipo: "deshacer" }); return; }
      if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
      const letra = tecla.toUpperCase();
      if (letra === "G") { conG.current = Date.now(); return; }
      const atajo = Date.now() - conG.current < ESPERA_DE_G ? `G ${letra}` : letra;
      conG.current = 0;
      // Marcar y saltear sólo valen donde se ve qué se marca.
      const orden = acciones.find((accion) => accion.atajo === atajo && (ruta.seccion === "estudio" || (atajo !== "L" && atajo !== "S")));
      if (orden !== undefined) { evento.preventDefault(); orden.hacer(); }
    };
    addEventListener("keydown", alTeclear);
    return () => removeEventListener("keydown", alTeclear);
  });

  const dudas = progreso.notas.filter(({ tipo, resuelta }) => tipo === "duda" && !resuelta).length;
  const enlace = ({ seccion, texto, icono, atajo }: Lugar): ReactNode => (
    <a key={seccion} href={irA(seccion)} className="lugar" aria-current={ruta.seccion === seccion ? "page" : undefined} onClick={() => setCapa(null)}>
      <Icono nombre={icono} /><span>{texto}</span>
      {seccion === "notas" && dudas > 0 ? <span className="cuenta" aria-label={`${dudas} dudas abiertas`}>{dudas}</span> : null}
      <Tecla>{atajo}</Tecla>
    </a>
  );
  // En una ventana angosta el tutor tapa la pantalla: lo de atrás no recibe el foco.
  const tapado = conTutor && matchMedia("(max-width: 1279px)").matches;
  const camino = migas(ruta);
  const arriba = ruta.id !== null && camino.length > 1 ? camino.at(-2)?.destino : undefined;

  return (
    <ContextoDelTaller value={{ progreso, hacer, ir, actual }}>
      <div className="atril" data-tutor={conTutor}>
        <nav className="barra" aria-label="Principal" inert={tapado}>
          <a className="marca-de-atril" href={irA("inicio")} aria-label="Atril, inicio"><Emblema />Atril</a>
          <button type="button" className="buscar" onClick={() => setCapa("paleta")}><Icono nombre="search" /><span>Buscar</span><Tecla>Ctrl K</Tecla></button>
          {enlace(INICIO)}
          <p className="grupo">Programas</p>
          <a className="lugar programa-en-barra" href={irA("programa")}><Icono nombre="atom" /><span>{programa.titulo}</span></a>
          <div className="adentro">{DEL_PROGRAMA.map(enlace)}</div>
          <div className="barra-pie">
            <BotonIcono icono={claro ? "moon" : "sun"} nombre={claro ? "Pasar a oscuro" : "Pasar a claro"} lado="arriba" onClick={() => setClaro(!claro)} />
            <BotonIcono icono="keyboard" nombre="Atajos del teclado" atajo="?" lado="arriba" onClick={() => setCapa("atajos")} />
          </div>
        </nav>

        <main className="panel" inert={tapado}>
          <header className="arriba">
            <div className="flechas">
              <BotonIcono icono="arrow-left" nombre="Atrás" atajo="Alt ←" disabled={!hayAtras} onClick={() => history.back()} />
              <BotonIcono icono="arrow-right" nombre="Adelante" atajo="Alt →" disabled={!hayAdelante} onClick={() => history.forward()} />
            </div>
            {arriba === undefined ? <span className="emblema-chico"><Emblema /></span> : <a className="boton-icono subir" href={arriba} aria-label="Volver"><Icono nombre="arrow-left" /></a>}
            <ol className="migas" aria-label="Dónde estás">
              {camino.map(({ texto, destino }, i) => <li key={texto}>{i === camino.length - 1 ? <span aria-current="page">{texto}</span> : <a href={destino}>{texto}</a>}</li>)}
            </ol>
            <button type="button" className="boton-icono buscar-chico" aria-label="Buscar" onClick={() => setCapa("paleta")}><Icono nombre="search" /></button>
            <button type="button" className="boton callado abrir-tutor" aria-expanded={conTutor} onClick={alternarTutor}><Icono nombre="message-square-text" /><span>Tutor</span><Tecla>T</Tecla></button>
          </header>
          <div className="desliza" ref={hoja} onScroll={(evento) => alturas.current.set(clave, evento.currentTarget.scrollTop)}>
            <div className="pantalla" key={ruta.seccion === "estudio" ? "estudio" : `${ruta.seccion}${ruta.seccion === "problemas" ? ruta.id ?? "" : ""}`}>
              <Pantalla ruta={ruta} campoDeNota={campoDeNota} desplegadas={desplegadas} alDesplegar={setDesplegadas} />
            </div>
          </div>
          <div className="aviso-lugar" role="status">
            {aviso === null ? null : (
              <div className="aviso" key={aviso.clave}>
                <Icono nombre="check" /><span>{aviso.texto}</span>
                <button type="button" className="boton callado" onClick={() => hacer({ tipo: "deshacer" })}>Deshacer<Tecla>Ctrl Z</Tecla></button>
                <BotonIcono icono="x" nombre="Cerrar el aviso" lado="arriba" onClick={() => hacer({ tipo: "cerrar-aviso" })} />
              </div>
            )}
          </div>
        </main>

        {conTutor ? <button type="button" className="velo" aria-label="Cerrar el tutor" tabIndex={-1} onClick={alternarTutor} /> : null}
        <Tutor abierto={conTutor} ruta={ruta} conectado={conectado} charlas={charlas} alCerrar={alternarTutor} alReconectar={() => setConectado(true)}
          alHablar={(de, mensajes) => setCharlas((todas) => ({ ...todas, [de]: mensajes }))} />

        <nav className="pestanas" aria-label="Principal, abajo" inert={tapado}>
          {[INICIO, ...DEL_PROGRAMA.slice(0, 3)].map(enlace)}
          <button type="button" className="lugar" aria-current={ruta.seccion === "notas" || ruta.seccion === "biblioteca" ? "page" : undefined} onClick={() => setCapa("mas")}><Icono nombre="ellipsis" /><span>Más</span></button>
        </nav>
      </div>

      <Paleta abierta={capa === "paleta"} alCerrar={() => setCapa(null)} acciones={acciones} ir={ir} actual={actual} />
      <Dialogo abierto={capa === "atajos"} alCerrar={() => setCapa(null)} nombre="Atajos del teclado" clase="atajos">
        <header><h2>Atajos del teclado</h2><BotonIcono icono="x" nombre="Cerrar" lado="izquierda" onClick={() => setCapa(null)} /></header>
        <div className="atajos-cuerpo">
          <TablaDeAtajos titulo="Moverte" filas={[["Buscar o hacer algo", "Ctrl K"], ...LUGARES.map(({ texto, atajo }) => [texto, atajo] as const), ["Atrás y adelante", "Alt ← →"]]} />
          <TablaDeAtajos titulo="En Estudio" filas={[["Marcar como leída", "L"], ["Saltear o dejar para después", "S"]]} />
          <TablaDeAtajos titulo="En cualquier lado" filas={[["Nota o duda", "N"], ["Tutor", "T"], ["Deshacer", "Ctrl Z"], ["Estos atajos", "?"]]} />
        </div>
      </Dialogo>
      <Dialogo abierto={capa === "mas"} alCerrar={() => setCapa(null)} nombre="Más" clase="cajon">
        {DEL_PROGRAMA.slice(3).map(enlace)}
        <button type="button" className="lugar" onClick={() => setClaro(!claro)}><Icono nombre={claro ? "moon" : "sun"} /><span>{claro ? "Pasar a oscuro" : "Pasar a claro"}</span></button>
        <button type="button" className="lugar" onClick={() => setCapa("paleta")}><Icono nombre="search" /><span>Buscar</span></button>
      </Dialogo>
    </ContextoDelTaller>
  );
}

interface PropsDePantalla { ruta: Ruta; campoDeNota: RefObject<HTMLTextAreaElement | null>; desplegadas: ReadonlySet<string>; alDesplegar: (abiertas: ReadonlySet<string>) => void }
function Pantalla({ ruta: { seccion, id }, campoDeNota, desplegadas, alDesplegar }: PropsDePantalla) {
  switch (seccion) {
    case "inicio": return <Inicio />;
    case "estudio": return <Estudio id={id} campoDeNota={campoDeNota} />;
    case "programa": return <PantallaPrograma elegida={id} abiertas={desplegadas} alAbrir={alDesplegar} />;
    case "problemas": return id === null ? <Problemas /> : <PantallaProblema id={id} />;
    case "notas": return <Notas campoDeNota={campoDeNota} />;
    case "biblioteca": return <Biblioteca elegido={id} />;
  }
}

/** Dónde se está, de lo grande a lo chico. */
function migas({ seccion, id }: Ruta): { texto: string; destino: string }[] {
  if (seccion === "inicio") return [{ texto: "Inicio", destino: irA("inicio") }];
  const lugar = { texto: DEL_PROGRAMA.find((uno) => uno.seccion === seccion)?.texto ?? "", destino: irA(seccion) };
  const detalle = id === null ? null : seccion === "problemas" ? problemaDe(id).titulo : seccion === "estudio" ? nombreDeLectura(lecturaDe(id))
    : seccion === "programa" && programa.fases.some((fase) => fase.id === id) ? `Fase ${faseDe(id).numero}` : null;
  return [{ texto: programa.titulo, destino: irA("programa") }, lugar, ...(detalle === null ? [] : [{ texto: detalle, destino: irA(seccion, id ?? undefined) }])];
}

const TablaDeAtajos = ({ titulo, filas }: { titulo: string; filas: readonly (readonly [string, string])[] }) => (
  <section><h3>{titulo}</h3><dl>{filas.map(([que, atajo]) => <div key={que}><dt>{que}</dt><dd><span className="solo-lector">{atajo}</span><Tecla>{atajo}</Tecla></dd></div>)}</dl></section>
);

/** El ícono aprobado de Atril, con un solo color. */
const Emblema = () => (
  <svg className="emblema" width="18" height="18" viewBox="3 6 39 36" aria-hidden="true" fill="currentColor">
    <path d="M22.300 7.500h4.900L40.200 40.500h-7.400Z" /><path d="M22.300 7.500 24.300 12.600 13.300 40.500H9.700Z" /><path d="M4 28.200h31.500v3.400H4Z" /><path d="M4 22.600h3.400v9H4Z" />
  </svg>
);

const raiz = document.getElementById("atril");
if (raiz !== null) createRoot(raiz).render(<Atril />);
