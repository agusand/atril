import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { connect } from "node:net";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it } from "node:test";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { makeBackups } from "../src/index.ts";
import {
  aheadOf, backupsAnswer, historyAnswer, progressAnswer, recordAnswer, suggestionsAnswer, writingsAnswer, type BackupsAnswer,
} from "../src/protocol.ts";
import { base, changeId, changes, contentOf, RECEIVED, stamp, task } from "./fixtures.ts";
import { failure, served } from "./served.ts";

describe("the study through the API", () => {
  it("gives what was recorded, written and suggested, and the history by pages", async (t) => {
    const { get, post, service, write } = await served(t);
    const contentFingerprint = service.study.content.fingerprint();
    const writing = {
      field: "writing", reference: "activity:physics.read", writing: "00000000-0000-4000-9000-000000000001", basedOn: null, value: { kind: "doubt", text: "¿Por qué?", resolved: false },
    };
    const sent = { ...stamp(1), contentFingerprint, ...task("physics.read", "completed") };
    const first = await post("/api/1/changes", sent);
    assert.equal(first.status, 201);
    const stored = recordAnswer.parse(await first.json());
    assert.ok(stored.applied && stored.change.seq === 1);
    const again = await post("/api/1/changes", sent);
    assert.equal(again.status, 200);
    assert.deepEqual(recordAnswer.parse(await again.json()), { ...stored, applied: false });
    assert.equal((await post("/api/1/changes", { ...stamp(2), ...writing })).status, 201);

    const progress = progressAnswer.parse(await (await get("/api/1/programs/physics/progress")).json());
    assert.deepEqual(progress.activities, [{ reference: "activity:physics.read", value: { status: "completed" }, carriedFrom: [] }]);
    const writings = async () => writingsAnswer.parse(await (await get("/api/1/writings?about=activity:physics.read")).json()).writings;
    const { basedOn: _new, ...current } = writing;
    assert.deepEqual(await writings(), [{ ...current, shownAt: writing.reference, occurredAt: stamp(2).occurredAt, changeId: changeId(2), apartFrom: null, utcOffset: null, askedAs: [] }]);
    await failure(await get("/api/1/writings?about=activity:other"), 404, "unknown-reference");
    await failure(await get("/api/1/writings"), 400, "invalid-request");
    await failure(await get("/api/1/programs/other/progress"), 404, "unknown-program");

    const undone = await post("/api/1/undos", { ...stamp(3), undoes: changeId(2) });
    assert.equal(undone.status, 201);
    assert.deepEqual(await writings(), []);
    const seqs = async (query: string) => historyAnswer.parse(await (await get(`/api/1/history${query}`)).json()).changes.map(({ seq }) => seq);
    assert.deepEqual([await seqs(""), await seqs("?before=3&limit=1"), await seqs("?reference=concept:force")], [[3, 2, 1], [2], []]);
    for (const query of ["?limit=0", "?limit=501", "?limit=x", "?before=-1", "?reference=force", "?other=1"]) {
      await failure(await get(`/api/1/history${query}`), 400, "invalid-request");
    }

    write({
      "programs/physics/program.yaml": contentOf.program("physics", ["physics.new"]), "programs/physics/read.yaml": contentOf.activity("physics.new"),
      "changes.yaml": changes({ from: "activity:physics.read", to: [["activity:physics.new", "partial"]] }),
    });
    await service.study.content.refresh();
    const { suggestions } = suggestionsAnswer.parse(await (await get("/api/1/suggestions")).json());
    assert.deepEqual(suggestions, [{
      field: "activity", reference: "activity:physics.read", value: { status: "completed" }, reason: "not-equivalent",
      successors: [{ reference: "activity:physics.new", equivalence: "partial" }],
    }]);
  });

  it("says how the copies are, where, that there is no second folder, and how to put one back", async (t) => {
    const { get, dataDirectory } = await served(t);
    const { recoverCommand, ...state } = backupsAnswer.parse(await (await get("/api/1/backups")).json());
    assert.match(recoverCommand, /^node ".*cli\.ts" recover --data ".*data"$/);
    assert.deepEqual(state, {
      main: { folder: join(dataDirectory, "backups"), last: null, copies: 0, sameVolume: true, failure: null, notDeleted: 0, apart: 0, ahead: null, newer: [] }, second: null,
      lastTry: new Date(RECEIVED).toISOString(), outside: null,
    });
  });

  it("warns that an older study took the place of the last one, until it is told that it is known (R1)", async (t) => {
    const { get, post, service, dataDirectory } = await served(t);
    const now = async () => backupsAnswer.parse(await (await get("/api/1/backups")).json()).main.ahead;
    for (const number of [1, 2, 3]) assert.equal((await post("/api/1/changes", { ...stamp(number), ...task("physics.read", "completed") })).status, 201);
    makeBackups({ dataDirectory, now: () => RECEIVED });
    const database = new DatabaseSync(join(dataDirectory, "personal.db"));
    database.exec("PRAGMA foreign_keys = OFF; DELETE FROM change WHERE seq > 1; UPDATE current_state SET source = 1");
    database.close();
    assert.equal((await post("/api/1/changes", { ...stamp(4), ...task("physics.read", "pending") })).status, 201);
    const ahead = await now();
    assert.deepEqual([ahead?.changes, ahead?.missing, ahead?.later], [3, 2, 1]);

    await failure(await post("/api/1/backups/known", { branch: "x" }), 400, "invalid-request");
    await failure(await post("/api/1/backups/known", { branch: "0".repeat(64) }), 404, "unknown-branch");
    assert.deepEqual(await now(), ahead);
    for (let time = 0; time < 2; time += 1) {
      const answer = await post("/api/1/backups/known", { branch: ahead?.branch });
      assert.equal(answer.status, 200);
      const { main } = backupsAnswer.parse(await answer.json());
      assert.deepEqual([main.ahead, main.apart], [null, 1]);
    }
    assert.equal(await now(), null);
    assert.equal(service.study.history().length, 2);
  });
});

