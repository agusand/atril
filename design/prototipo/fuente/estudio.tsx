import { useState, type RefObject } from "react";
import { contar, faseDe, lecturaDe, libroDe, mayuscula, nombreDeLectura, pasos, problemaDe, programa, type Paso } from "./datos.ts";
import { ahora, situacionDe, type Nota } from "./estado.ts";
import { Boton, enlaceDe, fecha, FilaDeNota, Icono, Marca, Opciones, Plegable, Rico, useTaller } from "./piezas.tsx";
import { irA } from "./rutas.ts";

type CampoDeNota = RefObject<HTMLTextAreaElement | null>;

/** Lo que se mira en Estudio: lo que toca o, si se eligió, otra lectura. */
export const pasoMirado = (id: string | null, actual: Paso | null): Paso | null => id === null ? actual : pasos.find((paso) => paso.id === id) ?? actual;

export function Estudio({ id, campoDeNota }: { id: string | null; campoDeNota: CampoDeNota }) {
  const { actual } = useTaller();
  const paso = pasoMirado(id, actual);
  if (paso === null) return (
    <div className="hoja">
      <h1 className="titulo" tabIndex={-1}>Terminaste la etapa 1</h1>
      <p className="suave">La etapa 2, {programa.etapas[1]?.titulo}, tiene sus libros elegidos, pero todavía no está dividida en fases.</p>
      <p className="acciones"><a className="boton comun" href={irA("programa")}>Ver el programa</a></p>
    </div>
  );
  return (
    <div className="hoja estudio">
      <div className="ahora" key={paso.id}>
        {paso.id === actual?.id ? null : (
          <p className="aparte"><a className="boton comun" href={irA("estudio")}><Icono nombre="arrow-left" />Volver a lo que toca</a></p>
        )}
        {paso.tipo === "lectura" ? <LecturaGrande paso={paso} campoDeNota={campoDeNota} /> : <ProblemaGrande paso={paso} />}
      </div>
      <Despues mirado={paso} />
    </div>
  );
}

function LecturaGrande({ paso, campoDeNota }: { paso: Paso; campoDeNota: CampoDeNota }) {
  const { progreso, hacer, actual } = useTaller();
  const [verEdicion, setVerEdicion] = useState(false);
  const lectura = lecturaDe(paso.id);
  const libro = libroDe(lectura.lugar.libro);
  const nombre = nombreDeLectura(lectura);
  const marca = progreso.lecturas[lectura.id];
  const notas = progreso.notas.filter((nota) => nota.paso.id === lectura.id);
  const esCorto = lectura.lugar.donde.length < 22;
  const etiqueta = marca !== undefined
    ? `${marca.como === "leida" ? "Leída" : "Salteada"}${marca.cuando === null ? " antes de Atril" : ` el ${fecha(marca.cuando)}`}`
    : paso.id === actual?.id ? "Leé ahora" : "Más adelante";
  return (
    <>
      <div className="ahora-cabeza">
        <p className="etiqueta" data-ahora={paso.id === actual?.id}>{etiqueta}{lectura.optativa ? " · optativa" : ""}</p>
        <h1 tabIndex={-1}>{esCorto ? nombre : libro.corto}</h1>
        {esCorto ? null : <p className="donde">{mayuscula(lectura.lugar.donde)}</p>}
        <p className="de-que">{lectura.titulo}</p>
        <Rico en="p" clase="porque" html={lectura.porque} />
      </div>
      <div className="acciones">
        {marca === undefined ? <>
          <Boton clase="principal" icono="check" atajo="L" onClick={() => hacer({ tipo: "marcar", ids: [lectura.id], como: "leida", aviso: `Leíste ${nombre}` })}>Marcar como leída</Boton>
          <Boton icono="skip-forward" atajo="S" onClick={() => hacer({ tipo: "marcar", ids: [lectura.id], como: "salteada", aviso: `Salteaste ${nombre}` })}>{lectura.optativa ? "Saltear" : "Ya lo sé"}</Boton>
        </> : <Boton icono="undo-2" onClick={() => hacer({ tipo: "desmarcar", id: lectura.id, aviso: `${nombre} vuelve a estar pendiente` })}>Volver a pendiente</Boton>}
      </div>
      {lectura.salteala !== null && marca === undefined ? <p className="ayuda">Salteala si <Rico html={lectura.salteala} /></p> : null}
      {lectura.nota === null ? null : <Rico en="p" clase="ayuda" html={lectura.nota} />}
      {lectura.indicaciones === null ? null : <Rico en="p" clase="ayuda" html={lectura.indicaciones} />}

      {lectura.atencion.length === 0 ? null : (
        <section className="bloque" aria-labelledby="mientras">
          <h2 id="mientras">Mientras leés</h2>
          <ul className="atencion">{lectura.atencion.map((html) => <li key={html}><Rico html={html} /></li>)}</ul>
        </section>
      )}
      {lectura.extra === null ? null : (
        <section className="bloque" aria-labelledby="extra">
          <h2 id="extra">Además: {libroDe(lectura.extra.lugar.libro).corto}, {lectura.extra.lugar.donde}</h2>
          <Rico en="p" clase="suave" html={lectura.extra.nota} />
        </section>
      )}

      <section className="bloque" aria-labelledby="tus-notas">
        <h2 id="tus-notas">Tus notas de esta lectura</h2>
        <Escribir paso={{ tipo: "lectura", id: lectura.id, fase: lectura.fase }} campo={campoDeNota} lugar={nombre} />
        {notas.length === 0 ? null : <ul className="notas">{notas.map((nota) => <FilaDeNota key={nota.id} nota={nota} conLugar={false} />)}</ul>}
      </section>

      {libro.nota === null ? null : (
        <section className="bloque">
          <button type="button" className="desplegar" aria-expanded={verEdicion} aria-controls="edicion" onClick={() => setVerEdicion(!verEdicion)}>
            <Icono nombre="chevron-right" />¿Los números no coinciden con tu libro?
          </button>
          <Plegable abierto={verEdicion} id="edicion"><Rico en="div" clase="prosa chica" html={libro.nota} /></Plegable>
        </section>
      )}
    </>
  );
}

