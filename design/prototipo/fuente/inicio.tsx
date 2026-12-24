import { contar, faseDe, lecturaDe, libroDe, nombreDeLectura, pasos, problemaDe, programa } from "./datos.ts";
import { faseCerrada, hojaDe, situacionDe, textoDeResultado } from "./estado.ts";
import { enlaceDe, fecha, FilaDeNota, Icono, Marca, useTaller } from "./piezas.tsx";
import { MARCAR } from "./programa.tsx";
import { irA } from "./rutas.ts";

export function Inicio() {
  const { progreso, actual } = useTaller();
  const leidas = programa.lecturas.filter(({ id }) => progreso.lecturas[id]?.como === "leida");
  const salteadas = programa.lecturas.filter(({ id }) => progreso.lecturas[id]?.como === "salteada");
  const cerradas = programa.fases.filter(({ id }) => faseCerrada(progreso, id));
  const hechos = programa.problemas.filter(({ id }) => hojaDe(progreso, id).resultado !== null);
  const paraDespues = programa.problemas.filter(({ id }) => hojaDe(progreso, id).pospuesto && hojaDe(progreso, id).resultado === null);
  const dudas = progreso.notas.filter(({ tipo, resuelta }) => tipo === "duda" && !resuelta);
  const empezo = leidas.length + salteadas.length + hechos.length + progreso.notas.length > 0;
  const fase = actual === null ? null : faseDe(actual.fase);

  return (
    <div className="hoja inicio">
      <h1 className="titulo" tabIndex={-1}>Tus programas</h1>

      <section className="programa-tarjeta" aria-labelledby="programa-nombre">
        <div className="programa-cabeza">
          <div>
            <h2 id="programa-nombre"><a href={irA("programa")}><Icono nombre="atom" tamano={18} />{programa.titulo}</a></h2>
            <p className="suave">
              {fase === null ? "Terminaste la etapa 1. La 2 todavía no está dividida en fases." : !empezo ? `Empieza por la etapa 1, ${programa.etapas[0]?.titulo}: ${programa.fases.length} fases.` : `Vas por la fase ${fase.numero} de ${programa.fases.length} de la etapa 1: ${fase.titulo}.`}
            </p>
          </div>
          {actual === null ? null : (
            <div className="seguir">
              <p>
                <span className="menor">{empezo ? "Te toca" : "Empezás por"}</span>
                <strong>{actual.tipo === "lectura" ? nombreDeLectura(lecturaDe(actual.id)) : problemaDe(actual.id).titulo}</strong>
              </p>
              <a className="boton principal" href={irA("estudio")}>{empezo ? "Seguir" : "Empezar"}<Icono nombre="arrow-right" /></a>
            </div>
          )}
        </div>
        <Recorrido />
      </section>

      <p className="otros-programas"><Icono nombre="plus" />Por ahora hay uno solo. Cuando sumes otro programa, aparece acá.</p>

      <h2 className="seccion-titulo">Lo que llevás hecho</h2>
      {!empezo ? (
        <>
          <p className="vacio">Todavía nada. Cuando marques la primera lectura, acá vas a ver qué leíste, cómo te fue con los problemas y qué dudas te quedan. Si ya leíste una parte, marcala de una vez.</p>
          <a className="boton comun" href={irA("programa", MARCAR)}><Icono nombre="list-checks" />Marcar lo que ya leí</a>
        </>
      ) : (
        <div className="datos">
          <section aria-labelledby="d-lecturas">
            <h3 id="d-lecturas">
              <b>{leidas.length}</b> {leidas.length === 1 ? "lectura" : "lecturas"}
              {salteadas.length === 0 ? null : <span className="menor"> y {contar(salteadas.length, "salteada", "salteadas")}</span>}
            </h3>
            <ul className="por-libro">
              {[...new Set(programa.lecturas.map(({ lugar }) => lugar.libro))].map((id) => {
                const propias = programa.lecturas.filter(({ lugar }) => lugar.libro === id);
                const hechas = propias.filter((lectura) => leidas.includes(lectura));
                return (
                  <li key={id}><a href={irA("biblioteca", id)}>
                    <span>{libroDe(id).corto}</span>
                    <span className="menor">{hechas.length === 0 ? "Sin empezar" : `${hechas.length} de ${propias.length}`}</span>
                    <span className="palitos" aria-hidden="true">{propias.map((lectura) => <i key={lectura.id} data-hecha={hechas.includes(lectura)} />)}</span>
                  </a></li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="d-problemas">
            <h3 id="d-problemas">
              <b>{hechos.length}</b> {hechos.length === 1 ? "problema hecho" : "problemas hechos"}
              <span className="menor"> y {contar(cerradas.length, "fase cerrada", "fases cerradas")}</span>
            </h3>
            <ul className="lista-corta">
              {[...paraDespues, ...hechos.toReversed()].slice(0, 5).map(({ id, titulo }) => {
                const { resultado } = hojaDe(progreso, id);
                return (
                  <li key={id}><a href={irA("problemas", id)}>
                    <Marca problema situacion={resultado === null ? "pospuesto" : "hecho"} /><span>{titulo}</span>
                    <span className="menor">{textoDeResultado(resultado) ?? "Para después"}</span>
                  </a></li>
                );
              })}
              {hechos.length + paraDespues.length === 0 ? <li className="vacio">El primero llega al terminar la fase 1.</li> : null}
            </ul>
          </section>

          <section aria-labelledby="d-dudas">
            <h3 id="d-dudas"><b>{dudas.length}</b> {dudas.length === 1 ? "duda abierta" : "dudas abiertas"}</h3>
            {dudas.length === 0 ? <p className="vacio">Las que anotes mientras leés quedan acá.</p>
              : <ul className="notas compacta">{dudas.slice(0, 3).map((nota) => <FilaDeNota key={nota.id} nota={nota} />)}</ul>}
          </section>

          <UltimasSemanas />
        </div>
      )}
    </div>
  );
}

/** La etapa entera de un vistazo: una marca por lectura, un cuadrado por problema, agrupadas por fase. */
function Recorrido() {
  const { progreso, actual } = useTaller();
  return (
    <ol className="recorrido" aria-label="Fases de la etapa 1">
      {programa.fases.map((fase) => {
        const propios = pasos.filter((paso) => paso.fase === fase.id);
        const estaAca = actual?.fase === fase.id;
        const estado = faseCerrada(progreso, fase.id) ? "cerrada" : estaAca ? "estás acá" : "sin cerrar";
        return (
          <li key={fase.id} style={{ flexGrow: propios.length }}>
            <a href={irA("programa", fase.id)} aria-current={estaAca ? "step" : undefined} aria-label={`Fase ${fase.numero}, ${fase.titulo}: ${estado}`} data-ayuda={fase.titulo} data-lado="abajo">
              <span className="puntos">{propios.map((paso) => <i key={paso.id} data-tipo={paso.tipo} data-situacion={situacionDe(progreso, paso)} />)}</span>
              <span className="numero">{fase.numero}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

const DIA = 86_400_000;
const lunesDe = (iso: string): number => {
  const dia = new Date(iso);
  dia.setHours(0, 0, 0, 0);
  return dia.getTime() - ((dia.getDay() + 6) % 7) * DIA;
};
function UltimasSemanas() {
  const { progreso, actual } = useTaller();
  const hechos = pasos.flatMap((paso) => {
    const marca = progreso.lecturas[paso.id];
    const cuando = paso.tipo === "problema" ? hojaDe(progreso, paso.id).cuando : marca?.como === "leida" ? marca.cuando : null;
    return cuando === null ? [] : [{ paso, cuando, semana: lunesDe(cuando) }];
  }).sort((uno, otro) => otro.cuando.localeCompare(uno.cuando));
  const semanas = [...new Set(hechos.map(({ semana }) => semana))].slice(0, 4);
  const esta = lunesDe(new Date().toISOString());
  return (
    <section aria-labelledby="d-semanas">
      <h3 id="d-semanas">Últimas semanas</h3>
      {semanas.length === 0 ? <p className="vacio">Lo que marques desde hoy va quedando acá, con su fecha.</p> : null}
      {semanas.map((semana) => (
        <div className="semana" key={semana}>
          <h4 className="menor">{semana === esta ? "Esta semana" : semana === esta - 7 * DIA ? "La semana pasada" : `Semana del ${fecha(new Date(semana).toISOString())}`}</h4>
          <ul>
            {hechos.filter((hecho) => hecho.semana === semana).map(({ paso }) => (
              <li key={paso.id}><a href={enlaceDe(paso, actual)}>
                <Marca problema={paso.tipo === "problema"} situacion={paso.tipo === "problema" ? "hecho" : "leida"} />
                {paso.tipo === "problema" ? <span>{problemaDe(paso.id).titulo}</span>
                  : <span>{libroDe(lecturaDe(paso.id).lugar.libro).corto} <span className="menor">{lecturaDe(paso.id).titulo}</span></span>}
              </a></li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
