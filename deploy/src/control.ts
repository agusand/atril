import { createHash } from "node:crypto";
import { once } from "node:events";
import { connect, createServer, type Server, type Socket } from "node:net";
import { createInterface } from "node:readline";
import { text } from "node:stream/consumers";
import { fieldsOf, isStringOrNull, Problem, type Home } from "./home.ts";
import { within } from "./run.ts";
import { sayTime } from "./spanish.ts";

// How the commands speak with the process that keeps the service running: a named pipe of Windows. The system takes it away when
// that process ends in any way, so nothing is left that says that it is running when it is not, and there is never a second one.

export interface Status {
  release: string;
  /** When the service started the last time. */
  since: string;
  /** How many times in a row it fell. */
  failures: number;
  /** What the service said the last time that it fell. */
  problem: string | null;
}
export type Order = "status" | "stop";

const orders: readonly string[] = ["status", "stop"] satisfies Order[];

/** It says how it is at once. To stop, the service has ten seconds, and then it is ended. The rest is for a busy computer. */
const LIMIT_MS: Readonly<Record<Order, number>> = { status: 30_000, stop: 120_000 };

/** Undefined when nobody is there. For `stop`, the answer comes when the service has ended. Fails if somebody is there and does not answer. */
export async function ask(home: Home, order: Order, limitMs = LIMIT_MS[order]): Promise<Status | undefined> {
  const socket = connect(pipeOf(home, "service"));
  try {
    return await within(limitMs, talk(socket, order), () => new Problem(`Atril ${order === "stop" ? "no terminó de apagarse" : "no contestó"} en ${sayTime(limitMs)}. ` +
      "La computadora puede estar muy ocupada: esperá un rato y probá de nuevo. Si sigue igual, reiniciala. Lo que anotaste ya está guardado."));
  } finally {
    socket.destroy();
  }
}

async function talk(socket: Socket, order: Order): Promise<Status | undefined> {
  try {
    await once(socket, "connect");
  } catch (error) {
    if (error instanceof Error && "code" in error && (error.code === "ENOENT" || error.code === "ECONNREFUSED")) return undefined;
    throw error;
  }
  // Closing one side of a pipe of Windows closes both, so a line says that the order is whole.
  socket.write(`${order}\n`);
  let said: string;
  try {
    said = await text(socket);
  } catch {
    // It ended while it was asked.
    return undefined;
  }
  return said === "" ? undefined : statusFrom(JSON.parse(said));
}

/** Undefined when another process is already there. */
export async function answer(home: Home, reply: (order: Order) => Promise<Status>): Promise<Server | undefined> {
  const server = createServer((socket) => {
    // A client that goes away does not matter.
    socket.on("error", () => undefined);
    createInterface({ input: socket }).once("line", (order) => {
      if (isOrder(order)) void reply(order).then((status) => socket.end(JSON.stringify(status)));
      else socket.end();
    });
  });
  return await take(server, pipeOf(home, "service")) ? server : undefined;
}

const busy = {
  change: "Hay otra actualización u otro cambio de Atril en marcha. Esperá a que termine y probá de nuevo.",
  copies: "Atril ya está enviando o trayendo una copia de GitHub. Esperá a que termine y probá de nuevo.",
};

/** Only one command at a time can change what is installed, and only one can use the copies in GitHub. */
export async function alone<T>(home: Home, work: () => Promise<T>, what: keyof typeof busy = "change"): Promise<T> {
  const lock = createServer();
  if (!await take(lock, pipeOf(home, what))) throw new Problem(busy[what]);
  try {
    return await work();
  } finally {
    lock.close();
  }
}

async function take(server: Server, pipe: string): Promise<boolean> {
  server.listen(pipe);
  try {
    await once(server, "listening");
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "EADDRINUSE") return false;
    throw error;
  }
}

function pipeOf({ folder }: Home, what: string): string {
  return `\\\\.\\pipe\\atril-${what}-${createHash("sha256").update(folder.toLowerCase()).digest("hex").slice(0, 16)}`;
}

function isOrder(text: string): text is Order {
  return orders.includes(text);
}

function statusFrom(value: unknown): Status {
  const { release, since, failures, problem } = fieldsOf(value, "status");
  if (typeof release !== "string" || typeof since !== "string" || typeof failures !== "number" || !isStringOrNull(problem)) {
    throw new Problem("Atril contestó algo que no entiendo. Puede ser de otra versión.");
  }
  return { release, since, failures, problem };
}