function ProblemaGrande({ paso }: { paso: Paso }) {
  const { hacer } = useTaller();
  const { titulo, materiales, tiempo } = problemaDe(paso.id);
  return (
    <>
      <div className="ahora-cabeza">
        <p className="etiqueta" data-ahora="true">Un problema para cerrar la fase {faseDe(paso.fase).numero}</p>
        <h1 tabIndex={-1}>{titulo}</h1>
        <p className="de-que">Ya leíste lo que pide. Se hace en papel.</p>
        <p className="porque">{materiales}. {tiempo}</p>
      </div>
      <div className="acciones">
        <a className="boton principal" href={irA("problemas", paso.id)}>Abrir el problema<Icono nombre="arrow-right" /></a>
        <Boton icono="clock" atajo="S" onClick={() => hacer({ tipo: "hoja", id: paso.id, cambio: { pospuesto: true }, aviso: "El problema te espera en Problemas" })}>Dejarlo para después</Boton>
      </div>
    </>
  );
}

export function Escribir({ paso, campo, lugar }: { paso: Paso; campo: CampoDeNota; lugar: string }) {
  const { hacer } = useTaller();
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState<Nota["tipo"]>("nota");
  const guardar = (): void => {
    if (texto.trim() === "") return;
    const cuando = ahora();
    hacer({ tipo: "anotar", nota: { id: cuando, tipo, texto: texto.trim(), paso, cuando, resuelta: false }, aviso: tipo === "duda" ? "Duda guardada" : "Nota guardada" });
    setTexto("");
  };
  return (
    <div className="escribir">
      <textarea ref={campo} rows={2} value={texto} aria-label={`Nota sobre ${lugar}`} placeholder={tipo === "duda" ? "¿Qué no te cierra?" : "Una idea, una cuenta, algo para recordar"}
        onChange={(evento) => setTexto(evento.target.value)}
        onKeyDown={(evento) => { if (evento.key === "Enter" && (evento.ctrlKey || evento.metaKey)) { evento.preventDefault(); guardar(); } }} />
      <div className="escribir-pie">
        <Opciones nombre="Qué es" valor={tipo} alElegir={setTipo} opciones={[{ valor: "nota", texto: "Nota" }, { valor: "duda", texto: "Duda" }]} />
        <Boton disabled={texto.trim() === ""} atajo="Ctrl ↵" onClick={guardar}>Guardar</Boton>
      </div>
    </div>
  );
}

/** Lo que viene. El próximo cambio de libro se dice en palabras; los que siguen se leen en los nombres. */
function Despues({ mirado }: { mirado: Paso }) {
  const { progreso, actual } = useTaller();
  const fase = faseDe(mirado.fase);
  const propios = pasos.filter((paso) => paso.fase === fase.id);
  const siguiente = programa.fases[fase.numero];
  const libroDelPaso = (paso: Paso | undefined): string | null => paso?.tipo === "lectura" ? lecturaDe(paso.id).lugar.libro : null;
  const desde = propios.indexOf(mirado);
  const cambio = propios.findIndex((paso, i) => i > desde && libroDelPaso(paso) !== null && libroDelPaso(paso) !== libroDelPaso(mirado));
  const faltan = fase.lecturas.filter((id) => progreso.lecturas[id] === undefined).length;
  return (
    <aside className="despues" aria-label="Lo que sigue">
      <p className="menor">Fase {fase.numero} de {programa.fases.length}</p>
      <h2><a href={irA("programa", fase.id)}>{fase.titulo}</a></h2>
      <ol key={fase.id}>
        {propios.map((paso, i) => {
          const libro = libroDelPaso(paso);
          return (
            <li key={paso.id}>
              {i === cambio && libro !== null ? <p className="cambio"><Icono nombre="arrow-left-right" tamano={12} />Cambiás a {libroDe(libro).corto}</p> : null}
              <a className="paso" href={enlaceDe(paso, actual)} aria-current={paso.id === mirado.id ? "true" : undefined}>
                <Marca situacion={situacionDe(progreso, paso)} problema={paso.tipo === "problema"} />
                <span>
                  <strong>{paso.tipo === "lectura" ? nombreDeLectura(lecturaDe(paso.id)) : "Problema, en papel"}</strong>
                  <span className="menor">{paso.tipo === "lectura" ? lecturaDe(paso.id).titulo : problemaDe(paso.id).titulo}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      <p className="menor pie">
        {faltan === 0 ? "Ya están todas las lecturas." : `${faltan === 1 ? "Falta" : "Faltan"} ${contar(faltan, "lectura", "lecturas")}.`}
        {siguiente === undefined ? "" : ` Después viene la fase ${siguiente.numero}, ${siguiente.titulo}.`}
      </p>
    </aside>
  );
}
