# Atril T7: third verification, HEAD `961ae96`

**Yes, this person can begin to study for real with it, on one computer and with a phone.** I found no blocker, and no text was lost beyond one contrived case (see Minor points). Four sentences that Atril says can be false. All four can be corrected later without touching migration 1.

On an untouched copy, web tests pass 198/198 and server tests 440 of 441 (1 skipped). Both type checks pass.

## Verdict per point

| Point | Verdict |
|---|---|
| 1. The six failures | **All fixed.** W1 to W7 still hold too. |
| 2. Wording, local time, order | **What is stored is right.** The export says something false in three cases (B, C and E). |
| 3. Long attack | **1,070 sentences, and all 1,070 are everywhere.** |
| 4. The phone's sentence | **Reproduced.** It is the effect of having opened a later act, but the sentence misleads (A). |
| 5. Migration 1 | **Nothing in the tables that I would regret.** Two things to settle outside them. |

**Point 1**
- **"Guardarlo de nuevo":** it keeps both texts in the four variants I tried. It also held without signal, with the service down, with the browser killed at once, while typing, and after the step was begun again. Pressed on both devices, it leaves the old text twice, which is harmless.
- **Stopping at 37:** home offers "Seguir en la página 37" at 390 and at 1440.
- **"Deshacer":** it works with and without connection. It never covers newer text, and it also brings back what "Sacarlo de acá" removed.
- **22:30 in Buenos Aires:** the drawer and the export both give the right day. A text from Tokyo keeps its own date.

**Point 2, what held**
- The old wording is kept with an old tab, with a device offline, after a browser crash, and when the question is removed and brought back.
- The order around seeing an answer is right online, offline, after a crash, after a refused clock was corrected, after beginning again, and with two devices.

**Point 3:** one run of 15 minutes with two devices. All 1,070 sentences are on both screens, on a fresh device, in the service and in the export.
- It had 52 browser kills, 55 service kills, 83 signal cuts, one content update and one restore.
- Its two presses of "Guardarlo de nuevo" happened with the connection up, so I tested the bad moments separately (point 1).

## Failures

**A. MEDIUM: home stops saying that reading is unfinished (your point 4)**
- **Steps:** stop at page 37 at 1440. On the phone, only open Reconstruir, then go home. Reloading an old phone tab that was on Reconstruir does the same.
- **Expected:** it still says that reading is missing.
- **Observed:** "Te falta contarlo sin mirar y compararlo", with "Seguir sin mirar". The 1440 screen kept the correct sentence until it fetched the news, then said the same as the phone. That explains the difference you saw.
- **Related:** at page 38 of 45, home can even say "Ya podés cerrarlo".
- **Where:** `pendingOf` in `packages/web/src/study/home.ts`, which ignores every act before the last one opened.
- **Smallest fix:** always include `leer` when the reading was begun and is not at its last page. I would also keep the button on the page after stopping halfway, but `home.test.ts` currently asserts the opposite, so that is your decision.

**B. MEDIUM: the export confuses the answers of two different questions**
- **Steps:** see an answer, reword the question under the same identifier, then answer the new one without looking.
- **Observed:** "Lo escribí después de ver la respuesta."
- **Expected:** nothing, or that the answer seen was that of the earlier question.
- **Where:** `writings` in `packages/server/src/export.ts`.
- **Smallest fix:** say the order only if the question had the same wording when the answer was opened. The journal already has it.

**C. LOW: "Deshacer" changes the order in the export**
- **Steps:** write, see the answer, delete the text, press "Deshacer".
- **Expected:** "Lo escribí antes…", because the words are the same.
- **Observed:** "Lo escribí después de ver la respuesta."
- **Where:** `timesOf` in `packages/server/src/personal-store.ts:399`.
- **Smallest fix:** if the same words come back after a deletion, keep the earlier times.

**D. LOW: an old tab says that the question changed when it is showing that same question**
- **Steps:** leave a tab open with a text in it, then reword the question.
- **Expected:** no note, because the old tab still shows the old question.
- **Observed:** "La pregunta decía otra cosa", followed by the very words on the screen.
- **Smallest fix:** hide that note while the page is outdated.

**E. LOW: a text brought back after a restore can say "después" when it was begun before**
- **Steps:** write, see the answer, go on writing, restore an older study, press "Guardarlo de nuevo".
- **Expected:** "Lo empecé antes…", or nothing.
- **Observed:** "Lo escribí después de ver la respuesta."
- **Smallest fix:** say nothing about order when it is not known which content was in view.

**Minor points**
- **A clock 20 h ahead on the phone:** the computer, with the right time, then stores tomorrow's date in that step. The time of the service is stored next to it, so it can be recognised.
- **A clock 20 h behind, offline:** its mark is still dropped without a word if that device had not seen the other one's.
- **A cut while sending:** an older page can still replace a newer one (42 became 36). The history has both.
- **The contrived case:** clock set back twice, `localStorage` cleared and a crash, all together. It still loses the last sentence.
- **`progreso.md`:** after beginning again it says "pendiente" and still lists "en el momento de terminar" from before.

## Migration 1, in 20 years
Changing a stored question, a local time or the moment an answer was seen by hand is detected as damage. Nine kinds of refused change left the file identical, byte by byte.

1. **Which content a fingerprint names.** It depends on the files and also on the version of the code. Keep a list of fingerprint and git commit with each installation, starting with the first one. Otherwise it will be hard to know what an answer said when it was seen.
2. **Study time.** It is not recorded and cannot be recovered later. That question for the developer is still open. The gap grows from the first day, though it could be added later as a new kind of detail.

## Not checked
- A real phone, Safari or iPad, and Tailscale.
- A power cut, a physically full disk, and a real second disk.
- The installation (T9), whose `deploy/` changes are still uncommitted.

## Process
- **Setup:** the first preparation failed because I had put a file in the scratch folder. The second worked.
- **Guards:** none stopped anything this time.
- **Only change, in the copy:** one line, so the build could use reworded content.
- **State left:** no processes running, `%LOCALAPPDATA%\Atril` does not exist, and the repository status is as before.
- **Probes:** in `.local/probes/`, with a README. For permanent tests, `y4` covers A, `y5` (5a) covers B, `y3` (i and j) covers C and E, and `y2` (2a) covers D. I have not written those tests.
- **Folders to remove**, all in `C:\Users\amand\AppData\Local\Temp\`:
  - `gp1tN2yK\gaz7Zr4J\tmp.wyyQaEajyC`
  - `gp1tN2yK\gaz7Zr4J\tmp.20E3ZVSJkd`
  - `gpAMu1Dk\gaEs84tQ\tmp.dSZ7fBZMQr`

**Risk:** low for the texts, medium for what Atril says about them. The largest remaining risk is outside this code: until there is a second copy (T11), one disk failure takes the study and all its copies.
