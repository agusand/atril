import type { Context, Hono } from "hono";
import { bodyOf, fail, invalid, unknownProgram, type Status } from "./answers.ts";
import {
  askRequest, cancelAnswer, cancelRequest, conversationAnswer, conversationsAnswer, conversationsQuery, tutorAnswer,
  type AnswerEvent, type AskRequest,
} from "./protocol.ts";
import type { Study } from "./study.ts";
import type { TutorDesk } from "./tutor-desk.ts";

/** Any other is that the tutor is off. */
const statusOf: Readonly<Record<string, Status>> = {
  "empty-question": 400, "long-question": 400, "unknown-place": 404, busy: 409, "deleted-conversation": 409,
};

/** Adds what a client can ask the tutor, and its conversations. `idleMs` is how long a connection can be silent. */
export function addTutorRoutes(api: Hono, study: Study, desk: TutorDesk, idleMs: number): void {
  api.get("/tutor", (c) => c.json(tutorAnswer.parse(desk.state())));
  api.post("/tutor/prepare", (c) => {
    desk.prepare();
    return c.json(tutorAnswer.parse(desk.state()));
  });
  api.post("/tutor/questions", async (c) => {
    const request = askRequest.safeParse(await bodyOf(c));
    return request.success ? answerLive(c, desk, request.data, idleMs) : invalid(c, request.error);
  });
  api.post("/tutor/cancel", async (c) => {
    const request = cancelRequest.safeParse(await bodyOf(c));
    return request.success ? c.json(cancelAnswer.parse({ cancelled: desk.cancel(request.data.conversation) })) : invalid(c, request.error);
  });
  api.get("/conversations", (c) => {
    const query = conversationsQuery.safeParse(c.req.query());
    if (!query.success) return invalid(c, query.error);
    const page = study.conversations(query.data);
    return page === undefined ? unknownProgram(c) : c.json(conversationsAnswer.parse(page));
  });
  api.get("/conversations/:conversation", (c) => {
    const conversation = study.conversation(c.req.param("conversation").toLowerCase());
    if (conversation === undefined) return fail(c, 404, "unknown-conversation", "There is no such conversation, or it was deleted.");
    return c.json(conversationAnswer.parse({ conversation }));
  });
}

/** Once the question was accepted, everything that happens is an event: the status was already sent. */
async function answerLive(c: Context, desk: TutorDesk, request: AskRequest, idleMs: number): Promise<Response> {
  const { readable, writable } = new TextEncoderStream();
  const writer = writable.getWriter();
  const page = new AbortController();
  // The page was closed, or its connection was lost.
  writer.closed.catch(() => page.abort());
  const send = (line: string) => void writer.write(`${line}\n`).catch(() => undefined);
  const begun = Promise.withResolvers<undefined>();
  const say = (event: AnswerEvent) => {
    send(JSON.stringify(event));
    begun.resolve(undefined);
  };
  const ending = desk.ask(request, page.signal, say);
  const first = await Promise.race([begun.promise, ending]);
  if (first?.status === "refused") return fail(c, statusOf[first.problem.code] ?? 503, first.problem.code, first.problem.message);
  // The tutor can think for longer than a connection can be silent.
  const pulse = setInterval(() => send(""), idleMs / 3);
  void ending.then((outcome) => {
    if (outcome.status === "ended") say({ kind: "ended", answer: outcome.answer, problem: outcome.problem });
  }).finally(() => {
    clearInterval(pulse);
    return writer.close().catch(() => undefined);
  });
  return c.body(readable, 200, { "Content-Type": "application/x-ndjson; charset=utf-8" });
}
