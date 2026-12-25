import type { Context } from "hono";
import type { z } from "zod";
import { errorAnswer } from "./protocol.ts";

export type Status = 400 | 403 | 404 | 409 | 413 | 415 | 422 | 500 | 503 | 507;

/** Every failure is said in the same way. */
export function fail(c: Context, status: Status, code: string, message: string): Response {
  return c.json(errorAnswer.parse({ error: { code, message } }), status);
}

export function unknownProgram(c: Context): Response {
  return fail(c, 404, "unknown-program", "The content does not have that program.");
}

/** Undefined when it is not JSON in UTF-8, which is refused like any other thing that is not a change. */
export async function bodyOf(c: Context): Promise<unknown> {
  try {
    // By default, bytes that are not UTF-8 would be replaced in silence, and that would be stored.
    const body: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await c.req.arrayBuffer()));
    return body;
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) return undefined;
    throw error;
  }
}

export function invalid(c: Context, error: z.ZodError): Response {
  return fail(c, 400, "invalid-request", error.issues.map(({ path, message }) => [...path, message].join(": ")).join("; "));
}
