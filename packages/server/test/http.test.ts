import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contentAnswer, errorAnswer, programAnswer } from "../src/protocol.ts";
import { base, contentOf } from "./fixtures.ts";
import { failure, raw, served } from "./served.ts";

describe("reading through the API", () => {
  it("gives the content in use, and a program with its route and titles in order of study", async (t) => {
    const { get } = await served(t, {
      ...base,
      "programs/physics/program.yaml": {
        ...contentOf.program("physics", []), description: "D.",
        route: { stages: [
          { id: "start", title: "Start", steps: [{ activity: "physics.read", optional: true, note: "First." }] }, { id: "later", title: "Later", purpose: "P.", optional: true },
        ] },
        alternativeRoutes: [{ id: "short", title: "Short", stages: [{ id: "only", title: "Only", steps: [{ activity: "physics.read" }] }] }],
        areas: [{ id: "top", title: "Top", level: "Subject", areas: [{ id: "in", title: "In", activities: ["physics.read"] }] }],
      },
    });
    const { contentFingerprint, programs } = contentAnswer.parse(await (await get("/api/1/content")).json());
    assert.match(contentFingerprint ?? "", /^[0-9a-f]{64}$/);
    assert.deepEqual(programs, [{ id: "physics", version: "0.1.0", title: "physics", description: "D." }]);

    const response = await get("/api/1/programs/physics");
    assert.equal(response.headers.get("cache-control"), "no-store");
    const resources = [{ edition: "edition:book/first", parts: ["part:book/first/ch1"], role: "core", note: null }];
    const step = { activity: "activity:physics.read", optional: false, note: null, skipIf: null, resources };
    const rest = { summary: null, whyHere: null, destination: false, isPlanned: false, phases: [], resources: [] };
    assert.deepEqual(programAnswer.parse(await response.json()), { contentFingerprint, program: {
      id: "physics", version: "0.1.0", title: "physics", description: "D.",
      stages: [
        { id: "start", title: "Start", purpose: null, optional: false, ...rest, steps: [{ ...step, optional: true, note: "First." }] },
        { id: "later", title: "Later", purpose: "P.", optional: true, ...rest, isPlanned: true, steps: [] },
      ],
      alternativeRoutes: [{ id: "short", title: "Short", useWhen: null, stages: [{ id: "only", title: "Only", purpose: null, optional: false, ...rest, steps: [step] }] }],
      areas: [{ id: "top", title: "Top", level: "Subject", activities: [], areas: [{ id: "in", title: "In", level: null, activities: ["activity:physics.read"], areas: [] }] }],
      titles: [
        { reference: "activity:physics.read", title: "physics.read" }, { reference: "edition:book/first", title: "Book (first)" },
        { reference: "part:book/first/ch1", title: "Book (first): One" }, { reference: "part:book/first/ch1-s1", title: "Book (first): ch1-s1" },
        { reference: "concept:force", title: "Force" },
      ],
    } });
    await failure(await get("/api/1/programs/other"), 404, "unknown-program");
    await failure(await get("/api/1/other"), 404, "not-found");
  });
});

