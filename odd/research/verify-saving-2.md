# Atril T7: verification of saving

**Don't start studying for real today.** Seven of the seven old failures (W1-W7) are fixed, but I found one new way to lose text from view. The application code also changed while I was testing, and that newer version hasn't been through these probes.

## What this covers
- **Tested:** the working tree as copied at 07:12, over commit `9155754`.
- **Changed since:** the web application moved to `8f12c07` plus uncommitted changes. `keeper.ts` was split into several files, with changes to retries, the clock and the history lookup.
- **Still valid:** `packages/server`, `packages/academic-content` and `content` are the same as in my copy.
- **Needs repeating:** every web result, on the version you will install. The new failure below is still in the current code, because `bringBack()` hasn't changed.
- **Guard block:** it denied my command to set up the probes and run type checks and web tests on a second, up-to-date copy. The reason given was "The user-global preferences file is the developer's… an agent cannot change it". My command did not name that file. I left it out and did not retry.

## Verdict per point

| Point | Verdict |
|---|---|
| 1. W1-W7 | **Fixed.** Offline crashes at 0, 0.1, 0.5, 2, 10, 15 and 30 s kept the text every time. |
| 2. What is new | **Holds, except failure 1.** Noether's doubt and answer, edited on two devices, kept 4 of 4 sentences. |
| 3. Marks | **Acceptable.** At worst you lose the current page or how it went, never a text. |
| 4. Long attack | **5,192 sentences, none lost without trace.** 145 were removed from view by failure 1. |
| 5. Migration 1 | **Don't close it yet:** decide failures 3 and 4 first. |
| 6. As a person | **Works at 390 and 1440.** One message is false (failure 2). |
| Build | Web tests 142/142. Server tests 400 of 401, 1 skipped. **The web type check fails.** |

**Long attack:** four runs of 15 minutes, two devices each. They included 204 browser kills, 213 service kills, 311 signal cuts, and a content update and a restore in each run.
- **On both screens, a fresh device, the service and the export:** 4,930 sentences.
- **Only in the database the restore put aside:** 117. This is expected, and the restore says so.
- **Only in the history:** 145, from the one run where "Guardarlos de nuevo" was pressed.

## Failures

**1. BLOCKER: "Guardarlo de nuevo" replaces newer text with the old one**
- **Steps:**
  1. Write "Uno. Dos."
  2. An older study containing only "Uno." takes its place, and the notice appears.
  3. Keep writing: "Uno. Tres, escrito después…".
  4. Press "Guardarlo de nuevo".
- **Expected:** both versions are kept.
- **Observed:** only "Uno. Dos." remains, with the label "Guardado" and no notice. "Tres" is gone from the screen and `escritos.md`; it is only in `historial.jsonl`. It happened in 3 of 3 variants, including when the newer text came from another device.
- **Where:** `packages/web/src/saving/keeper.ts:187`.
- **Smallest fix:** if the study now has a different text there, add the old one as a separate text (new `writing` id) instead of overwriting.

**2. HIGH, not a data loss: stopping halfway counts as finished**
- **Steps:** press "Terminar en la página 37" when the reading ends at 45.
- **Expected:** home offers to continue from page 37.
- **Observed:** home says "Terminaste El principio de Hamilton" and offers step 5. The steps list says "Terminado."
- **Where:** `packages/web/src/saving/translate.ts:72`.
- **Smallest fix:** treat `partially-completed` as still open in home and in the list.

**3. MEDIUM, decide before closing migration 1: the old wording of a question is lost**
- **Steps:** change a question's wording under the same identifier, then edit your answer.
- **Expected:** you can still see which question you answered.
- **Observed:** the old wording is in neither the database nor the export.
- **Where:** `packages/server/src/personal-store.ts:400` (`INSERT OR REPLACE INTO title`).
- **Smallest fix:** keep each different wording, linked to its change.

**4. MEDIUM, decide before closing migration 1: evening study gets the next day's date**
- **Steps:** write at 22:30 on 24 December in Buenos Aires.
- **Observed:** the drawer and the export say 25 December. The export's introduction does say its dates are in UTC, but the drawer doesn't.
- **Where:** `packages/web/src/shell/Hand.tsx:10`, and `isoTime` in `packages/server/src/export.ts:177`.
- **Smallest fix:** use local time in the drawer, and store the time offset with each change. It can't be recovered later.

**5. MEDIUM: a text deleted by mistake can't be undone in the application**
- **Observed:** after select all and Delete, the text is only in `historial.jsonl`. S8 says what one does "can be undone".
- **Smallest fix:** an "Deshacer" action using the undo the service already has.

**6. LOW: the web type check fails**
- **Where:** `packages/web/test/copies.test.ts:8` lacks the new `newer` field. That file is the same in the current tree.
- **Smallest fix:** add `newer: []`.

**Minor**
- **Clock 20 h behind:** a newer mark is dropped without a word and isn't in the history.
- **Cut while sending:** an older page can replace a newer one (42 became 36). The history keeps both.
- **Clock set back twice, `localStorage` cleared and a crash, all together:** the last sentence was lost.
- **"El otro está al lado del tuyo":** on the phone it is further down, out of view.
- **"En otra pestaña o dispositivo":** it can also appear after a crash in the same browser.
- **Noether:** the "Escrito en otro lugar" list appears twice and doesn't say which text is the doubt and which the answer.
- **"Sacarlo de acá":** it removes the other version without asking.
- **Export:** two versions of a text have identical headings.
- **Size, not a defect:** a 2,000-letter text saved 51 times takes about 152 KB, which is fine for 20 years.

## Would I begin to study with it today?
- **On one computer:** not today. I would once failure 1 is fixed and the short probes pass on the final version. In normal use, with no restore, I lost no text.
- **With a phone too:** the same answer. Two devices kept every text in the tests, but I used a simulated phone.
- **Before the first real text:** decide failures 3 and 4, because they affect what gets stored for good.

## Not checked
- The current web version, beyond reading part of its changes.
- A real phone, Safari or iPad, and Tailscale.
- A power cut, a physically full disk, and a real second disk.

## Next step and cleanup
- **To repeat on the final version, from `work` in the first folder below:** `node probes/x1.ts`, `x2.ts`, `x4.ts`, `x7.ts`, `x10.ts`, `x13.ts` and `long.ts 404 15 bring`. `x13.ts` reproduces failure 1 and is the one to turn into a permanent test in `packages/web/test/saving.test.ts`. I haven't written that test.
- **State left behind:** no processes running, `%LOCALAPPDATA%\Atril` doesn't exist, and I changed nothing in the repository.
- **Folders to remove, after saving the probes** (all in `C:\Users\amand\AppData\Local\Temp\`):
  - `gp1tN2yK\gajwvwyi\tmp.kjgru8kCea` (notes in `NOTES.md`)
  - `gp1tN2yK\gajwvwyi\tmp.DhtjT4SuZJ`
  - `gpAMu1Dk\gaEs84tQ\tmp.dSZ7fBZMQr` (from the earlier attempt)

**Risk:** high until failure 1 is fixed and the final web version is tested again. After an older study is restored, one press of the recommended button hides everything written since then and still says "Guardado".
