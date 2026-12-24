// Lee content/, escribe fuente/datos.json y arma 01-atril.html: un solo archivo, que se abre con doble clic.
// Uso, desde la raíz del repositorio: node design/prototipo/construir.ts
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { build } from "vite";
import { parse } from "yaml";
import { renderBlock as bloque, renderInline as linea } from "../../packages/web/build/markdown.ts";
import type { Etapa, Fase, Lectura, Libro, Parte, Problema, Programa, Tramo } from "./fuente/modelo.ts";

interface ParteYaml { id: string; type: string; number?: string; title?: string; parts?: ParteYaml[] }
interface ObraYaml { id: string; type: Libro["tipo"]; title: string; authors: string[]; editions: { id: string; designation?: string; note?: string; contents?: ParteYaml[] }[] }
interface RecursoYaml { edition: string; parts?: string[]; note?: string; role?: string; attention?: { note: string }[] }
interface ActividadYaml { id: string; title: string; motivation?: string; instructions?: string; skipIf?: string; resources?: RecursoYaml[] }
interface PasoYaml { activity: string; optional?: boolean; note?: string }
interface EtapaYaml {
  id: string; title: string; summary?: string; purpose?: string; whyHere?: string; destination?: boolean; optional?: boolean;
  phases?: { id: string; title: string; outcome: string; steps: PasoYaml[]; closing: string }[]; steps?: PasoYaml[]; resources?: RecursoYaml[];
}
interface EjercicioYaml {
  id: string; title: string; statement: string; materials?: string[]; time?: string; hints: string[];
  solution: { answer: string; reasoning: string }; criteria?: { description: string }[]; frequentMistakes?: string[];
  further?: { question: string };
}

/** Un número no se separa de su unidad. Lo que está entre $ es de KaTeX y no se toca. */
const unir = (texto: string): string => texto.replace(/(\$\$?[^$]+\$\$?)|(\d) (?=(?:%|°C|[a-zA-Z]{1,2}[²³]?(?:\/[a-z])?)(?![\p{L}]))/gu, (todo, formula?: string, cifra?: string) => formula ?? (cifra === undefined ? todo : `${cifra}\u00a0`));
const renderBlock = (texto: string): string => bloque(unir(texto));
const renderInline = (texto: string): string => linea(unir(texto).replace(/[ \n\t]+/g, " "));

const raiz = new URL("../../", import.meta.url);
const ruta = (relativa: string): string => fileURLToPath(new URL(relativa, raiz));
const carpeta = "content/programs/physics-mathematics";
const leer = <T>(archivo: string): T => parse(readFileSync(ruta(archivo), "utf8")) as T;
const leerTodos = <T extends { id: string }>(dir: string): Map<string, T> =>
  new Map(readdirSync(ruta(dir)).map((nombre) => leer<T>(`${dir}/${nombre}`)).map((dato) => [dato.id, dato]));
const exigir = <T>(dato: T | undefined, que: string): T => {
  if (dato === undefined) throw new Error(`Falta ${que}`);
  return dato;
};

const obras = leerTodos<ObraYaml>("content/catalogue/works");
const actividades = leerTodos<ActividadYaml>(`${carpeta}/activities`);
const ejercicios = leerTodos<EjercicioYaml>(`${carpeta}/exercises`);
const programaYaml = leer<{ id: string; title: string; description: string; route: { stages: EtapaYaml[] } }>(`${carpeta}/program.yaml`);

const NOMBRES_CORTOS: Record<string, string> = {
  "feynman-lectures-1": "Feynman I", "feynman-lectures-2": "Feynman II", "apostol-calculus-1": "Apostol I",
  "simmons-differential-equations": "Simmons", "king-vibrations-and-waves": "King",
};
const enlistar = (partes: string[]): string => partes.length < 2 ? partes.join("") : `${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}`;
const sinMarcas = (texto: string): string => texto.replace(/\*+/g, "").replace(/\s+/g, " ").trim();

