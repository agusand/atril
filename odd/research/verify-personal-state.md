# T6 verification: not ready for real progress yet

**The storage core is solid.** I found no way to lose a confirmed change through kills, competing processes, a full disk or undo. Five defects break the rule "never lost, invented or silently promoted", or quietly start an empty database. All five are small fixes. A sixth (D6) must be fixed before migration 2.

## Defects to fix before real use

**D1. High: a second rename hides the learner's latest value.** `carry-over.ts:62-86`
- **Reproduce:** record `a` in progress; rename a→b (`full`); record `b` completed; rename b→c (`full`).
- **Result:** `c` shows nothing, and there are two `merged-values-differ` suggestions. The README says what is recorded for the new identifier always wins. A partial a→b already settled by recording `b` is also asked again.
- **Fix:** ignore an old state when a later identifier on its own path has a recorded value.

**D2. High: merging two activities or concepts invents progress.** `carry-over.ts:66,76-81`
- **Reproduce:** record only `limit` as understood, then merge `limit` and `derivative` into `calculus`, both `full`.
- **Result:** `calculus` shows as understood, with no suggestion. The existing test "carry over the only one that has something recorded" locks this in.
- **Fix:** if the ledger has other old identifiers leading to the same successor and they have nothing recorded, make it a suggestion.

**D3. High: an accepted value can vanish, depending on alphabetical order.** `carry-over.ts:99-103`
- **Reproduce:** split `a` into `b` and `c`; accept `c` and decline `b`; later both become `d`.
- **Result:** `d` is empty with no suggestion. Accepting `b` instead works.
- **Fix:** look at every inherited decision, not the first. If they disagree, let the accepted one win or ask again.

**D4. High: an empty or missing `personal.db` is silently replaced.** `storage.ts:53`, `personal-store.ts:99-102`
- **Reproduce:** truncate the file to 0 bytes, or move it away, then open.
- **Result:** a new database is created, the history is empty and recording works.
- **Fix:** creating the database must be an explicit first-run option. Otherwise a missing or 0-byte file is an error.

**D5. Low impact, but it reports success for nothing.** `study-state.ts:32`, `study.ts:134-139`
- **Reproduce:** decline the succession of a whole edition.
- **Result:** `ok, applied: true`, but its chapters are still carried over.
- **Fix:** accept decisions only about activities, parts and concepts.

**D6. Before migration 2: the `change` table cannot be rebuilt.** `storage.ts:149-156`
- **Result:** SQLite's standard table rebuild fails with `FOREIGN KEY constraint failed`, even with the pragma inside the script. The data stays intact.
- **Fix:** turn foreign keys off before the transaction and run `foreign_key_check` inside it. I tested this and it works. Adding columns already works.

## Lesser findings
- **Merging into an activity with its own record:** the old value is hidden with no suggestion (`carry-over.ts:64`). It is documented, but the learner never made that choice.
- **Content unavailable:** if `content.db` is missing or its `VERSION` changed, and the files are invalid, every record is refused as `unknown-reference`. `content-store.ts:79` drops the last valid content on opening. Keep it until a new build succeeds.
- **A running old process keeps writing after a newer one migrates.** Check the version inside each write.
- **Damaged journal pages go unnoticed:** opening, reading progress and recording still succeeded with some pages zeroed. Run `integrity_check` before every backup, or bad copies will replace good ones.
- **Error codes:** a read-only file, or `content.db` copied over `personal.db`, gives a generic `failed`. An `application_id` would identify the file.
- **Minor:**
  - An empty `dataDirectory` creates the databases in the current folder.
  - `history({ limit: -1 })` returns everything.
  - Resending an in-process change with `page: undefined` is refused as reused.
  - Database paths of 253 characters or more fail with a clear error.

## What held
| Check | Result |
| --- | --- |
| 40 kills while writing | 335 confirmed, 335 stored |
| 30 kills while creating; 3 during a slow migration | Always recovered |
| 3 processes creating at once, 15 rounds | No failures |
| Reading and recording during 3 large rebuilds | 1,362 rounds, no errors or partial content, slowest 324 ms |
| 12,000 seeded steps (8,294 changes, 1,626 undos) | Journal, current state and my own model agree |
| Partial truncation, damaged header | Clear error, file unchanged |
| Full disk (simulated with a page limit) | `disk-full`, nothing stored |
| Accents and spaces, prototype names, invalid values, reused UUIDs, clock going back | Correct |
| Deleting `content.db` in use | Windows refuses; the app keeps working |
| Ledger against the baseline | 3,983 random ledgers, no differences |

`npm test`: server 67/67, academic-content 187/187. Type checks pass in both.

## Design
- **Story 28 can be added without rewriting stored data.** The cost of arrival order is that an older phone change arriving last overwrites a newer one, and a late undo is refused and not stored. `occurredAt` is kept, so "latest wins" can come later.
- **Store the server's receive time now.** It can't be recovered later, and `occurredAt` accepts the year 275760, so one wrong clock would always win. `baseSeq`, from the research, was dropped but can wait.
- **State model:** small and coherent, and three separate records is right. One status for an activity listed by both programs is right and documented.
- **`skipped` is shared too:** skipping a chapter in one program shows it as skipped in the other, and the journal doesn't say which program it came from.
- **No home yet in brief 10:** exercises, difficulties, study time, paused programs, "needs review" for readings and activities, and books without listed chapters. That last gap already affects the real unit: the Gray-Taylor paper cannot be recorded as read. Progress on something a program stops using appears only in the history.
- **Nothing needs removing.**

