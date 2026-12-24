import { once } from "node:events";
import { createServer } from "node:net";
import { Problem } from "./home.ts";

/** Any port that nobody uses now. */
export async function freePort(): Promise<number> {
  return listenOnce(0);
}

export async function checkPortIsFree(port: number): Promise<void> {
  try {
    await listenOnce(port);
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : undefined;
    if (code === "EADDRINUSE") throw new Problem(`El puerto ${port} lo está usando otro programa. Cerralo y probá de nuevo.`);
    // Windows keeps ranges of ports for itself, and refuses them although nobody uses them.
    if (code === "EACCES") throw new Problem(`Windows no deja usar el puerto ${port}. Elegí otro con: configurar --puerto <número>`);
    throw error;
  }
}

async function listenOnce(port: number): Promise<number> {
  const server = createServer().listen(port, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  server.close();
  await once(server, "close");
  if (address === null || typeof address === "string") throw new Error("The system gave no port.");
  return address.port;
}