describe("a change that is not accepted", () => {
  const change = { ...stamp(1), ...task("physics.read", "completed") };
  const text = {
    field: "writing", reference: "activity:physics.read", writing: "00000000-0000-4000-9000-000000000001", basedOn: null, value: { kind: "doubt", text: "escrito", resolved: false },
  };
  const cases: { name: string; body: unknown; status: number; code: string; path?: string; headers?: Record<string, string> }[] = [
    { name: "is not JSON", body: "{", status: 400, code: "invalid-request" },
    { name: "has bytes that are not UTF-8", body: Buffer.from(JSON.stringify({ ...change, ...text }).replace("escrito", "\xff"), "latin1"), status: 400, code: "invalid-request" },
    { name: "is not a change", body: { ...change, field: "mood" }, status: 400, code: "invalid-request" },
    { name: "is about something unknown", body: { ...change, reference: "activity:other" }, status: 404, code: "unknown-reference" },
    { name: "undoes something unknown", path: "/api/1/undos", body: { ...stamp(1), undoes: changeId(9) }, status: 404, code: "unknown-change" },
    { name: "has an impossible time", body: { ...change, occurredAt: 0 }, status: 422, code: "implausible-time" },
    { name: "is not sent as JSON", body: JSON.stringify(change), headers: { "content-type": "text/plain" }, status: 415, code: "not-json" },
    { name: "is too large", body: { ...change, value: "x".repeat(300_000) }, status: 413, code: "too-large" },
  ];
  for (const { name, body, status, code, path = "/api/1/changes", headers } of cases) {
    it(`because it ${name}, gets a reason and stores nothing`, async (t) => {
      const { post, service } = await served(t);
      await failure(await post(path, body, headers), status, code);
      assert.deepEqual(service.study.history(), []);
    });
  }

  it("because its identifier is of another one, says so", async (t) => {
    const { post } = await served(t);
    await post("/api/1/changes", change);
    await failure(await post("/api/1/changes", { ...change, occurredAt: RECEIVED }), 409, "change-id-reused");
  });

  it("because a row is damaged, does not put what the learner wrote in the log (M1)", async (t) => {
    const { get, post, log, dataDirectory } = await served(t);
    await post("/api/1/changes", {
      ...stamp(1), field: "writing", reference: "activity:physics.read", writing: "00000000-0000-4000-9000-000000000001", basedOn: null,
      value: { kind: "doubt", text: "secreto", resolved: false },
    });
    const database = new DatabaseSync(join(dataDirectory, "personal.db"));
    database.exec("UPDATE current_state SET value = 'secreto' || value");
    database.close();
    await failure(await get("/api/1/writings?about=activity:physics.read"), 500, "internal");
    assert.match(log.join("\n"), /personal\.db/);
    assert.doesNotMatch(log.join("\n"), /secreto/);
  });

  it("because it comes from another site, is not stored", async (t) => {
    const { post, service } = await served(t);
    for (const headers of [{ origin: "https://evil.example" }, { "sec-fetch-site": "cross-site" }]) {
      await failure(await post("/api/1/changes", change, headers), 403, "wrong-origin");
    }
    assert.deepEqual(service.study.history(), []);
    assert.equal((await post("/api/1/changes", change, { origin: new URL(service.url).origin })).status, 201);
  });

  it("because the data is busy, can be sent again as it was, and is stored once", async (t) => {
    const { post, service, dataDirectory } = await served(t);
    const other = new DatabaseSync(join(dataDirectory, "personal.db"));
    other.exec("BEGIN IMMEDIATE");
    await failure(await post("/api/1/changes", change), 503, "locked");
    other.exec("ROLLBACK");
    other.close();
    assert.deepEqual(service.study.history(), []);
    const answers = [await post("/api/1/changes", change), await post("/api/1/changes", change)];
    assert.deepEqual(answers.map(({ status }) => status), [201, 200]);
    assert.equal(service.study.history().length, 1);
  });
});

