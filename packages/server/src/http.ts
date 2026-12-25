import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono, type MiddlewareHandler } from "hono";
import { secureHeaders } from "hono/secure-headers";
import { fail, unknownProgram, type Status } from "./answers.ts";
import type { DailyCopies } from "./daily-copies.ts";
import { nameIn } from "./journal-rows.ts";
import { outlineOf } from "./outline.ts";
import { API, contentAnswer, programAnswer } from "./protocol.ts";
import { StorageError, type StorageErrorCode } from "./storage.ts";
import { addStudyRoutes } from "./study-api.ts";
import type { Study } from "./study.ts";
import { addTutorRoutes } from "./tutor-api.ts";
import type { TutorDesk } from "./tutor-desk.ts";

export interface AppOptions {
  study: Study;
  tutor: TutorDesk;
  copies: Pick<DailyCopies, "state" | "keep">;
  /** The addresses with which this service can be opened, such as `http://127.0.0.1:5287`. */
  origins: () => readonly string[];
  /** The built application. */
  webDirectory: string;
  /** How long a connection can be silent. */
  idleMs: number;
  log: (line: string) => void;
}

/** What a client is told of a failure of the storage. The original message names folders, so it goes only to the log. */
const failures: Partial<Record<StorageErrorCode, { status: Status; message: string }>> = {
  locked: { status: 503, message: "The data is busy. Nothing was stored: try again." },
  "disk-full": { status: 507, message: "The disk is full. Nothing was stored." },
  "read-only": { status: 503, message: "The data cannot be written. Nothing was stored." },
  "newer-database": { status: 503, message: "A newer version of the application changed the data. Update the service." },
};

export function createApp({ study, tutor, copies, origins, webDirectory, idleMs, log }: AppOptions): Hono {
  const app = new Hono();
  const { content } = study;
  const contentFingerprint = () => content.fingerprint() ?? null;

  app.use(secureHeaders({
    // The same name can serve other applications in other ports, and this header would speak for all of them.
    strictTransportSecurity: false,
    xFrameOptions: "DENY",
    contentSecurityPolicy: {
      defaultSrc: ["'self'"], imgSrc: ["'self'", "data:"], fontSrc: ["'self'", "data:"], objectSrc: ["'none'"], baseUri: ["'none'"],
      formAction: ["'self'"], frameAncestors: ["'none'"],
      // The formulas already rendered place their pieces with style attributes.
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  }));
  app.use(onlyKnownHosts(origins));

  const api = new Hono();
  api.use(onlyOwnPages(origins));
  api.use(async (c, next) => {
    c.header("Cache-Control", "no-store");
    await next();
  });
  api.get("/content", (c) => c.json(contentAnswer.parse({
    contentFingerprint: contentFingerprint(),
    programs: content.programs().map(({ id, version, title, description = null }) => ({ id, version, title, description })),
  })));
  api.get("/programs/:program", (c) => {
    const fingerprint = contentFingerprint();
    const program = content.program(c.req.param("program"));
    if (program === undefined) return unknownProgram(c);
    const scope = content.scopeOf(program.id).filter((reference) => !/^(?:evaluation|phase|program):/.test(reference));
    const titles = content.titlesOf(scope);
    const all = [...titles].map(([reference, title]) => ({ reference, title }));
    const named = scope.map((reference) => ({ reference, title: nameIn(all, reference) ?? reference }));
    return c.json(programAnswer.parse({ contentFingerprint: fingerprint, program: outlineOf(program, named, (id) => content.activity(id)) }));
  });
  addStudyRoutes(api, study, copies);
  // After it, because it refuses what is not JSON or is too large, also here.
  addTutorRoutes(api, study, tutor, idleMs);
  api.all("*", (c) => fail(c, 404, "not-found", "There is nothing at this address."));
  app.route(API, api);

  app.use(serveStatic({
    root: resolve(webDirectory),
    // The name of what is in `assets` changes with its content.
    onFound: (_path, c) => { c.header("Cache-Control", c.req.path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache"); },
  }));
  app.get("*", (c) => {
    // A person opens a page. A script or an image that is missing must not get one.
    const isPage = (c.req.header("accept") ?? "").includes("text/html") && !c.req.path.startsWith("/assets/");
    if (!isPage) return fail(c, 404, "not-found", "There is nothing at this address.");
    const page = readIfExists(join(webDirectory, "index.html"));
    if (page === undefined) return fail(c, 503, "not-built", "The application is not built. Run npm run build in the root of the repository, and open this again.");
    c.header("Cache-Control", "no-cache");
    return c.html(page);
  });
  app.notFound((c) => fail(c, 404, "not-found", "There is nothing at this address."));
  app.onError((error, c) => {
    log(error instanceof StorageError ? error.message : error.stack ?? error.message);
    const known = error instanceof StorageError ? failures[error.code] : undefined;
    if (known === undefined || !(error instanceof StorageError)) return fail(c, 500, "internal", "Something failed in the service. Its log says what.");
    return fail(c, known.status, error.code, known.message);
  });
  return app;
}

/** Another site can make its name lead to this computer. The browser still says which name it used. */
function onlyKnownHosts(origins: AppOptions["origins"]): MiddlewareHandler {
  return async (c, next) => {
    const host = c.req.header("host")?.toLowerCase();
    if (origins().some((origin) => new URL(origin).host === host)) return next();
    return fail(c, 403, "wrong-host", "This service does not answer to that name.");
  };
}

/** Browsers say from which site a request comes. Something that is not a browser says nothing, and can be told apart by nothing. */
function onlyOwnPages(origins: AppOptions["origins"]): MiddlewareHandler {
  return async (c, next) => {
    const origin = c.req.header("origin");
    const site = c.req.header("sec-fetch-site");
    const isOwn = (origin === undefined || origins().includes(origin)) && (site === undefined || site === "same-origin" || site === "none");
    return isOwn ? next() : fail(c, 403, "wrong-origin", "Only the pages of this application can use its data.");
  };
}

function readIfExists(file: string): string | undefined {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return undefined;
    throw error;
  }
}
