# Second look at T6: one fix before committing

**Verdict: not ready to commit yet, but close.** Finding 1 must change: it hides progress. I'd fix 2 and 3 in the same pass. The rewritten rules otherwise hold.

## Findings

**1. High: a decline also hides values recorded after it.** `carry-over.ts:102-104,120,78`
- **Reproduce:** `a` is in progress; a→b is `partial`; decline it. Then `a` = completed arrives from another device.
- **Result:** `b` shows nothing and there is no suggestion. The same happens after dismissing a retired identifier.
- **Mirror case:** accept `a` while it is in progress, then `a` = completed arrives. `b` becomes completed without asking.
- **Fix:** in `Arrivals.decision`, ignore a decision older than the value it judges (`found.source > record.source`). Nothing stored changes. In my scratch copy, all three cases became suggestions, no value stayed wrongly hidden, and all 130 tests passed.

**2. Medium now, high once a device can be offline: `settles` can claim the learner saw something they did not.** `study.ts:135-137`
- **Reproduce:** `a` is completed. The phone records `b` in progress before the merge, and that change arrives after a→b is published.
- **Result:** the server stores `settles: ["activity:a"]`, so `a` disappears without a suggestion. If the same change arrives before the merge, `a` is suggested.
- **Cause:** `settles` uses the server's content on arrival, not the content the learner was looking at. A browser tab left open could do the same.
- **Fix:** the client sends the fingerprint of the content it was showing. If it is absent or different, store `settles: []`. The worst outcome is then one extra suggestion.

**3. Low: accepting something can still do nothing and report success (a D5 variant).** `study.ts:156-162`
- **Reproduce:** `a` completed; a→b; record `b` pending; b→c; accept `a` for `c`.
- **Result:** `ok, applied: true`, but `c` still shows pending.
- **Fix:** refuse an acceptance when the old value no longer reaches that successor.

**4. Low: `createStudy` ignores signs of a lost database.** `personal-store.ts:105-109`
- **Result:** with `personal.db` emptied or gone but `content.db` present, it creates a new one. It also deletes a leftover `personal.db-journal`, which could matter for recovery.
- **Fix:** refuse if `content.db` or the journal exists, unless the caller confirms.

**5. Low: the README promise about clocks is not true.** It says a device that is ahead "can win for a day at most".
- **Reproduce:** a phone 60 days ahead records something and syncs 60 days later. The change is accepted, dated 60 days late.
- **Fix:** correct the sentence now. With synchronization, the device should also send its current clock so the difference can be measured.

**6. Minor**
- A `content.db` from the earlier code gives `wrong-database` and says to put the right file in place. It should say it can be deleted.
- `history(null)` throws a raw `TypeError`.

## Your questions

1. **Earlier findings:**
   - D1, D2, D3, D4 and D6: fixed. For D6 I relied on the project's own tests.
   - D5: fixed except finding 3.
   - Lesser findings: the ones I retried are fixed. The rest I checked by reading the code and through its tests.
   - The "existing but empty target" limit is now explained in the content guide, which is the right place.
2. **Carry-over rules:** I compared my own model on 2,400 fixed-seed histories (37,796 states, 135,833 values).
   - No wrong values and no promotion beyond the rules.
   - The only hidden values, 113 checks, were all finding 1.
   - Five histories differed only in which reason a suggestion names when two routes are both pending. The README doesn't say which wins.
3. **`settles`:**
   - **Enough?** Yes, once finding 2 is fixed.
   - **Content unavailable:** the change is refused, so nothing wrong is stored.
   - **Server content older:** it lists fewer identifiers, which only adds suggestions.
   - **Repairable?** Only partly. A wrong row can't be told apart with certainty. Because `occurred_at` and `received_at` are both stored, `settles` could be ignored for changes that arrived late, at the cost of repeated questions.
4. **First run:** `openStudy` never creates a database. In 15 rounds of three simultaneous first runs, exactly one succeeded and the others got `already-exists`. `createStudy` is the remaining risk (finding 4).
5. **Time bounds:**

| Case | Result |
| --- | --- |
| Offline for 23 months | Accepted |
| 731 days old, or a 1970 clock | Refused |
| More than 24 h ahead on arrival | Refused |
| Service clock wrong, phone right | Every phone change refused, with a clear message |
| Service and browser on the same wrong clock | Accepted with wrong dates; `seq` still gives the order |

6. **Kills and rebuilds:** 20 kills, 108 confirmed changes, none lost. During three rebuilds, 816 rounds of reading and recording had no errors; the slowest took 588 ms.
7. **Tests:** server 130/130, academic-content 189/189. Both type checks pass.

## Before real use
- Findings 1 to 3 fixed. Finding 2 is essential before any client that can be stale or offline.
- Backup with an integrity check, a tested restore, and a readable export, as the README says.
- For synchronization: a refused change is not stored on the server, so the device must keep it. This includes late changes to a chapter removed without a ledger entry.

## Not checked
- A real power cut, a physically full disk, or a synchronized folder.
- **Later edits in `packages/academic-content`:** its guide, a schema description, an export and a test changed while I worked. My 189 tests ran on the earlier copy, so rerun them. `packages/server` did not change.

## Process
- No safety guard blocked anything this time, and I did not modify the repository.
- My scratch folder is `C:\Users\amand\AppData\Local\Temp\gpAMu1Dk\gaDO0QZB\tmp.NN6unQp4T7`. The runtime should remove it, as it did with the earlier one I looked for.
