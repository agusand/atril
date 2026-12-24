import { useEffect, useRef, useState } from "react";
import { contar, faseDe, lecturaDe, libroDe, nombreDeLectura, problemaDe, programa } from "./datos.ts";
import { faseCerrada, hojaDe, situacionDe, textoDeResultado, type Progreso } from "./estado.ts";
import type { Etapa, Fase, Parte } from "./modelo.ts";
import { Boton, enlaceDe, Icono, Marca, Plegable, Rico, Tramo, useTaller } from "./piezas.tsx";
import { irA } from "./rutas.ts";

/** La dirección que abre el programa listo para marcar lo leído antes. */
export const MARCAR = "marcar";
const PARTES: readonly { parte: Parte; titulo: string; texto: string }[] = [
  { parte: "tronco", titulo: "Tronco", texto: "Veinte etapas, en orden" },
  { parte: "destinos", titulo: "Destinos", texto: "A dónde lleva el tronco. Elegís vos" },
  { parte: "ramas", titulo: "Ramas", texto: "Desvíos optativos" },
];
const alternar = (conjunto: ReadonlySet<string>, id: string): ReadonlySet<string> => {
  const nuevo = new Set(conjunto);
  if (!nuevo.delete(id)) nuevo.add(id);
  return nuevo;
};
const sinLeer = (progreso: Progreso, ids: readonly string[]): string[] => ids.filter((id) => progreso.lecturas[id] === undefined);