/** «capítulos 1 a 4 y 7»: los números seguidos se juntan sólo cuando el libro los tiene seguidos. */
function dondeDe({ edition, parts }: RecursoYaml): string {
  const [obra = "", version = ""] = edition.split("/");
  const edicion = exigir(exigir(obras.get(obra), obra).editions.find(({ id }) => id === version), edition);
  const planas: ParteYaml[] = [];
  const recorrer = (lista: ParteYaml[] = []): void => { for (const parte of lista) { planas.push(parte); recorrer(parte.parts); } };
  recorrer(edicion.contents);
  const todas = (parts ?? []).map((id) => exigir(planas.find((parte) => parte.id === id), `${edition}/${id}`));
  // Los capítulos enteros van aparte de las secciones sueltas, cuando el mismo tramo trae de los dos.
  const sueltas = todas.filter(({ type }) => type !== "chapter");
  const enteras = todas.filter(({ type }) => type === "chapter");
  return [sueltas, enteras].filter((grupo) => grupo.length > 0).map((grupo) => numerar(grupo, obra)).join("; ");
}
function numerar(elegidas: ParteYaml[], obra: string): string {
  const tramos: { desde: string; hasta: string; largo: number }[] = [];
  let anterior: string[] = [];
  for (const { number = "", title = "" } of elegidas) {
    const nombre = number === "" ? title : number;
    const piezas = nombre.split(".");
    const sigue = piezas.length === anterior.length && piezas.slice(0, -1).join() === anterior.slice(0, -1).join()
      && Number(piezas.at(-1)) === Number(anterior.at(-1)) + 1;
    const ultimo = tramos.at(-1);
    if (sigue && ultimo !== undefined) { ultimo.hasta = nombre; ultimo.largo += 1; }
    else tramos.push({ desde: nombre, hasta: nombre, largo: 1 });
    anterior = piezas;
  }
  const texto = enlistar(tramos.flatMap(({ desde, hasta, largo }) => largo === 1 ? [desde] : largo === 2 ? [desde, hasta] : [`${desde}\u00a0a\u00a0${hasta}`])).replace(" y I ", " e I ");
  const varias = elegidas.length > 1;
  if (elegidas.every(({ type }) => type === "chapter")) return `${varias ? "capítulos" : "capítulo"} ${texto}`;
  if (elegidas.every(({ type }) => type === "lecture")) return `${varias ? "clases" : "clase"} ${texto}`;
  return obra === "simmons-differential-equations" || obra.startsWith("gelfand") ? `§ ${texto}` : `${varias ? "secciones" : "sección"} ${texto}`;
}
const libroDe = ({ edition }: RecursoYaml): string => edition.split("/")[0] ?? "";
const tramoDe = (recurso: RecursoYaml): Tramo =>
  ({ libro: libroDe(recurso), donde: dondeDe(recurso), nota: recurso.note === undefined ? null : renderInline(recurso.note) });

const lecturas: Lectura[] = [];
const fases: Fase[] = [];
const problemas: Problema[] = [];
const etapas: Etapa[] = programaYaml.route.stages.map((etapa, i) => {
  for (const fase of etapa.phases ?? []) {
    const propias = fase.steps.map(({ activity, optional = false, note }): Lectura => {
      const actividad = exigir(actividades.get(activity), activity);
      const [principal, segunda] = actividad.resources ?? [];
      const recurso = exigir(principal, `el libro de ${activity}`);
      return {
        id: activity, numero: lecturas.length + 1 + fase.steps.findIndex((paso) => paso.activity === activity), fase: fase.id, titulo: actividad.title,
        porque: renderInline(actividad.motivation ?? ""), lugar: { libro: libroDe(recurso), donde: dondeDe(recurso) },
        extra: segunda === undefined ? null : { lugar: { libro: libroDe(segunda), donde: dondeDe(segunda) }, nota: renderInline(segunda.note ?? "") },
        optativa: optional, nota: note === undefined ? null : renderInline(note),
        indicaciones: actividad.instructions === undefined ? null : renderInline(actividad.instructions),
        salteala: actividad.skipIf === undefined ? null : renderInline(actividad.skipIf),
        atencion: (recurso.attention ?? []).map(({ note: texto }) => renderInline(texto)),
      };
    });
    lecturas.push(...propias);
    const ejercicio = exigir(ejercicios.get(fase.closing), fase.closing);
    problemas.push({
      id: ejercicio.id, fase: fase.id, titulo: ejercicio.title, materiales: (ejercicio.materials ?? []).map((material, i) => i === 0 ? material : material.toLowerCase()).join(", "), tiempo: ejercicio.time ?? "",
      enunciado: renderBlock(ejercicio.statement), pistas: ejercicio.hints.map(renderInline),
      respuesta: renderBlock(ejercicio.solution.answer), desarrollo: renderBlock(ejercicio.solution.reasoning),
      criterios: (ejercicio.criteria ?? []).map(({ description }) => renderInline(description)),
      errores: (ejercicio.frequentMistakes ?? []).map(renderInline),
      masLejos: ejercicio.further === undefined ? null : renderInline(ejercicio.further.question),
    });
    fases.push({ id: fase.id, numero: fases.length + 1, titulo: fase.title, logro: fase.outcome, lecturas: propias.map(({ id }) => id), problema: fase.closing });
  }
  const parte: Parte = etapa.destination === true ? "destinos" : etapa.optional === true ? "ramas" : "tronco";
  const escritos = (etapa.steps ?? []).flatMap(({ activity }) => {
    const { title, resources = [] } = exigir(actividades.get(activity), activity);
    return resources.filter(({ role }) => role === undefined).map((recurso): Tramo => ({ ...tramoDe(recurso), nota: renderInline(title) }));
  });
  return {
    id: etapa.id, numero: i + 1, parte, titulo: etapa.title, resumen: sinMarcas(etapa.summary ?? ""), proposito: renderInline(etapa.purpose ?? etapa.summary ?? ""),
    porqueAca: etapa.whyHere === undefined ? null : renderBlock(etapa.whyHere), fases: (etapa.phases ?? []).map(({ id }) => id),
    tramos: [...escritos, ...(etapa.resources ?? []).map(tramoDe)],
  };
});