## Verdict per item
| Item | Verdict |
| --- | --- |
| S8 | **Unmet** (D1-D3). Sharing, separate activity status, stable identity on rename and reorder, and adding a program without code are met |
| S9 | **Unmet:** D4, and no backup, restore or export yet (the README says so) |
| S10 | **Met** for storage; matches ADR 0003. Hono and the interface are not built |
| S1-S7, S11-S13 | Out of scope |

## Settle before recording real progress
1. Fix D1-D5.
2. Add the receive time.
3. Have a tested backup and restore.
4. **Developer's decision:** should `skipped` be per program?
5. **Developer's decision:** how is a work without chapters recorded?

## Not checked
- A physically full disk, a real power cut, and a folder being synchronized (OneDrive).
- Content files edited during a refresh.

## Process notes
- **Guard block:** the sensitive-path guard blocked my probe because of the text `e.key`, a JavaScript property. The user approved renaming it to `subject` for that probe only, and I opened no key file.
- **Setup:** the first preparation failed because `packages/server` does not exist at the baseline; the second worked.
- **Timeout:** one probe batch hit the 120 s limit. I ran its unfinished part separately, and it passed.
- **Workspace:** I changed nothing. Files under `design/` and `odd/` changed meanwhile, but not through me.
- **Scratch:** my rules don't let me delete it. The runtime should remove both folders, in `C:\Users\amand\AppData\Local\Temp\gpAMu1Dk\ga7ccicH\`: `tmp.ez9vEjeC1C` and `tmp.eAkegi8gif`.

## Regression tests
For `packages/server/test/progress-kept.test.ts`, covering D1-D3 (S8) and D4 (S9). They type-check, and today 6 of 7 fail as expected; the "accepted b" case passes because of the alphabetical order. The existing merge test named in D2 must change too.

```ts
import assert from "node:assert/strict";
import { rmSync, truncateSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import type { TestContext } from "node:test";
import { base, changes, contentOf, ready, record, shown, task, type Files, type Outcome } from "./fixtures.ts";

const became = (from: string, ...to: [string, string][]): Outcome =>
  ({ from: `activity:${from}`, to: to.map(([id, equivalence]) => [`activity:${id}`, equivalence] as const) });
const version = (ids: readonly string[], ...ledger: readonly Outcome[]): Files => ({
  "programs/physics/program.yaml": contentOf.program("physics", ids),
  ...Object.fromEntries(ids.map((id) => [`${id}.yaml`, contentOf.activity(id)])),
  ...(ledger.length === 0 ? {} : { "changes.yaml": changes(...ledger) }),
});
const decide = (from: string, to: string, decision: string) =>
  ({ field: "succession", reference: `activity:${from}`, successor: `activity:${to}`, value: { decision } });

async function start(t: TestContext, ...ids: string[]) {
  const place = await ready(t, { ...base, ...version(ids) });
  let now = ids;
  return { ...place, async evolve(next: string[], ...ledger: Outcome[]) {
    place.write({ ...Object.fromEntries(now.filter((id) => !next.includes(id)).map((id) => [`${id}.yaml`, undefined])), ...version(next, ...ledger) });
    now = next;
    assert.deepEqual(await place.study.content.refresh(), { status: "rebuilt" });
  } };
}

describe("progress through later changes of the content", () => {
  for (const [first, later] of [["in-progress", "completed"], ["completed", "pending"]] as const) {
    it(`keeps what was recorded last in a chain (${first}, then ${later})`, async (t) => {
      const { study, evolve } = await start(t, "a");
      record(study, 1, task("a", first));
      await evolve(["b"], became("a", ["b", "full"]));
      record(study, 2, task("b", later));
      await evolve(["c"], became("a", ["b", "full"]), became("b", ["c", "full"]));
      assert.deepEqual(shown(study, "physics", "activity:c"), { value: { status: later }, carriedFrom: ["activity:b"] });
      assert.deepEqual(study.suggestions(), []);
    });
  }

  it("does not finish a merged activity when only one of its halves was done", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"));
    await evolve(["m"], became("a", ["m", "full"]), became("b", ["m", "full"]));
    assert.equal(shown(study, "physics", "activity:m").value, null);
    assert.deepEqual(study.suggestions().map(({ reference }) => reference), ["activity:a"]);
  });

  for (const [yes, no] of [["b", "c"], ["c", "b"]] as const) {
    it(`never drops an accepted value in silence when both parts of a split meet again (accepted ${yes})`, async (t) => {
      const { study, evolve } = await start(t, "a");
      record(study, 1, task("a", "completed"));
      const split = became("a", ["b", "full"], ["c", "full"]);
      await evolve(["b", "c"], split);
      record(study, 2, decide("a", yes, "accepted"), decide("a", no, "declined"));
      await evolve(["d"], split, became("b", ["d", "full"]), became("c", ["d", "full"]));
      const isShown = shown(study, "physics", "activity:d").value !== null;
      assert.ok(isShown || study.suggestions().some(({ reference }) => reference === "activity:a"));
    });
  }
});

describe("a personal database that disappeared", () => {
  for (const [name, damage] of [["is empty", (file: string) => truncateSync(file, 0)], ["is missing", (file: string) => rmSync(file)]] as const) {
    it(`is not replaced by a new one when it ${name}`, async (t) => {
      const { study, dataDirectory, open } = await start(t, "a");
      record(study, 1, task("a", "completed"));
      study.close();
      damage(join(dataDirectory, "personal.db"));
      assert.throws(open, { name: "StorageError", message: /personal\.db/ });
    });
  }
});
```
