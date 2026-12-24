import { useEffect, useRef, useState } from "react";
import { faseDe, nombreDeLectura, programa, type Paso } from "./datos.ts";
import { Dialogo, enlaceDe, Icono, Tecla, type NombreDeIcono } from "./piezas.tsx";
import { irA } from "./rutas.ts";

export interface Orden { id: string; grupo: string; texto: string; detalle?: string; icono: NombreDeIcono; atajo?: string; hacer: () => void }

const llano = (texto: string): string => texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const CONTENIDO: readonly (Omit<Orden, "hacer"> & { destino: string; lectura?: Paso })[] = [
  ...programa.lecturas.map((lectura) => ({ id: lectura.id, grupo: "Lecturas", texto: nombreDeLectura(lectura), detalle: lectura.titulo, icono: "book-open", destino: "", lectura: { tipo: "lectura", id: lectura.id, fase: lectura.fase } }) as const),
  ...programa.problemas.map(({ id, titulo, fase }) => ({ id, grupo: "Problemas", texto: titulo, detalle: `Fase ${faseDe(fase).numero}`, icono: "square-pen", destino: irA("problemas", id) }) as const),
  ...programa.fases.map(({ id, titulo, numero }) => ({ id: `fase-${id}`, grupo: "Programa", texto: titulo, detalle: `Fase ${numero}`, icono: "list-tree", destino: irA("programa", id) }) as const),
  ...programa.etapas.map(({ id, titulo, numero }) => ({ id: `etapa-${id}`, grupo: "Programa", texto: titulo, detalle: `Etapa ${numero}`, icono: "list-tree", destino: irA("programa", id) }) as const),
  ...programa.libros.map(({ id, titulo, autores }) => ({ id: `libro-${id}`, grupo: "Libros", texto: titulo, detalle: autores, icono: "library", destino: irA("biblioteca", id) }) as const),
];
const POR_GRUPO = 6;

/** Todas las palabras tienen que estar; primero lo que empieza igual, después lo que trae la palabra entera. */
function buscar(ordenes: readonly Orden[], busqueda: string): Orden[] {
  const palabras = llano(busqueda).split(/\s+/).filter((palabra) => palabra !== "");
  if (palabras.length === 0) return ordenes.filter(({ grupo }) => grupo === "Acciones" || grupo === "Ir a" || grupo === "Prototipo");
  const puntuadas = ordenes.flatMap((orden) => {
    // El detalle de una acción no cuenta: buscar un capítulo lleva al capítulo, no lo marca.
    const texto = llano(orden.grupo === "Acciones" ? orden.texto : `${orden.texto} ${orden.detalle ?? ""}`);
    if (!palabras.every((palabra) => texto.includes(palabra))) return [];
    const enteras = texto.split(/[^\p{L}\p{N}.]+/u);
    return [{ orden, puntos: (texto.startsWith(palabras.join(" ")) ? 2 : 0) + palabras.filter((palabra) => enteras.includes(palabra)).length }];
  }).sort((una, otra) => otra.puntos - una.puntos);
  const grupos = [...new Set(puntuadas.map(({ orden }) => orden.grupo))];
  return grupos.flatMap((grupo) => puntuadas.filter(({ orden }) => orden.grupo === grupo).slice(0, POR_GRUPO).map(({ orden }) => orden));
}

export function Paleta({ abierta, alCerrar, acciones, ir, actual }: { abierta: boolean; alCerrar: () => void; acciones: readonly Orden[]; ir: (destino: string) => void; actual: Paso | null }) {
  return (
    <Dialogo abierto={abierta} alCerrar={alCerrar} nombre="Buscar o hacer algo" clase="paleta">
      <Buscador alCerrar={alCerrar} ordenes={[...acciones, ...CONTENIDO.map((dato): Orden => ({ ...dato, hacer: () => ir(dato.lectura === undefined ? dato.destino : enlaceDe(dato.lectura, actual)) }))]} />
    </Dialogo>
  );
}

function Buscador({ ordenes, alCerrar }: { ordenes: readonly Orden[]; alCerrar: () => void }) {
  const [busqueda, setBusqueda] = useState("");
  const [indice, setIndice] = useState(0);
  const lista = useRef<HTMLDivElement>(null);
  const halladas = buscar(ordenes, busqueda);
  const elegida = halladas[indice];
  useEffect(() => { lista.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }, [indice, busqueda]);
  const usar = (orden: Orden | undefined): void => {
    if (orden === undefined) return;
    alCerrar();
    // Después de cerrar: el diálogo devuelve el foco, y recién ahí lo puede tomar lo que se abre.
    setTimeout(orden.hacer);
  };
  return (
    <>
      <div className="paleta-campo">
        <Icono nombre="search" />
        <input type="text" autoFocus role="combobox" aria-expanded="true" aria-controls="paleta-lista" aria-activedescendant={elegida === undefined ? undefined : `o-${elegida.id}`} aria-label="Buscar o hacer algo"
          placeholder="Buscá una lectura, un problema, un libro o una acción" value={busqueda} onChange={(evento) => { setBusqueda(evento.target.value); setIndice(0); }}
          onKeyDown={(evento) => {
            const pasoDeFlecha = evento.key === "ArrowDown" ? 1 : evento.key === "ArrowUp" ? -1 : 0;
            if (pasoDeFlecha !== 0 && halladas.length > 0) { evento.preventDefault(); setIndice((indice + pasoDeFlecha + halladas.length) % halladas.length); }
            if (evento.key === "Enter") { evento.preventDefault(); usar(elegida); }
          }} />
        <button type="button" className="boton callado" onClick={alCerrar}><span className="solo-ancho"><Tecla>Esc</Tecla></span><span className="solo-telefono">Cerrar</span></button>
      </div>
      <div className="paleta-lista" id="paleta-lista" role="listbox" aria-label="Resultados" ref={lista}>
        {halladas.length === 0 ? <p className="vacio">No encontré «{busqueda}». Probá con el autor, el número de capítulo o una palabra del título.</p> : null}
        {halladas.map((orden, i) => (
          <div key={orden.id} role="presentation">
            {halladas[i - 1]?.grupo === orden.grupo ? null : <p className="grupo" role="presentation">{orden.grupo}</p>}
            <div className="orden-de-paleta" role="option" id={`o-${orden.id}`} aria-selected={i === indice} onPointerMove={() => setIndice(i)} onClick={() => usar(orden)}>
              <Icono nombre={orden.icono} /><span>{orden.texto}</span>{orden.detalle === undefined ? null : <span className="menor">{orden.detalle}</span>}
              {orden.atajo === undefined ? null : <Tecla>{orden.atajo}</Tecla>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
