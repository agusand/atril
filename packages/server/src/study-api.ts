import type { Context, Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { z } from "zod";
import { fail, unknownProgram, type Status } from "./answers.ts";
import type { DailyCopies } from "./daily-copies.ts";
import type { RecordResult, RefusalCode } from "./personal-store.ts";
import {
  backupsAnswer, historyAnswer, historyQuery, keepRequest, progressAnswer, recordAnswer, studyAnswer, suggestionsAnswer, summaryAnswer, summaryQuery,
  textsAnswer, textsQuery, writingsAnswer, writingsQuery,
} from "./protocol.ts";
import type { Study } from "./study.ts";

/** A text of 20,000 characters fits even if each one is written as an escape. */
const MOST_BYTES = 256 * 1024;

const statusOf: Readonly<Record<RefusalCode, Status>> = {
  "invalid-request": 400, "unknown-reference": 404, "unknown-successor": 404, "unknown-change": 404, "nothing-recorded": 409, "already-recorded": 409,
  superseded: 409, "changed-later": 409, "change-id-reused": 409, "writing-id-reused": 409, "implausible-time": 422, "content-unavailable": 503,
};

/** Adds what a client can ask and say about the study and its copies. */
export function addStudyRoutes(api: Hono, study: Study, copies: Pick<DailyCopies, "state" | "keep">): void {
  const { content } = study;
  // It is always read first. If the content changes in between, the client sends an old one, which is the safe side.
  const contentFingerprint = () => content.fingerprint() ?? null;

  api.post("*", async (c, next) => {
    if (/^application\/json(?:;|$)/i.test(c.req.header("content-type") ?? "")) return next();
    return fail(c, 415, "not-json", "Send the change as application/json.");
  }, bodyLimit({ maxSize: MOST_BYTES, onError: (c) => fail(c, 413, "too-large", `A change has at most ${MOST_BYTES} bytes.`) }));

  api.get("/programs/:program/progress", (c) => {
    const fingerprint = contentFingerprint();
    const progress = study.progressOf(c.req.param("program"));
    return progress === undefined ? unknownProgram(c) : c.json(progressAnswer.parse({ contentFingerprint: fingerprint, ...progress }));
  });
  api.get("/programs/:program/study", (c) => {
    const fingerprint = contentFingerprint();
    const all = study.studyOf(c.req.param("program"));
    return all === undefined ? unknownProgram(c) : c.json(studyAnswer.parse({ contentFingerprint: fingerprint, ...all }));
  });
  api.get("/writings", (c) => {
    const query = writingsQuery.safeParse(c.req.query());
    if (!query.success) return invalid(c, query.error);
    const { about } = query.data;
    if (!content.isDefined(about)) return fail(c, 404, "unknown-reference", "The content does not have it.");
    return c.json(writingsAnswer.parse({ contentFingerprint: contentFingerprint(), writings: study.writings(about) }));
  });
  api.get("/texts", (c) => {
    const query = textsQuery.safeParse(c.req.query());
    if (!query.success) return invalid(c, query.error);
    const fingerprint = contentFingerprint();
    const page = study.texts(query.data);
    return page === undefined ? unknownProgram(c) : c.json(textsAnswer.parse({ contentFingerprint: fingerprint, ...page }));
  });
  api.get("/summary", (c) => {
    const query = summaryQuery.safeParse(c.req.query());
    if (!query.success) return invalid(c, query.error);
    const fingerprint = contentFingerprint();
    return c.json(summaryAnswer.parse({ contentFingerprint: fingerprint, ...study.summary(query.data.since) }));
  });
  api.get("/suggestions", (c) =>
    c.json(suggestionsAnswer.parse({ contentFingerprint: contentFingerprint(), suggestions: study.suggestions() })));
  api.get("/history", (c) => {
    const query = historyQuery.safeParse(c.req.query());
    if (!query.success) return invalid(c, query.error);
    const { reference, before, limit } = query.data;
    const changes = study.history({ limit, ...(reference === undefined ? {} : { reference }), ...(before === undefined ? {} : { before }) });
    return c.json(historyAnswer.parse({ changes }));
  });
  api.get("/backups", (c) => c.json(backupsAnswer.parse(copies.state())));
  api.post("/changes", async (c) => answerChange(c, study.record(await bodyOf(c))));
  api.post("/undos", async (c) => answerChange(c, study.undo(await bodyOf(c))));
  api.post("/backups/known", async (c) => {
    const request = keepRequest.safeParse(await bodyOf(c));
    if (!request.success) return invalid(c, request.error);
    if (!copies.keep(request.data.branch)) return fail(c, 404, "unknown-branch", "No copy has those changes, or the study has them already.");
    return c.json(backupsAnswer.parse(copies.state()));
  });
}

function answerChange(c: Context, result: RecordResult): Response {
  if (!result.ok) return fail(c, statusOf[result.refusal.code], result.refusal.code, result.refusal.message);
  const { applied, change } = result;
  return c.json(recordAnswer.parse({ applied, change }), applied ? 201 : 200);
}

/** Undefined when it is not JSON in UTF-8, which is refused like any other thing that is not a change. */
async function bodyOf(c: Context): Promise<unknown> {
  try {
    // By default, bytes that are not UTF-8 would be replaced in silence, and that would be stored.
    const body: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await c.req.arrayBuffer()));
    return body;
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) return undefined;
    throw error;
  }
}

function invalid(c: Context, error: z.ZodError): Response {
  return fail(c, 400, "invalid-request", error.issues.map(({ path, message }) => [...path, message].join(": ")).join("; "));
}
