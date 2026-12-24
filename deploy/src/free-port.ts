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
    if (!(error instanceof Error && "code" in error && error.code === "EADDRINUSE")) throw error;
    throw new Problem(`El puerto ${port} lo está usando otro programa. Cerralo y probá de nuevo. No cambié nada.`);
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