const usados = new Set([...lecturas.flatMap(({ lugar, extra }) => [lugar.libro, ...(extra === null ? [] : [extra.lugar.libro])]), ...etapas.flatMap(({ tramos }) => tramos.map(({ libro }) => libro))]);
const libros = [...usados].map((id): Libro => {
  const { type, title, authors, editions } = exigir(obras.get(id), id);
  const autores = enlistar(authors);
  return {
    id, titulo: title, autores, tipo: type, corto: NOMBRES_CORTOS[id] ?? authors.map((autor) => autor.split(" ").at(-1)).slice(0, 3).join(", "),
    edicion: sinMarcas(editions[0]?.designation ?? ""), nota: editions[0]?.note === undefined ? null : renderBlock(editions[0].note),
  };
});
const datos: Programa = { id: programaYaml.id, titulo: programaYaml.title, descripcion: programaYaml.description, etapas, fases, lecturas, problemas, libros };
writeFileSync(ruta("design/prototipo/fuente/datos.json"), `${JSON.stringify(datos, null, 1)}\n`);

const enBase64 = (archivo: string): string => readFileSync(archivo).toString("base64");
const dirKatex = ruta("node_modules/katex/dist/");
const katex = readFileSync(`${dirKatex}katex.min.css`, "utf8").replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]*/g, (_, fuente: string) =>
  `src:url(data:font/woff2;base64,${enBase64(dirKatex + fuente)}) format("woff2")`);
const letra = (estilo: string): string =>
  `@font-face{font-family:Geist;font-style:${estilo};font-weight:100 900;src:url(data:font/woff2;base64,${enBase64(ruta(`design/prototipo/letras/geist-latin-wght-${estilo}.woff2`))}) format("woff2")}`;
const estilos = readFileSync(ruta("design/prototipo/fuente/estilos.css"), "utf8");
const iconos = readdirSync(ruta("design/prototipo/iconos")).filter((nombre) => nombre.endsWith(".svg")).map((nombre) => {
  const interior = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(readFileSync(ruta(`design/prototipo/iconos/${nombre}`), "utf8"))?.[1] ?? "";
  return `<symbol id="i-${nombre.slice(0, -4)}" viewBox="0 0 24 24">${interior.replace(/\s+/g, " ").trim()}</symbol>`;
}).join("");

const salida = await build({
  configFile: false, root: ruta("design/prototipo/fuente"), logLevel: "warn", plugins: [react()],
  define: { "process.env.NODE_ENV": '"production"' },
  build: { write: false, modulePreload: false, lib: { entry: "main.tsx", formats: ["iife"], name: "Atril" } },
});
const [paquete] = Array.isArray(salida) ? salida : [salida];
if (paquete === undefined || !("output" in paquete)) throw new Error("Vite no devolvió el programa");
const programa = paquete.output[0].code.replaceAll("</script", "<\\/script");

const pagina = `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Atril</title>
<style>${letra("normal")}${letra("italic")}${katex}
${estilos}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${iconos}</svg>
<div id="atril"></div>
<script>${programa}</script>
</body>
</html>
`;
writeFileSync(ruta("design/prototipo/01-atril.html"), pagina);
console.log(`${fases.length} fases, ${lecturas.length} lecturas, ${problemas.length} problemas, ${etapas.length} etapas, ${libros.length} libros. 01-atril.html: ${Math.round(pagina.length / 1024)} KB`);