describe("who can ask", () => {
  it("is refused with the name of another host, for the page and for the API", async (t) => {
    const { service } = await served(t);
    const { port } = new URL(service.url);
    for (const path of ["/", "/api/1/content"]) {
      for (const host of [`evil.example:${port}`, "127.0.0.1", `localhost.:${port}`]) {
        const { status, body } = await raw(service, path, { host });
        assert.equal(status, 403, host);
        assert.equal(errorAnswer.parse(JSON.parse(body)).error.code, "wrong-host");
      }
      assert.equal((await raw(service, path, { host: `127.0.0.1:${port}.evil.example` })).status, 400);
      for (const host of [`127.0.0.1:${port}`, `LOCALHOST:${port}`]) assert.equal((await raw(service, path, { host, accept: "text/html" })).status, 200, host);
    }
  });

  it("is refused from another site, even to read", async (t) => {
    const { get, service } = await served(t);
    const own = new URL(service.url).origin;
    const foreign: Record<string, string>[] = [
      { origin: "https://evil.example" }, { origin: "null" }, { origin: "http://127.0.0.1:1" }, { origin: own.replace("http:", "https:") },
      { "sec-fetch-site": "cross-site" }, { "sec-fetch-site": "same-site" },
    ];
    for (const headers of foreign) await failure(await get("/api/1/content", headers), 403, "wrong-origin");
    const preflight = await fetch(new URL("/api/1/content", service.url), { method: "OPTIONS", headers: { origin: "https://evil.example" } });
    await failure(preflight, 403, "wrong-origin");
    assert.equal((await get("/api/1/content", { origin: own, "sec-fetch-site": "same-origin" })).status, 200);
  });

  it("is its own page also in the port of http, which browsers leave out of the origin", async (t) => {
    const found = await served(t, base, { port: 80 }).catch((error: unknown) => {
      if (error instanceof Error && /in use|EACCES/.test(error.message)) return undefined;
      throw error;
    });
    if (found === undefined) return t.skip("the port 80 of this computer cannot be used");
    for (const origin of ["http://127.0.0.1", "http://localhost"]) assert.equal((await found.get("/api/1/content", { origin })).status, 200, origin);
    await failure(await found.get("/api/1/content", { origin: "https://127.0.0.1" }), 403, "wrong-origin");
  });

  it("can use the one public address that was given when starting, and no other", async (t) => {
    const host = "atril.example.ts.net:8443";
    const { service } = await served(t, base, { publicAddress: `https://${host}/` });
    const own = new URL(service.url).host;
    const ask = async (headers: Record<string, string>) => (await raw(service, "/api/1/content", headers)).status;
    for (const allowed of [{ host, origin: `https://${host}` }, { host }, { host: own }, { host: own, origin: `http://${own}` }]) assert.equal(await ask(allowed), 200);
    for (const other of ["atril.example.ts.net", "atril.example.ts.net:443", "other.example.ts.net:8443", "a.atril.example.ts.net:8443", "example.ts.net:8443"]) {
      assert.equal(await ask({ host: other }), 403, other);
      assert.equal(await ask({ host, origin: `https://${other}` }), 403, other);
    }
    assert.equal(await ask({ host, origin: `http://${host}` }), 403);
    assert.equal((await raw((await served(t)).service, "/api/1/content", { host })).status, 403);
  });

  for (const publicAddress of ["atril.example", "https://*.example.ts.net", "*", "http://atril.example", "https://atril.example/path", "",
    "https://..", "https://localhost", "https://a.localhost", "https://atril.example.", "https://atril", "https://10.0.0.1", "https://[::1]", "https://-a.example"]) {
    it(`cannot use "${publicAddress}" as its public address`, async (t) => {
      const start = served(t, base, { publicAddress });
      await assert.rejects(start, { name: "TypeError", message: /public address/ });
    });
  }
});

describe("a failure of the service", () => {
  it("is said although the log fails too, and the service goes on (G1)", async (t) => {
    const { get, service } = await served(t, base, { log: () => { throw new Error("EPERM"); } });
    const errors = t.mock.method(console, "error", () => undefined);
    service.study.close();
    await failure(await get("/api/1/programs/physics"), 500, "internal");
    assert.match(String(errors.mock.calls[0]?.arguments[0]), /EPERM[^]*finalized|not open/);
    await failure(await get("/api/1/other"), 404, "not-found");
  });

  it("does not say where the data is, and the log does", async (t) => {
    const { get, service, log } = await served(t);
    service.study.close();
    const message = await failure(await get("/api/1/programs/physics"), 500, "internal");
    assert.doesNotMatch(message, /[\\/]|\.db|not open/);
    assert.match(log.join("\n"), /not open|finalized/);
  });
});

describe("the application", () => {
  it("is served with its files, and its page answers every address that a person can open", async (t) => {
    const { get } = await served(t);
    const page = { accept: "text/html,*/*" };
    for (const path of ["/", "/estudio/variational.hamilton-principle", "/estudio/variational.hamilton-principle/retomar"]) {
      const response = await get(path, page);
      assert.equal(response.status, 200, path);
      assert.match(await response.text(), /Atril/);
      assert.equal(response.headers.get("cache-control"), "no-cache");
      assert.match(response.headers.get("content-security-policy") ?? "", /default-src 'self'.*frame-ancestors 'none'/);
      assert.equal(response.headers.get("strict-transport-security"), null);
    }
    const script = await get("/assets/app-1a2b.js");
    assert.match(script.headers.get("content-type") ?? "", /javascript/);
    assert.match(script.headers.get("cache-control") ?? "", /immutable/);
    await failure(await get("/assets/old.js", page), 404, "not-found");
    await failure(await get("/icon.svg"), 404, "not-found");
  });

  it("gives nothing from outside its folder", async (t) => {
    const { service } = await served(t);
    for (const path of ["/..%2fdata%2fpersonal.db", "/%2e%2e/data/personal.db", "/..%5cdata%5cpersonal.db", "/assets/..%2f..%2fdata/personal.db"]) {
      const { status, body } = await raw(service, path, { host: new URL(service.url).host });
      assert.equal(status, 404, path);
      assert.doesNotMatch(body, /SQLite/);
    }
  });

  it("says how to build it when it is not built, and the API still answers", async (t) => {
    const { get } = await served(t, base, { webDirectory: "no-such-folder" });
    assert.match(await failure(await get("/", { accept: "text/html" }), 503, "not-built"), /npm run build/);
    assert.equal((await get("/api/1/content")).status, 200);
  });
});