/** `elegida` es una fase o una etapa que llega desde otra pantalla o del buscador: se abre y queda a la vista. */
export function PantallaPrograma({ elegida, abiertas, alAbrir }: { elegida: string | null; abiertas: ReadonlySet<string>; alAbrir: (abiertas: ReadonlySet<string>) => void }) {
  const { progreso, hacer } = useTaller();
  const [marcando, setMarcando] = useState(elegida === MARCAR);
  const [elegidas, setElegidas] = useState<ReadonlySet<string>>(new Set());
  const hoja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (elegida === null || elegida === MARCAR) return;
    alAbrir(new Set([...abiertas, elegida]));
    hoja.current?.querySelector(`[data-fila="${elegida}"]`)?.scrollIntoView({ block: "center" });
  }, [elegida]);
  useEffect(() => {
    if (!marcando) return;
    const alSalir = (evento: KeyboardEvent): void => { if (evento.key === "Escape") terminar(); };
    addEventListener("keydown", alSalir);
    return () => removeEventListener("keydown", alSalir);
  }, [marcando]);

  const terminar = (): void => { setMarcando(false); setElegidas(new Set()); };
  const elegirHasta = (id: string): void => {
    const hasta = programa.lecturas.findIndex((lectura) => lectura.id === id);
    setElegidas(new Set(sinLeer(progreso, programa.lecturas.slice(0, hasta + 1).map((lectura) => lectura.id))));
  };
  const elegirFase = (fase: Fase): void => {
    const propias = sinLeer(progreso, fase.lecturas);
    const estaban = propias.every((id) => elegidas.has(id));
    setElegidas(new Set(estaban ? [...elegidas].filter((id) => !propias.includes(id)) : [...elegidas, ...propias]));
  };
  const marcar = (): void => {
    hacer({ tipo: "marcar", ids: [...elegidas], como: "leida", antesDeAtril: true, aviso: `Marcaste ${contar(elegidas.size, "lectura", "lecturas")}` });
    terminar();
  };
  const abrir = (id: string): void => alAbrir(alternar(abiertas, id));

  return (
    <div className="hoja ancha" ref={hoja}>
      <div className="cabecera">
        <div>
          <h1 className="titulo" tabIndex={-1}>Programa</h1>
          <p className="suave">{marcando ? "Elegí lo que leíste antes de usar Atril. «Hasta acá» elige también todo lo anterior." : "Toda la carrera. La etapa 1 está escrita lectura por lectura; las demás ya tienen sus libros."}</p>
        </div>
        <Boton icono="list-checks" aria-pressed={marcando} onClick={() => { if (marcando) terminar(); else { hacer({ tipo: "cerrar-aviso" }); setMarcando(true); } }}>Marcar lo que ya leí</Boton>
      </div>
      {PARTES.map(({ parte, titulo, texto }) => (
        <section key={parte} className="parte" aria-labelledby={`parte-${parte}`}>
          <h2 id={`parte-${parte}`}>{titulo} <span className="menor">{texto}</span></h2>
          <ul className="etapas">
            {programa.etapas.filter((etapa) => etapa.parte === parte).map((etapa) => (
              <li key={etapa.id} data-fila={etapa.id}>
                <button type="button" className="fila etapa" aria-expanded={abiertas.has(etapa.id)} aria-controls={`e-${etapa.id}`} onClick={() => abrir(etapa.id)}>
                  <Icono nombre="chevron-right" />
                  <span className="fila-titulo"><span className="orden">{etapa.numero}</span>{etapa.titulo}</span>
                  <span className="fila-resumen">{etapa.resumen}</span>
                  <span className="fila-dato">{etapa.fases.length === 0 ? "Planeada" : `${etapa.fases.filter((id) => faseCerrada(progreso, id)).length} de ${etapa.fases.length} fases cerradas`}</span>
                </button>
                <Plegable abierto={abiertas.has(etapa.id)} id={`e-${etapa.id}`}>
                  {etapa.fases.length === 0 ? <EtapaPlaneada etapa={etapa} /> : etapa.fases.map(faseDe).map((fase) => (
                    <FilaDeFase key={fase.id} fase={fase} abierta={abiertas.has(fase.id)} alAbrir={() => abrir(fase.id)} marcando={marcando} elegidas={elegidas}
                      alElegirFase={() => elegirFase(fase)} alElegir={(id) => setElegidas(alternar(elegidas, id))} alElegirHasta={elegirHasta} />
                  ))}
                </Plegable>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {marcando ? (
        <div className="barra-de-marcar" role="region" aria-label="Marcar lo leído">
          <p aria-live="polite">{elegidas.size === 0 ? "Elegí lecturas o fases" : contar(elegidas.size, "lectura elegida", "lecturas elegidas")}</p>
          <Boton clase="callado" atajo="Esc" onClick={terminar}>Cancelar</Boton>
          <Boton clase="principal" disabled={elegidas.size === 0} onClick={marcar}>Marcar como leídas</Boton>
        </div>
      ) : null}
    </div>
  );
}

interface PropsDeFase {
  fase: Fase; abierta: boolean; alAbrir: () => void; marcando: boolean; elegidas: ReadonlySet<string>;
  alElegirFase: () => void; alElegir: (id: string) => void; alElegirHasta: (id: string) => void;
}
function FilaDeFase({ fase, abierta, alAbrir, marcando, elegidas, alElegirFase, alElegir, alElegirHasta }: PropsDeFase) {
  const { progreso, actual } = useTaller();
  const { resultado, pospuesto } = hojaDe(progreso, fase.problema);
  const pendientes = sinLeer(progreso, fase.lecturas);
  const cuantas = pendientes.filter((id) => elegidas.has(id)).length;
  const estaAca = actual?.fase === fase.id;
  return (
    <div className="fase" data-fila={fase.id}>
      <div className="fila-con-casilla">
        {marcando ? <Casilla nombre={`Fase ${fase.numero}, ${fase.titulo}`} marcada={cuantas === pendientes.length} parcial={cuantas > 0 && cuantas < pendientes.length} deshabilitada={pendientes.length === 0} alCambiar={alElegirFase} /> : null}
        <button type="button" className="fila" aria-expanded={abierta} aria-controls={`f-${fase.id}`} onClick={alAbrir}>
          <Icono nombre="chevron-right" />
          <span className="fila-titulo"><span className="orden">Fase {fase.numero}</span>{fase.titulo}</span>
          <span className="fila-dato">
            {estaAca ? <span className="aca">Estás acá</span> : null}
            {pendientes.length === 0 ? resultado === null ? "Falta el problema" : "Cerrada" : `${fase.lecturas.length - pendientes.length} de ${contar(fase.lecturas.length, "lectura", "lecturas")}`}
          </span>
        </button>
        {marcando && pendientes.length > 0 ? <Boton clase="callado" aria-label={`Hasta la fase ${fase.numero}`} onClick={() => alElegirHasta(fase.lecturas.at(-1) ?? "")}>Hasta acá</Boton> : null}
      </div>
      <Plegable abierto={abierta} id={`f-${fase.id}`}>
        <p className="logro">{fase.logro}</p>
        <ol className="lecturas">
          {fase.lecturas.map(lecturaDe).map((lectura) => {
            const paso = { tipo: "lectura", id: lectura.id, fase: fase.id } as const;
            const estaLeida = progreso.lecturas[lectura.id] !== undefined;
            const contenido = <>
              <Marca situacion={situacionDe(progreso, paso)} />
              <span className="fila-libro"><b>{libroDe(lectura.lugar.libro).corto}</b> {lectura.lugar.donde}</span>
              <span className="fila-resumen">{lectura.titulo}{lectura.optativa ? " (optativa)" : ""}</span>
            </>;
            return (
              <li key={lectura.id} className="fila-con-casilla">
                {marcando ? <>
                  <Casilla nombre={nombreDeLectura(lectura)} marcada={estaLeida || elegidas.has(lectura.id)} deshabilitada={estaLeida} alCambiar={() => alElegir(lectura.id)} />
                  <button type="button" className="fila lectura" tabIndex={-1} disabled={estaLeida} onClick={() => alElegir(lectura.id)}>{contenido}</button>
                  {estaLeida ? null : <Boton clase="callado" aria-label={`Hasta ${nombreDeLectura(lectura)}`} onClick={() => alElegirHasta(lectura.id)}>Hasta acá</Boton>}
                </> : <a className="fila lectura" href={enlaceDe(paso, actual)}>{contenido}</a>}
              </li>
            );
          })}
          <li className="fila-con-casilla">
            {marcando ? <span className="casilla" /> : null}
            <a className="fila lectura" href={irA("problemas", fase.problema)}>
              <Marca problema situacion={situacionDe(progreso, { tipo: "problema", id: fase.problema, fase: fase.id })} />
              <span className="fila-libro"><b>Problema</b> en papel</span>
              <span className="fila-resumen">{problemaDe(fase.problema).titulo}</span>
              <span className="fila-dato">{textoDeResultado(resultado) ?? (pospuesto ? "Para después" : "")}</span>
            </a>
          </li>
        </ol>
      </Plegable>
    </div>
  );
}

function Casilla({ nombre, marcada, parcial = false, deshabilitada, alCambiar }: { nombre: string; marcada: boolean; parcial?: boolean; deshabilitada: boolean; alCambiar: () => void }) {
  return (
    <label className="casilla">
      <input type="checkbox" aria-label={nombre} checked={marcada} disabled={deshabilitada} ref={(campo) => { if (campo !== null) campo.indeterminate = parcial; }} onChange={alCambiar} />
    </label>
  );
}

const EtapaPlaneada = ({ etapa }: { etapa: Etapa }) => (
  <div className="planeada">
    <Rico en="p" html={etapa.proposito} />
    {etapa.porqueAca === null ? null : <Rico en="div" clase="suave" html={etapa.porqueAca} />}
    <h3>Qué se lee, en orden</h3>
    <ol className="tramos">{etapa.tramos.map(({ libro, donde, nota }) => (
      <li key={`${libro}${donde}${nota ?? ""}`}>
        <a href={irA("biblioteca", libro)}>{libroDe(libro).corto}</a>
        <Tramo donde={donde} nota={nota} />
      </li>
    ))}</ol>
  </div>
);
