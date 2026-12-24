import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { BackupsAnswer } from "server/protocol";
import { awayOf, failureOf, lastCopyOf, newerOf } from "../src/saving/copies-state.ts";
import { texts } from "../src/texts.ts";

const folder = (rest: Partial<BackupsAnswer["main"]> = {}): BackupsAnswer["main"] =>
  ({ folder: "C:\\Users\\a b\\Atril\\backups", last: null, copies: 0, sameVolume: true, failure: null, notDeleted: 0, apart: 0, ahead: null, newer: [], ...rest });
const state = (main: BackupsAnswer["main"], second: BackupsAnswer["second"] = null, outside: BackupsAnswer["outside"] = null): BackupsAnswer =>
  ({ main, second, lastTry: "2026-12-24T07:00:00.000Z", recoverCommand: "npm run atril -- recuperar", outside });

it("a damaged study matters more than a folder that failed", () => {
  assert.equal(failureOf(state(folder(), folder())), null);
  assert.deepEqual(failureOf(state(folder({ failure: "copy-failed" }), folder({ failure: "damaged" }))), { code: "damaged", where: "second" });
});

it("does not send the person to a control by its name, because it is another one when a copy is ahead", () => {
  const { failed, recover, bringBack } = texts.copies;
  assert.deepEqual([recover, bringBack].filter((name) => failed("damaged", "main").includes(name)), []);
});

it("knows the newest copy", () => {
  const [old, late] = ["2026-12-23T07:00:00.000Z", "2026-12-24T07:00:00.000Z"];
  assert.equal(lastCopyOf(state(folder({ last: late }), folder({ last: old }))), late);
});

describe("the copy outside of the computer", () => {
  const [old, late] = ["2026-12-23T15:00:00.000Z", "2026-12-24T15:00:00.000Z"];
  type Outside = NonNullable<BackupsAnswer["outside"]>;
  const outside = (rest: Partial<Outside> = {}): Outside => ({ last: { time: late, changes: 12 }, foundAt: late, lastTry: late, hasFailed: false, isPublic: false, ...rest });
  const awayWith = (rest: Partial<Outside>) => awayOf(state(folder({ last: late }), null, outside(rest)));
  const said = (rest: Partial<Outside>): string => {
    const away = awayWith(rest);
    assert.ok(away !== null);
    return texts.copies.away(away);
  };

  it("is told with its date when it has the last one, also if a second folder has the same with a later date", () => {
    assert.deepEqual(awayWith({}), { kind: "kept", time: late });
    assert.deepEqual(awayOf(state(folder({ last: old }), folder({ last: late }), outside({ last: { time: old, changes: 12 } }))), { kind: "kept", time: old });
    assert.match(said({}), /^Tu estudio tiene una copia fuera de la computadora, del 24 de diciembre de 2026[^.]*\. Si la computadora se rompe, esa queda\.$/);
  });

  it("says that it is behind, or that sending it failed, without saying that there is none", () => {
    const last = { time: old, changes: 3 };
    assert.deepEqual([awayWith({ last }), awayWith({ last, hasFailed: true })], [{ kind: "behind", time: old }, { kind: "failed", time: old }]);
    assert.match(said({ last }), /^Tu estudio tiene una copia fuera de la computadora, del 23 de diciembre de 2026[^.]*\. Todavía no tiene lo último que hiciste\.$/);
    assert.match(said({ last, hasFailed: true }), /^Tu estudio tiene una copia fuera de la computadora, del 23 de diciembre de 2026[^.]*\. La última vez algo falló al mandarla, y se vuelve a probar solo\.$/);
  });

  it("says that there is none only when that is known", () => {
    assert.equal(said({ last: null, foundAt: null, lastTry: null }), "Tu estudio todavía no tiene una copia fuera de la computadora.");
    assert.equal(said({ last: null, foundAt: null, hasFailed: true }), "Tu estudio todavía no tiene una copia fuera de la computadora. La última vez algo falló al mandarla, y se vuelve a probar solo.");
  });

  it("matters most that anybody could read it, and says what to do", () => {
    assert.deepEqual(awayWith({ hasFailed: true, isPublic: true }), { kind: "public" });
    assert.equal(said({ hasFailed: true, isPublic: true }), "Atril encontró tu copia de GitHub a la vista de cualquiera, con todo lo que escribiste. " +
      "Entrá ya a GitHub y hacé privado el repositorio. Después conectala de nuevo desde la computadora, como la primera vez: hasta entonces no se manda nada más.");
  });

  it("when it is not known claims neither one copy nor two, and says nothing if there is one on another disk", () => {
    const kinds = [state(folder()), state(folder(), folder()), state(folder(), folder({ sameVolume: false }))].map(awayOf);
    assert.deepEqual(kinds, [{ kind: "unknown" }, { kind: "unknown" }, null]);
    assert.equal(texts.copies.away({ kind: "unknown" }), "No sé si tu estudio tiene una copia fuera de la computadora.");
  });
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
