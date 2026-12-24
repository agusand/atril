import assert from "node:assert/strict";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it } from "node:test";
import { exportStudy, restoreBackup, StorageError } from "../src/index.ts";
import { Database } from "../src/storage.ts";
import { files, studied, text } from "./copies.ts";
import { contentOf, RECEIVED, record, task } from "./fixtures.ts";

describe("the export", () => {
  it("can be read by a person, with titles, and has every change", async (t) => {
    const { study, dataDirectory } = await studied(t);
    record(study, 6, { ...text, writing: "00000000-0000-4000-9000-000000000002", value: { kind: "explanation", text: "Es estacionaria." } });
    const folder = join(dataDirectory, "..", "export");
    exportStudy({ dataDirectory, folder });
    const { "LEEME.md": guide = "", "progreso.md": progress = "", "escritos.md": writings = "", "historial.jsonl": history = "", ...others } = files(folder);
    assert.deepEqual(others, {});
    assert.match(guide, /6 cambios/);
    assert.match(guide, /`apartFrom`/);
    assert.match(progress, /## Actividades\n\n- \*\*physics\.read\*\*: completada \(2027-01-15 08:00 UTC\)\. `activity:physics\.read`/);
    assert.match(progress, /- \*\*Book \(first\): One\*\*: en curso, página 39 \(2027-01-15 08:00 UTC\)/);
    assert.doesNotMatch(progress, /Force/);
    assert.match(writings, /## physics\.read\n[^]*### Duda, 2027-01-15 08:00 UTC\n\nBook \(first\): One, página 39\.\n\n> # ¿Por qué\?\n>\n> \$x\^2\$\n/);
    assert.match(writings, /### Explicación, 2027-01-15 08:00 UTC\n\n> Es estacionaria\./);
    const changes: unknown[] = history.trimEnd().split("\n").map((line) => JSON.parse(line));
    assert.equal(changes.length, 6);
    assert.deepEqual(changes[0], {
      ...study.history().at(-1), title: "Book (first): One", occurredAt: "2027-01-15T08:00:00.001Z", receivedAt: "2027-01-15T08:01:40.000Z",
    });
  });

  it("has every change once and in order when there are many", async (t) => {
    const { study, dataDirectory } = await studied(t);
    for (let number = 6; number <= 1003; number += 1) record(study, number, task("physics.read", "completed"));
    const folder = join(dataDirectory, "..", "export");
    exportStudy({ dataDirectory, folder });
    const lines = readFileSync(join(folder, "historial.jsonl"), "utf8").trimEnd().split("\n");
    assert.deepEqual(lines.map((line) => Number(/"seq":(\d+)/.exec(line)?.[1])), Array.from({ length: 1003 }, (_, index) => index + 1));
  });

  it("does not lose names in silence when titles are gone", async (t) => {
    const { backUp, dataDirectory } = await studied(t);
    backUp();
    const database = new DatabaseSync(join(dataDirectory, "personal.db"));
    database.exec("DELETE FROM title");
    database.close();
    const folder = join(dataDirectory, "..", "export");
    assert.throws(() => exportStudy({ dataDirectory, folder }), { code: "damaged", message: /titles/ });
    assert.ok(!existsSync(folder));
  });

  it("has the whole title of what was asked in one line, also when its wording has several", async (t) => {
    const { study, dataDirectory, write } = await studied(t);
    const wording = "¿Qué camino gana:\n\n- el uniforme,\n- u otro?";
    write({ "programs/physics/read.yaml": contentOf.activity("physics.read", { prompts: [{ id: "guess", role: "try", text: wording }] }) });
    await study.content.refresh();
    const answer = { field: "writing", reference: "prompt:physics.read/guess", writing: "00000000-0000-4000-9000-000000000002", value: { kind: "answer", text: "El uniforme." } };
    record(study, 6, answer);
    const folder = join(dataDirectory, "..", "export");
    exportStudy({ dataDirectory, folder });
    const headings = readFileSync(join(folder, "escritos.md"), "utf8").split("\n").filter((line) => line.startsWith("## "));
    assert.deepEqual(headings, ["## physics.read", "## physics.read: ¿Qué camino gana: - el uniforme, - u otro?"]);
  });

  it("leaves nothing when it fails, and can be tried again", async (t) => {
    const { dataDirectory } = await studied(t);
    const folder = join(dataDirectory, "..", "export");
    const full = t.mock.method(Database.prototype, "copyTo", (file: string) => {
      writeFileSync(file, "half");
      throw new StorageError("disk-full", "The disk is full.");
    });
    assert.throws(() => exportStudy({ dataDirectory, folder }), { code: "disk-full" });
    full.mock.restore();
    assert.deepEqual(readdirSync(join(dataDirectory, "..")).filter((name) => name.startsWith("export")), []);
    exportStudy({ dataDirectory, folder });
    assert.equal(readdirSync(folder).length, 4);
  });

  it("can be written in a folder whose path ends with a separator", async (t) => {
    const { dataDirectory } = await studied(t);
    const folder = join(dataDirectory, "..", "export");
    exportStudy({ dataDirectory, folder: `${folder}${sep}` });
    assert.equal(readdirSync(folder).length, 4);
    assert.ok(!existsSync(`${folder}.partial`));
  });

  it("does not write over something, nor create a database that is missing", async (t) => {
    const { dataDirectory, contentDirectory } = await studied(t);
    assert.throws(() => exportStudy({ dataDirectory, folder: contentDirectory }), { code: "already-exists", message: /content/ });
    const empty = join(dataDirectory, "..", "empty");
    mkdirSync(empty);
    assert.throws(() => exportStudy({ dataDirectory: empty, folder: join(empty, "out") }), { code: "missing-database" });
    assert.deepEqual(readdirSync(empty), []);
  });

  it("is the same byte by byte after restoring a copy in an empty folder", async (t) => {
    const { backUp, copy, dataDirectory } = await studied(t);
    backUp();
    const at = (name: string) => join(dataDirectory, "..", name);
    restoreBackup({ file: copy(), dataDirectory: at("other"), now: () => RECEIVED });
    exportStudy({ dataDirectory, folder: at("one") });
    exportStudy({ dataDirectory: at("other"), folder: at("two") });
    assert.deepEqual(files(at("two")), files(at("one")));
  });

  it("either notices a random damage or copies everything as it was (F4)", async (t) => {
    const { study, backUp, copy, dataDirectory, folder } = await studied(t);
    for (let number = 6; number < 40; number += 1) record(study, number, { ...text, value: { ...text.value, text: `Versión ${number}. ${"Una explicación. ".repeat(20)}` } });
    study.close();
    const personal = join(dataDirectory, "personal.db");
    const whole = readFileSync(personal);
    const out = join(dataDirectory, "..", "out");
    exportStudy({ dataDirectory, folder: join(out, "whole") });
    const expected = files(join(out, "whole"));
    let seed = 7;
    const below = (limit: number) => (seed = (seed * 48271) % 2147483647) % limit;
    let noticed = 0;
    for (let number = 0; number < 40; number += 1) {
      const bytes = Buffer.from(whole);
      const at = below(bytes.length);
      bytes[at] = ((bytes[at] ?? 0) + 1 + below(255)) % 256;
      writeFileSync(personal, bytes);
      try {
        const { main } = backUp();
        assert.ok(main.status !== "nothing-recorded");
      } catch (error) {
        assert.ok(error instanceof StorageError, `byte ${at}: ${String(error)}`);
        noticed += 1;
        continue;
      }
      const target = join(out, `${number}`);
      restoreBackup({ file: copy(), dataDirectory: target, now: () => RECEIVED });
      exportStudy({ dataDirectory: target, folder: join(target, "export") });
      assert.deepEqual(files(join(target, "export")), expected, `byte ${at}`);
    }
    assert.ok(noticed > 15, `${noticed}`);
    assert.ok(existsSync(folder));
  });
});
