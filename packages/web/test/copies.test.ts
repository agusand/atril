import assert from "node:assert/strict";
import { it } from "node:test";
import type { BackupsAnswer } from "server/protocol";
import { failureOf, isOnOneDisk, lastCopyOf, newerOf } from "../src/saving/copies-state.ts";
import { texts } from "../src/texts.ts";

const folder = (rest: Partial<BackupsAnswer["main"]> = {}): BackupsAnswer["main"] =>
  ({ folder: "C:\\Users\\a b\\Atril\\backups", last: null, copies: 0, sameVolume: true, failure: null, notDeleted: 0, apart: 0, ahead: null, newer: [], ...rest });
const state = (main: BackupsAnswer["main"], second: BackupsAnswer["second"] = null): BackupsAnswer => ({ main, second, lastTry: "2026-12-24T07:00:00.000Z", recoverCommand: "npm run atril -- recuperar" });

it("a damaged study matters more than a folder that failed", () => {
  assert.equal(failureOf(state(folder(), folder())), null);
  assert.deepEqual(failureOf(state(folder({ failure: "copy-failed" }), folder({ failure: "damaged" }))), { code: "damaged", where: "second" });
});

it("does not send the person to a control by its name, because it is another one when a copy is ahead", () => {
  const { failed, recover, bringBack } = texts.copies;
  assert.deepEqual([recover, bringBack].filter((name) => failed("damaged", "main").includes(name)), []);
});

it("knows the newest copy, and whether one disk has everything", () => {
  const [old, late] = ["2026-12-23T07:00:00.000Z", "2026-12-24T07:00:00.000Z"];
  assert.equal(lastCopyOf(state(folder({ last: late }), folder({ last: old }))), late);
  assert.deepEqual([isOnOneDisk(state(folder())), isOnOneDisk(state(folder(), folder())), isOnOneDisk(state(folder(), folder({ sameVolume: false })))], [true, true, false]);
});

it("tells the copies of a newer version, the last one first and each one once", () => {
  const [old, late] = [{ file: "a.db", time: "2026-12-23T07:00:00.000Z", changes: 12 }, { file: "b.db", time: "2026-12-24T07:00:00.000Z", changes: null }];
  assert.deepEqual(newerOf(state(folder())), []);
  assert.deepEqual(newerOf(state(folder({ newer: [old] }), folder({ newer: [late, old] }))), [late, old]);
  assert.match(texts.copies.newer([old]), /^Hay una copia de una versión más nueva de Atril, del 23 de diciembre .*, con 12 cambios\. No está dañada/);
  assert.match(texts.copies.newer([late, old]), /^Hay 2 copias de una versión más nueva de Atril\. La última es del 24 de diciembre [^,]*\. No están dañadas/);
});

it("says how many changes a copy has, and since when", () => {
  assert.match(texts.copies.ahead("2026-12-24T07:17:16.000Z", 1), /^Una copia del 24 de diciembre de 2026.* tiene un cambio que acá no está\.$/);
  assert.match(texts.copies.ahead("2026-12-24T07:17:16.000Z", 10), /tiene 10 cambios que acá no están\.$/);
});
