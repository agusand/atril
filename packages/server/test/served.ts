import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { request as plainRequest } from "node:http";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { startService, type Service, type ServiceOptions } from "../src/index.ts";
import { errorAnswer } from "../src/protocol.ts";
import { base, workspace, type Files, type Workspace } from "./fixtures.ts";

export interface Served extends Workspace {
  service: Service;
  log: string[];
  get: (path: string, headers?: Record<string, string>) => Promise<Response>;
  post: (path: string, body: unknown, headers?: Record<string, string>) => Promise<Response>;
}

/** A service on a free port, with a small application already built. */
export async function served(t: TestContext, files: Files = base, more: Partial<ServiceOptions> | ((place: Workspace) => Partial<ServiceOptions>) = {}): Promise<Served> {
  const place = workspace(t, files);
  const webDirectory = join(place.dataDirectory, "..", "web");
  mkdirSync(join(webDirectory, "assets"), { recursive: true });
  writeFileSync(join(webDirectory, "index.html"), "<!doctype html><title>Atril</title>");
  writeFileSync(join(webDirectory, "assets", "app-1a2b.js"), "export {};");
  const log: string[] = [];
  const options = typeof more === "function" ? more(place) : more;
  const service = await startService({
    dataDirectory: place.dataDirectory, contentDirectory: place.contentDirectory, webDirectory, port: 0, create: true, now: () => place.clock.now,
    log: (line) => log.push(line), ...options,
  });
  place.beforeDeleting(() => service.stop());
  const get: Served["get"] = (path, headers = {}) => fetch(new URL(path, service.url), { headers });
  const post: Served["post"] = (path, body, headers = {}) => fetch(new URL(path, service.url), {
    method: "POST", headers: { "content-type": "application/json", ...headers }, body: typeof body === "string" || body instanceof Uint8Array ? body : JSON.stringify(body),
  });
  return { ...place, service, log, get, post };
}

export async function failure(response: Response, status: number, code: string): Promise<string> {
  assert.equal(response.status, status);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
  const { error } = errorAnswer.parse(await response.json());
  assert.equal(error.code, code);
  return error.message;
}

/** `fetch` does not let one choose these headers. */
export function raw(service: Service, path: string, headers: Record<string, string>): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    plainRequest(new URL(path, service.url), { headers }, (response) => {
      let body = "";
      response.setEncoding("utf8").on("data", (chunk: string) => { body += chunk; }).on("end", () => resolve({ status: response.statusCode ?? 0, body }));
    }).on("error", reject).end();
  });
}
