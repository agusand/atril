import type { Context } from "hono";
import { errorAnswer } from "./protocol.ts";

export type Status = 400 | 403 | 404 | 409 | 413 | 415 | 422 | 500 | 503 | 507;

/** Every failure is said in the same way. */
export function fail(c: Context, status: Status, code: string, message: string): Response {
  return c.json(errorAnswer.parse({ error: { code, message } }), status);
}

export function unknownProgram(c: Context): Response {
  return fail(c, 404, "unknown-program", "The content does not have that program.");
}
