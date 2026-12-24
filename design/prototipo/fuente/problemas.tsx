import { useState } from "react";
import { faseDe, problemaDe, programa } from "./datos.ts";
import { ahora, hojaDe, RESULTADOS, situacionDe, textoDeResultado } from "./estado.ts";
import { Boton, Icono, Marca, Opciones, Plegable, Rico, useTaller } from "./piezas.tsx";
import { irA } from "./rutas.ts";

export function Problemas() {
  const { progreso } = useTaller();
  return (
    <div className="hoja ancha">
      <div className="cabecera">
        <div><h1 className="titulo" tabIndex={-1}>Problemas</h1><p className="suave">Uno por fase, largo y en papel, como un parcial. Podés abrir cualquiera cuando quieras.</p></div>
      </div>
      <ul className="etapas">
        {programa.problemas.map(({ id, titulo, fase: idDeFase }) => {
          const fase = faseDe(idDeFase);
          const leida = fase.lecturas.every((lectura) => progreso.lecturas[lectura] !== undefined);
          return (
            <li key={id}><a className="fila problema" href={irA("problemas", id)}>
              <Marca problema situacion={situacionDe(progreso, { tipo: "problema", id, fase: idDeFase })} />
              <span className="fila-titulo">{titulo}</span>
              <span className="fila-resumen">Fase {fase.numero}, {fase.titulo}</span>
              <span className="fila-dato">{textoDeResultado(hojaDe(progreso, id).resultado) ?? (leida ? "Listo para hacer" : "Faltan lecturas")}</span>
            </a></li>
          );
        })}
      </ul>
    </div>
  );
}

const NOMBRES_DE_PISTA = ["Ver la primera pista", "Ver la segunda pista", "Ver la tercera pista"];

export function PantallaProblema({ id }: { id: string }) {
  const { progreso, hacer, ir } = useTaller();
  const [verDesarrollo, setVerDesarrollo] = useState(false);
  const problema = problemaDe(id);
  const fase = faseDe(problema.fase);
  const hoja = hojaDe(progreso, id);
  const faltan = fase.lecturas.filter((lectura) => progreso.lecturas[lectura] === undefined).length;
  return (
    <div className="hoja problema-hoja">
      <article>
        <p className="etiqueta">Cierra la fase {fase.numero}, {fase.titulo}</p>
        <h1 tabIndex={-1}>{problema.titulo}</h1>
        <Rico en="div" clase="prosa enunciado" html={problema.enunciado} />

        <section className="bloque" aria-labelledby="que-dio">
          <h2 id="que-dio">Qué te dio</h2>
          <div className="escribir">
            <textarea rows={3} value={hoja.loQueDio} aria-labelledby="que-dio" placeholder="Tus resultados, punto por punto. El desarrollo queda en el papel."
              onChange={(evento) => hacer({ tipo: "hoja", id, cambio: { loQueDio: evento.target.value } })} />
          </div>
          {hoja.pidioSolucion ? null : <>
            <p className="acciones"><Boton clase="principal" icono="eye" onClick={() => hacer({ tipo: "hoja", id, cambio: { pidioSolucion: true }, aviso: "Solución a la vista" })}>Comparar con la solución</Boton></p>
            <p className="ayuda">Hasta que no la pidas, no aparece en ningún lado.</p>
          </>}
        </section>

        {!hoja.pidioSolucion ? null : (
          <div className="entra">
            <section className="bloque" aria-labelledby="solucion">
              <h2 id="solucion">Solución</h2>
              <Rico en="div" clase="prosa" html={problema.respuesta} />
              <button type="button" className="desplegar" aria-expanded={verDesarrollo} aria-controls="desarrollo" onClick={() => setVerDesarrollo(!verDesarrollo)}><Icono nombre="chevron-right" />Desarrollo completo</button>
              <Plegable abierto={verDesarrollo} id="desarrollo">
                <Rico en="div" clase="prosa" html={problema.desarrollo} />
                <Lista titulo="Qué tiene una buena respuesta" items={problema.criterios} />
                <Lista titulo="Errores frecuentes" items={problema.errores} />
                <Lista titulo="Para seguir pensando" items={problema.masLejos === null ? [] : [problema.masLejos]} />
              </Plegable>
            </section>
            <section className="bloque" aria-labelledby="como-fue">
              <h2 id="como-fue">¿Cómo te fue?</h2>
              <Opciones nombre="Cómo te fue" valor={hoja.resultado} opciones={RESULTADOS}
                alElegir={(resultado) => hacer({ tipo: "hoja", id, cambio: { resultado, cuando: hoja.cuando ?? ahora() }, aviso: hoja.resultado === null && faltan === 0 ? `Cerraste la fase ${fase.numero}` : "Guardado" })} />
              {hoja.resultado === null ? <p className="ayuda">Es un registro para vos: no cambia lo que sigue.</p>
                : <p className="acciones entra"><Boton clase="principal" onClick={() => ir(irA("estudio"))}>Seguir leyendo<Icono nombre="arrow-right" /></Boton></p>}
            </section>
          </div>
        )}
      </article>

      <aside className="ayudas" aria-label="Para resolverlo">
        <section aria-labelledby="pistas">
          <h2 id="pistas">Pistas <span className="menor">{hoja.pistas} de {problema.pistas.length}</span></h2>
          <ol className="pistas" aria-live="polite">{problema.pistas.slice(0, hoja.pistas).map((html) => <li key={html} className="entra"><Rico html={html} /></li>)}</ol>
          {hoja.pistas < problema.pistas.length
            ? <Boton icono="lightbulb" onClick={() => hacer({ tipo: "hoja", id, cambio: { pistas: hoja.pistas + 1 } })}>{NOMBRES_DE_PISTA[hoja.pistas] ?? "Ver otra pista"}</Boton>
            : <p className="menor">Ya las viste todas.</p>}
        </section>
        <dl>
          <div><dt>Hace falta</dt><dd>{problema.materiales}</dd></div>
          <div><dt>Cuánto lleva</dt><dd>{problema.tiempo}</dd></div>
          {faltan === 0 ? null : <div><dt>Antes conviene leer</dt><dd>{faltan === 1 ? "Una lectura" : `${faltan} lecturas`} de la <a href={irA("programa", fase.id)}>fase {fase.numero}</a>. Podés probar igual.</dd></div>}
        </dl>
      </aside>
    </div>
  );
}

const Lista = ({ titulo, items }: { titulo: string; items: readonly string[] }) => items.length === 0 ? null : (
  <div className="prosa"><h3>{titulo}</h3><ul>{items.map((html) => <li key={html}><Rico html={html} /></li>)}</ul></div>
);
