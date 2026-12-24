import assert from "node:assert/strict";
import { once } from "node:events";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { connect, createServer } from "node:net";
import { networkInterfaces } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { holdCopies } from "../src/data-lock.ts";
import { startService } from "../src/index.ts";
import { day } from "./copies.ts";
import { record, task, workspace, type Workspace } from "./fixtures.ts";

const copiesFolder = ({ dataDirectory }: Workspace) => {
  const folder = join(dataDirectory, "backups");
  mkdirSync(folder, { recursive: true });
  return folder;
};

describe("the service", { timeout: 60_000 }, () => {
  const options = ({ dataDirectory, contentDirectory, clock }: Workspace) =>
    ({ dataDirectory, contentDirectory, webDirectory: "none", port: 0, now: () => clock.now, log: () => undefined });

  it("refuses a second one on the same data, or a port in use, and leaves nothing open", async (t) => {
    const place = workspace(t);
    const service = await startService({ ...options(place), create: true });
    await assert.rejects(startService(options(place)), { name: "StorageError", code: "in-use" });
    await service.stop();
    await service.stop();

    const other = createServer().listen(0, "127.0.0.1");
    await once(other, "listening");
    const address = other.address();
    assert.ok(typeof address === "object" && address !== null);
    await assert.rejects(startService({ ...options(place), port: address.port }), { message: new RegExp(`${address.port}.*in use`) });
    other.close();
    await (await startService(options(place))).stop();
  });

  it("listens only on this computer", async (t) => {
    const place = workspace(t);
    const service = await startService({ ...options(place), create: true });
    place.beforeDeleting(() => service.stop());
    const { port } = new URL(service.url);
    const others = Object.values(networkInterfaces()).flat().filter((found) => found?.family === "IPv4" && !found.internal);
    for (const other of others) await assert.rejects(once(connect(Number(port), other?.address), "connect"), { code: /ECONNREFUSED|ETIMEDOUT/ });
  });

  it("goes on answering while a copy is made, and stops well in the middle of one", async (t) => {
    t.mock.timers.enable({ apis: ["setInterval"] });
    const place = workspace(t);
    const service = await startService({ ...options(place), create: true });
    record(service.study, 1, task("physics.read", "completed"));
    const release = holdCopies(copiesFolder(place));
    place.clock.now += day;
    t.mock.timers.tick(day / 24);
    // The copy waits up to 2 seconds for the folder. The service does not wait with it.
    let answers = 0;
    while (service.backups().main.failure === null && answers < 50) {
      assert.equal((await fetch(`${service.url}/api/1/content`)).status, 200);
      answers += 1;
    }
    assert.equal(answers, 50);
    await service.stop();
    release();
    assert.deepEqual(readdirSync(copiesFolder(place)), ["copying.lock"]);
    await (await startService(options(place))).stop();
  });

  it("goes on when a daily copy and the log fail (G1)", async (t) => {
    t.mock.timers.enable({ apis: ["setInterval"] });
    const errors = t.mock.method(console, "error", () => undefined);
    const place = workspace(t);
    const service = await startService({ ...options(place), create: true, log: () => { throw new Error("EPERM"); } });
    place.beforeDeleting(() => service.stop());
    record(service.study, 1, task("physics.read", "completed"));
    writeFileSync(join(place.dataDirectory, "backups"), "not a folder");
    place.clock.now += day;
    t.mock.timers.tick(day / 24);
    while (service.backups().main.failure === null) assert.equal((await fetch(`${service.url}/api/1/content`)).status, 200);
    assert.equal(service.backups().main.failure, "copy-failed");
    assert.ok(errors.mock.calls.some(({ arguments: [line] }) => /EPERM[^]*The copy failed/.test(String(line))));
  });

  it("refuses a second folder that is not another place", async (t) => {
    const place = workspace(t);
    const second = join(place.dataDirectory, "backups");
    await assert.rejects(startService({ ...options(place), create: true, second }), { code: "same-folder" });
    assert.ok(!existsSync(join(place.dataDirectory, "personal.db")));
  });

  it("does not start with a damaged database, and touches neither it nor its copies", async (t) => {
    const place = workspace(t);
    const first = await startService({ ...options(place), create: true });
    record(first.study, 1, task("physics.read", "completed"));
    await first.stop();
    const personal = join(place.dataDirectory, "personal.db");
    const bytes = readFileSync(personal);
    writeFileSync(personal, bytes.fill(0, 4096 * 2, 4096 * 4));
    await assert.rejects(startService(options(place)), { name: "StorageError", code: "damaged" });
    assert.deepEqual(readFileSync(personal), bytes);
    assert.ok(!existsSync(join(place.dataDirectory, "backups")));
  });
});
