import { once } from "node:events";
import { existsSync, mkdirSync } from "node:fs";
import type { Server } from "node:http";
import { createAdaptorServer } from "@hono/node-server";
import { checkSecond } from "./backup.ts";
import type { RefreshResult } from "./content-store.ts";
import { DailyCopies } from "./daily-copies.ts";
import { holdData } from "./data-lock.ts";
import { createApp } from "./http.ts";
import type { BackupsAnswer } from "./protocol.ts";
import { StorageError } from "./storage.ts";
import { createStudy, openStudy, type Study } from "./study.ts";
import { TutorDesk, type TutorSettings } from "./tutor-desk.ts";

export interface ServiceOptions {
  dataDirectory: string;
  contentDirectory: string;
  /** The built application. */
  webDirectory: string;
  /** 0 takes any that is free. */
  port: number;
  /** The only other address that leads here, such as the one that Tailscale publishes: `https://name.example.ts.net:8443`. */
  publicAddress?: string;
  /** Another folder for the copies. */
  second?: string;
  /** What to write to recover, if it is not the command of this program. */
  recoverCommand?: string;
  /** Where whoever sends the copies to another place writes how it went: see `outside-copy.ts`. It is read each time that it is asked. */
  outsideFile?: string;
  /** Where the engine of the tutor works. Without it, only the tutor is missing. */
  tutor?: TutorSettings;
  /** The first run: creates the folder and the database. */
  create?: boolean;
  startOver?: boolean;
  now?: () => number;
  /** Where it says what happens. If it fails, the service goes on and uses the error output. */
  log?: (line: string) => void;
  /** How long a client can stay without sending or reading. */
  idleMs?: number;
}

export interface Service {
  study: Study;
  server: Server;
  /** Where to open it on this computer. */
  url: string;
  content: RefreshResult;
  backups: () => BackupsAnswer;
  /** Stops answering, waits for what is being answered and closes the data. */
  stop: () => Promise<void>;
}

/** How long a request can take to arrive, how long a client can do nothing, and how long stopping waits for those that did not end. */
const REQUEST_MS = 30_000;
const IDLE_MS = 30_000;
const STOP_MS = 2000;

/** Starts the study service on this computer only. If something fails, nothing is left open. */
export async function startService(options: ServiceOptions): Promise<Service> {
  const { dataDirectory, contentDirectory, webDirectory, port, create = false, startOver = false, now = Date.now, idleMs = IDLE_MS } = options;
  const log = neverFailing(options.log ?? console.error);
  const published = options.publicAddress === undefined ? [] : [publicOrigin(options.publicAddress)];
  checkSecond(options);
  if (create) mkdirSync(dataDirectory, { recursive: true });
  if (!existsSync(dataDirectory)) throw new StorageError("missing-database", `${dataDirectory} does not exist.`);
  const release = holdData(dataDirectory);
  const undo: (() => void | Promise<void>)[] = [release];
  const undoAll = async () => { for (const step of undo.splice(0).reverse()) await step(); };
  try {
    const folders = { dataDirectory, contentDirectory, now };
    const study = create ? createStudy({ ...folders, startOver }) : openStudy(folders);
    undo.push(() => study.close());

    const { second, recoverCommand, outsideFile } = options;
    const copies = await DailyCopies.start({
      dataDirectory, now, log, ...(second === undefined ? {} : { second }), ...(recoverCommand === undefined ? {} : { recoverCommand }),
      ...(outsideFile === undefined ? {} : { outsideFile }),
    });
    undo.push(() => copies.stop());

    const content = await study.content.refresh();
    const tutor = new TutorDesk({ study, settings: options.tutor, now, log });
    let own: string[] = [];
    const app = createApp({ study, tutor, copies, origins: () => [...own, ...published], webDirectory, idleMs, log });
    const server = createAdaptorServer({ fetch: app.fetch, serverOptions: { requestTimeout: REQUEST_MS, headersTimeout: REQUEST_MS } });
    if (!("closeAllConnections" in server)) throw new Error("The server is not an HTTP/1 server.");
    // Also for a client that asks and never reads the answer.
    server.setTimeout(idleMs);
    const listening = await listen(server, port);
    // As browsers write them, without the port when it is the one of http.
    own = [`http://127.0.0.1:${listening}`, `http://localhost:${listening}`].map((address) => new URL(address).origin);

    let stopped: Promise<void> | undefined;
    // Both at once: the server waits for the answer that the tutor is cancelling.
    const stop = () => (stopped ??= Promise.all([close(server), tutor.close()]).then(() => undefined).finally(undoAll));
    return { study, server, url: `http://127.0.0.1:${listening}`, content, backups: () => copies.state(), stop };
  } catch (error) {
    await undoAll();
    throw error;
  }
}

async function listen(server: Server, port: number): Promise<number> {
  server.listen(port, "127.0.0.1");
  try {
    await once(server, "listening");
  } catch (cause) {
    if (!(cause instanceof Error && "code" in cause && cause.code === "EADDRINUSE")) throw cause;
    throw new Error(`Port ${port} is in use by another program. Stop it, or choose another port.`, { cause });
  }
  const address = server.address();
  if (typeof address !== "object" || address === null) throw new Error("The server did not get a port.");
  return address.port;
}

async function close(server: Server): Promise<void> {
  const closed = once(server, "close");
  server.close();
  const impatience = setTimeout(() => server.closeAllConnections(), STOP_MS);
  await closed;
  clearTimeout(impatience);
}

/** One exact public name with https. Anything else, such as a pattern or a path, is refused instead of never matching. */
function publicOrigin(text: string): string {
  const url = URL.canParse(text) ? new URL(text) : undefined;
  // Two or more parts with letters, numbers and hyphens. The last one begins with a letter, which leaves out addresses with numbers.
  const isPublicName = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(url?.hostname ?? "");
  if (url?.protocol !== "https:" || !isPublicName || url.hostname.endsWith(".localhost") || url.href !== `${url.origin}/`) {
    throw new TypeError(`"${text}" is not a public address such as https://name.example.ts.net:8443.`);
  }
  return url.origin;
}

function neverFailing(log: (line: string) => void): (line: string) => void {
  return (line) => {
    try {
      log(line);
    } catch (error) {
      console.error(`The log failed: ${error instanceof Error ? error.message : String(error)}\n${line}`);
    }
  };
}
