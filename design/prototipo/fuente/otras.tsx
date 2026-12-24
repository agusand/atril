import { useEffect, useRef, useState, type RefObject } from "react";
import { contar, faseDe, lecturaDe, mayuscula, nombreDeLectura, programa } from "./datos.ts";
import { situacionDe } from "./estado.ts";
import { Escribir } from "./estudio.tsx";
import type { Libro } from "./modelo.ts";
import { enlaceDe, FilaDeNota, Icono, Marca, Opciones, Plegable, Rico, Tramo, useTaller } from "./piezas.tsx";
import { irA } from "./rutas.ts";

type FiltroDeNotas = "todas" | "dudas" | "notas";
export function Notas({ campoDeNota }: { campoDeNota: RefObject<HTMLTextAreaElement | null> }) {
  const { progreso, actual } = useTaller();
  const [filtro, setFiltro] = useState<FiltroDeNotas>("todas");
  const visibles = progreso.notas.filter(({ tipo, resuelta }) => filtro === "todas" || (filtro === "notas" ? tipo === "nota" : tipo === "duda" && !resuelta));
  const lugar = actual?.tipo === "lectura" ? nombreDeLectura(lecturaDe(actual.id)) : null;
  return (
    <div className="hoja">
      <div className="cabecera"><div><h1 className="titulo" tabIndex={-1}>Notas</h1><p className="suave">Tus notas y tus dudas, cada una con la lectura de donde salió.</p></div></div>
      {lugar === null || actual === null ? null : <><p className="menor antes-de-escribir">Se guarda junto a {lugar}, que es lo que estás leyendo</p><Escribir paso={actual} campo={campoDeNota} lugar={lugar} /></>}
      <div className="filtros"><Opciones nombre="Qué ver" valor={filtro} alElegir={setFiltro} opciones={[{ valor: "todas", texto: "Todas" }, { valor: "dudas", texto: "Dudas abiertas" }, { valor: "notas", texto: "Notas" }]} /></div>
      {visibles.length === 0 ? <p className="vacio">{filtro === "dudas" ? "No te queda ninguna duda abierta." : "Todavía no anotaste nada."}</p>
        : <ul className="notas">{visibles.map((nota) => <FilaDeNota key={nota.id} nota={nota} />)}</ul>}
    </div>
  );
}

type FiltroDeLibros = "todos" | "tengo" | "faltan";
export function Biblioteca({ elegido }: { elegido: string | null }) {
  const { progreso } = useTaller();
  const [filtro, setFiltro] = useState<FiltroDeLibros>("todos");
  const primeros = new Set(programa.lecturas.map(({ lugar }) => lugar.libro));
  const visibles = programa.libros.filter(({ id }) => filtro === "todos" || (filtro === "tengo") === progreso.libros.includes(id));
  const estantes = [
    { titulo: "Los de la etapa 1", libros: visibles.filter(({ id }) => primeros.has(id)) },
    { titulo: "Más adelante", libros: visibles.filter(({ id }) => !primeros.has(id)) },
  ];
  return (
    <div className="hoja ancha">
      <div className="cabecera">
        <div><h1 className="titulo" tabIndex={-1}>Biblioteca</h1><p className="suave">Los libros del programa y qué se lee de cada uno.</p></div>
        <Opciones nombre="Qué libros ver" valor={filtro} alElegir={setFiltro} opciones={[{ valor: "todos", texto: "Todos" }, { valor: "tengo", texto: "Los que tengo" }, { valor: "faltan", texto: "Me faltan" }]} />
      </div>
      {visibles.length === 0 ? <p className="vacio">No hay ninguno. Los marcás con «Lo tengo».</p> : null}
      {estantes.filter(({ libros }) => libros.length > 0).map(({ titulo, libros }) => (
        <section key={titulo} className="parte" aria-label={titulo}>
          <h2>{titulo}</h2>
          <ul className="etapas">{libros.map((libro) => <FilaDeLibro key={libro.id} libro={libro} elegido={libro.id === elegido} />)}</ul>
        </section>
      ))}
    </div>
  );
}

function FilaDeLibro({ libro, elegido }: { libro: Libro; elegido: boolean }) {
  const { progreso, hacer, actual } = useTaller();
  const [abierto, setAbierto] = useState(elegido);
  const fila = useRef<HTMLLIElement>(null);
  useEffect(() => { if (elegido) { setAbierto(true); fila.current?.scrollIntoView({ block: "center" }); } }, [elegido]);
  const lecturas = programa.lecturas.filter(({ lugar }) => lugar.libro === libro.id);
  const tramos = programa.etapas.flatMap((etapa) => etapa.tramos.filter((tramo) => tramo.libro === libro.id).map((tramo) => ({ etapa, tramo })));
  const leidas = lecturas.filter(({ id }) => progreso.lecturas[id]?.como === "leida").length;
  const numeros = [...new Set(tramos.map(({ etapa }) => etapa.numero))];
  return (
    <li ref={fila}>
      <div className="fila-con-casilla">
        <button type="button" className="fila libro" aria-expanded={abierto} aria-controls={`l-${libro.id}`} onClick={() => setAbierto(!abierto)}>
          <Icono nombre="chevron-right" />
          <span className="fila-titulo">{libro.corto}</span>
          <span className="fila-resumen">{libro.titulo}</span>
          <span className="fila-dato">{lecturas.length > 0 ? `${leidas} de ${contar(lecturas.length, "lectura", "lecturas")}` : `${numeros.length === 1 ? "Etapa" : "Etapas"} ${numeros.join(", ")}`}</span>
        </button>
        <label className="casilla con-texto"><input type="checkbox" checked={progreso.libros.includes(libro.id)} aria-label={`Tengo ${libro.titulo}, de ${libro.autores}`} onChange={() => hacer({ tipo: "libro", id: libro.id })} /><span>Lo tengo</span></label>
      </div>
      <Plegable abierto={abierto} id={`l-${libro.id}`}>
        <div className="planeada">
          <p className="suave">{libro.titulo}. {libro.autores}. {mayuscula(libro.edicion)}.</p>
          {lecturas.length === 0 ? null : (
            <ol className="lecturas">{lecturas.map((lectura) => {
              const paso = { tipo: "lectura", id: lectura.id, fase: lectura.fase } as const;
              return (
                <li key={lectura.id}><a className="fila lectura" href={enlaceDe(paso, actual)}>
                  <Marca situacion={situacionDe(progreso, paso)} /><span className="fila-libro">{mayuscula(lectura.lugar.donde)}</span>
                  <span className="fila-resumen">{lectura.titulo}</span><span className="fila-dato">Fase {faseDe(lectura.fase).numero}</span>
                </a></li>
              );
            })}</ol>
          )}
          {tramos.length === 0 ? null : (
            <ol className="tramos">{tramos.map(({ etapa, tramo }) => (
              <li key={`${etapa.id}${tramo.donde}${tramo.nota ?? ""}`}>
                <a href={irA("programa", etapa.id)}>Etapa {etapa.numero}</a>
                <Tramo donde={tramo.donde} nota={tramo.nota} />
              </li>
            ))}</ol>
          )}
          {libro.nota === null ? null : <Rico en="div" clase="prosa chica" html={libro.nota} />}
        </div>
      </Plegable>
    </li>
  );
}
