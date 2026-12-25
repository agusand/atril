import { Problem } from "./home.ts";
import { within } from "./run.ts";
import { sayTime } from "./spanish.ts";

export interface Pace {
  /** After this long it says that it goes on, and again each time that it passes. */
  slowMs: number;
  /** After this long it is ended. Null for what has limits of its own and must not be left in the middle. */
  limitMs: number | null;
  /** What is ended has this long to end. Then nobody waits for it. */
  settleMs: number;
}
/** The slowest step took 51 seconds with the computer free, and 141 with it busy. */
const PACE: Pace = { slowMs: 3 * 60_000, limitMs: 20 * 60_000, settleMs: 90_000 };

/**
 * Says what it is doing and how long it took, because some steps take a while. It always ends: at the limit it tells the work to
 * stop, with the signal, and fails also if the work does not listen.
 */
export async function step<T>(
  name: string, work: (signal: AbortSignal) => T | Promise<T>, { isWell = () => true, ...pace }: Partial<Pace> & { isWell?: (result: T) => boolean } = {},
): Promise<T> {
  const { slowMs, limitMs, settleMs } = { ...PACE, ...pace };
  process.stdout.write(`· ${name}… `);
  const begun = Date.now();
  const cutting = new AbortController();
  const slow = setInterval(() => {
    const next = limitMs === null ? "No cierres esta ventana: sigue solo, y al final te digo cómo quedó." : `Sigo esperando: si a los ${sayTime(limitMs)} no terminó, lo corto y te digo qué hacer.`;
    console.log(`\n  Lleva ${sayTime(Date.now() - begun)}, más que lo de siempre. ${next}`);
  }, slowMs);
  const limit = limitMs === null ? undefined : setTimeout(() => { cutting.abort(late(name, limitMs)); }, limitMs);
  try {
    const working = (async () => work(cutting.signal))();
    const result = await (limitMs === null ? working : within(limitMs + settleMs, working, () => late(name, limitMs)));
    console.log(`${isWell(result) ? "listo" : "no salió"} (${Math.round((Date.now() - begun) / 1000)} s).`);
    return result;
  } catch (error) {
    console.log("no salió.");
    throw error;
  } finally {
    clearInterval(slow);
    clearTimeout(limit);
  }
}

function late(name: string, limitMs: number): Problem {
  return new Problem(`"${name}" tardó más de ${sayTime(limitMs)}, así que lo corté, con los programas que había abierto.\n` +
    "Suele pasar cuando la computadora está muy ocupada. Cerrá lo que no uses y probá de nuevo con el mismo comando.\n" +
    "Si se vuelve a cortar en el mismo paso, algo quedó esperando: mostrale este mensaje a quien te ayuda con el programa.");
}