describe("a client that asks and never reads", () => {
  it("is disconnected, and the others are answered meanwhile (M4)", async (t) => {
    const { service, get } = await served(t, base, { idleMs: 300 });
    const long = { kind: "doubt", text: "x".repeat(20_000), resolved: false };
    for (let number = 1; number <= 400; number += 1) {
      const text = { field: "writing", reference: "activity:physics.read", writing: "00000000-0000-4000-9000-000000000001", basedOn: number === 1 ? null : changeId(number - 1), value: long };
      assert.ok(service.study.record({ ...stamp(number), ...text }).ok);
    }
    const { port, host } = new URL(service.url);
    const client = connect(Number(port), "127.0.0.1");
    client.on("error", () => undefined).pause();
    // Several answers, because the system keeps some megabytes that nobody read.
    client.write(`GET /api/1/history?limit=500 HTTP/1.1\r\nHost: ${host}\r\n\r\n`.repeat(3));
    const connections = () => new Promise<number>((resolve, reject) => service.server.getConnections((error, count) => (error ? reject(error) : resolve(count))));
    while (await connections() === 0) await setTimeout(5);
    assert.equal((await get("/api/1/content", { connection: "close" })).status, 200);
    while (await connections() > 0) await setTimeout(20);
    client.destroy();
  });
});

describe("the protocol", () => {
  it("does not try to make code in a browser, which the pages forbid, and does not change how the service works", () => {
    const check = `let made = 0;
      globalThis.Function = new Proxy(Function, { construct(target, given) { made += 1; return Reflect.construct(target, given); } });
      const { changeRequest } = await import("server/protocol");
      changeRequest.safeParse({ field: "activity" });
      console.log(made > 0);`;
    const triesIn = (...conditions: string[]) => spawnSync(process.execPath, [...conditions, "--input-type=module", "-e", check], {
      encoding: "utf8", cwd: fileURLToPath(new URL("..", import.meta.url)),
    }).stdout.trim();
    assert.deepEqual([triesIn("--conditions=browser"), triesIn()], ["false", "true"]);
  });

  it("speaks of the copy that recovering would choose when both folders have one ahead", () => {
    const folder = { folder: "", last: null, copies: 1, sameVolume: false, failure: null, notDeleted: 0, apart: 1, newer: [] };
    const ahead = (later: number, missing: number) => ({ ...folder, ahead: { file: `${later}-${missing}`, time: "", changes: 9, later, missing, branch: "" } });
    const none = { ...folder, ahead: null };
    const chosen = (main: BackupsAnswer["main"], second: BackupsAnswer["second"]) => aheadOf({ main, second })?.file;
    assert.equal(chosen(ahead(1, 9), ahead(0, 2)), "0-2");
    assert.equal(chosen(ahead(1, 2), ahead(1, 9)), "1-9");
    assert.deepEqual([chosen(none, ahead(1, 1)), chosen(ahead(1, 1), null)], ["1-1", "1-1"]);
    assert.equal(aheadOf({ main: none, second: null }), null);
  });

  it("can be imported by a browser, without modules of Node", () => {
    const check = `import { registerHooks } from "node:module";
      registerHooks({ resolve(name, context, next) {
        const found = next(name, context);
        if (found.url.startsWith("node:")) throw new Error(name + " from " + context.parentURL);
        return found;
      } });
      const { changeRequest } = await import("server/protocol");
      console.log(changeRequest.safeParse({}).success);`;
    for (const conditions of [[], ["--conditions=browser"]]) {
      const { stdout, stderr } = spawnSync(process.execPath, [...conditions, "--input-type=module", "-e", check], { encoding: "utf8", cwd: fileURLToPath(new URL("..", import.meta.url)) });
      assert.equal(stdout.trim(), "false", stderr);
    }
  });
});

