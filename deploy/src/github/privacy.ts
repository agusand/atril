import { howTo } from "../command.ts";
import { Problem, type Home } from "../home.ts";
import type { Connection } from "./connection.ts";
import { NO_CONNECTION } from "./remote.ts";

const ANSWER_MS = 20_000;

/** The repository can be read by anyone, so nothing more is sent until the person connects it again. */
export class PublicProblem extends Problem {
  constructor(home: Home, { repository, page }: Connection, alreadySent = false) {
    super(alreadySent
      ? `El repositorio ${repository} se hizo PÚBLICO mientras se enviaba la última copia: salió igual, y cualquiera la pudo leer. No envío nada más. ${remedy(home, page)}`
      : `El repositorio ${repository} es PÚBLICO: cualquiera puede leer tus textos. No envío nada más. ${remedy(home, page)}`);
  }
}

function remedy(home: Home, page: string): string {
  return `Hacelo privado en ${page}/settings (abajo de todo), y después: ${howTo(home, "conectar")}`;
}

/** Asks as somebody without an account, who only sees what is public. Fails without a clear answer. */
export async function isPublic({ api }: Pick<Connection, "api">): Promise<boolean> {
  let status: number;
  try {
    // A connection of its own each time. While Git sends, nothing else runs here, so one that GitHub closed meanwhile would seem open.
    const answer = await fetch(api, { headers: { accept: "application/vnd.github+json", "user-agent": "atril", connection: "close" }, signal: AbortSignal.timeout(ANSWER_MS) });
    await answer.body?.cancel();
    ({ status } = answer);
  } catch (cause) {
    throw new Problem(NO_CONNECTION, { cause });
  }
  if (status === 404) return false;
  if (status === 200) return true;
  throw new Problem(`GitHub no me dejó confirmar que el repositorio sigue siendo privado (contestó ${status}). Se prueba de nuevo más tarde.`);
}
