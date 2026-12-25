# Atril: verification of the installable application

I am an AI (Claude) and did not write this change. Tested: the uncommitted `packages/` tree over `8b8a47b`, in a copy, with real Chrome and the real service. I stopped when the budget ran out.

## Verdict

**Not yet over a study in use. Correct defects 1 to 5 first.**
- **Texts:** none was lost in the ordinary offline, two-device, killed-browser or update cases. One case does lose them (defect 4).
- **"Leído":** it can be invented (1) and can become less (2, 3). You ruled out both.

## Defects

Paths are in `packages/web`.

| # | Severity | How to repeat it | What the person sees or loses | Smallest correction |
|---|---|---|---|---|
| 1 | High | With the page open, go offline and mark as read. Close, reopen offline, press "Volver a pendiente", reconnect. Seen in Chrome; a problem marked done does the same. | It showed as unmarked, but **the study records it as read** and says "Guardado". | `src/saving/unseen.ts:17`: also drop unsent marks made before an unseen "begin again" of the same thing. |
| 2 | High | A HEAD tab stays open during the update. Write a doubt offline in a new tab on a reading already read elsewhere, then close that tab. The old tab sends it. Seen in Chrome. | **"Completed" becomes "in-progress"**. This can happen on the first installation, and probably after `volver`. | `src/saving/outbox.ts:36`: give unseen entries a new `FORMAT`. |
| 3 | Medium, narrow window | Reconnect with a mark that conflicts. While the history is being asked, begin again or turn a page in a finished reading. Keeper level only; my one browser attempt, which only typed, did not trigger it. | **A finished reading goes back** to pending or in-progress. | `src/saving/keeper.ts:479`: run `overreaching` again after `#yieldToNewer`. |
| 4 | High loss, unlikely | Another program answers HTML at Atril's address, and the kept page opens. Write, then reload. Seen in Chrome. | It says "Acá no se guarda nada", which is true. But **the text is lost**, and the page does not recover when Atril returns. | `src/saving/keeper.ts:110`: if the page came from the worker, treat `none` as no connection. |
| 5 | Medium | Write, then press "Cargarla" at once. | **The old version came back in 7 of 8 tries**, after 4 s and without the notice. Nothing is lost, and another reload gives the new one. | `src/saving/Outdated.tsx:17`: wait for `handOver()` (3 s at most) before `take()`. |
| 6 | Medium | Publish a correction of only the worker, and cut the network while it downloads. | The copy in use is deleted, so **Atril does not open offline** until it reconnects. | `build/offline-worker.ts:27`: include the worker's code in the version. It can go in a later release. |

**How far the corrections were tested**
- 1 to 4 pass at keeper level: my tests failed 5 of 5 before, and 116 of 116 saving tests passed after.
- 5 worked in 8 of 8 tries in Chrome, and 6 in its one repeat.
- **They are not proven together.** On the corrected copy, the browser test failed its first two cases before I was cut off. I don't know whether the corrections, my copy or the load caused it.
- **Correction 2 has a cost:** an older page shows those entries as unreadable. Consider using the new format only for marks. That is untested, and test 5 below would need adjusting.

## Advisories

- **Already at HEAD:** if another device records something later in a reading, an offline "leída" is dropped without a word. A notice in `#yieldToNewer` passes the test, but the mark is still dropped.
- **Older study restored, page reopened offline:** what was saved after that copy is not offered again. I did not compare this with HEAD.
- **A 404 from another API version under an open page:** changes stay kept, marked `not-found`, and the page does not say that the versions differ. With another answer shape it sends one request, although the README says none.
- **Words:**
  - With a service that takes 3 s per answer, it says "No llego a tu estudio" for about 5 s.
  - With no room for the files, the drawer still says that the browser keeps a copy.
- **The new version is taken without asking** once every page is closed. The README says that only the person takes it.
- **Clock corrected:** "Probar de nuevo" needed a second press in one of three runs. The state shown was true.

## What was tried and held

| Tried | Result |
|---|---|
| Two devices offline, both orders, browsers killed | All 8 texts kept, both versions shown |
| Clocks off by 20 h, 3 days and 3 years, both orders | All texts kept; impossible dates are reported |
| Service restarted 5 times while sending; answers lost | All saved, nothing twice |
| 24 random rounds, 316 texts | 0 lost, 0 stuck. Two "leída" marks from devices ended as in-progress; I did not trace them |
| Storage cleared or full | Text kept while the page is open |
| HEAD → this → HEAD → this | Unsaved writing kept, and the return is noticed |
| Download cut halfway | The former version stays whole |
| Reading renamed or removed | Texts kept |
| Retired worker | Copy and worker gone, writing kept |
| Worker's reach | `/api`, the tutor and unknown paths go to the network; only build files are kept |
| Headers, host and origin | Same headers from the copy; foreign origins get 403 |
| "Guardado" when it was not | Never for a text. In defect 1 it covers a mark the person had removed |

**Commands:** web typecheck exit 0; web tests 377 of 377.

## The new browser test

**Not stable: 6/7, 7/7, 7/7.** Run 1 failed in "an update waits…", waiting for the new version after "Cargarla". That fits defect 5, but other tests of mine were running then. No Chrome was left after run 3. Each run leaves some Chrome temporary files, up to a few MB.

## Not tried

- **Devices:** iPhone, Safari, Android, a real tablet, Tailscale with https, real installation.
- **Hardware:** a power cut or a physically full disk.
- **Not run:**
  - `npm test --workspace server`
  - `npm run test:deploy`
  - the real `volver` command (I only swapped the built files)
  - `npm run test:browser --workspace web` on the corrected tree, to the end
- **Undo:** only through the existing tests.

## Process

- **Possibly still running:** `node.exe` PID 57544 matched my scratch path in the last check, probably from the cut-off run. Check its command line before ending it.
- **Chrome profile:** my first five launches printed a warning about the default data directory. Each had its own scratch profile, which was filled. The person's profile also changed in those minutes while their Chrome was open, so I can't prove that none of it was mine.
- **Guards:** one blocked `rm -rf` in my scratch. Another blocked a copy that included `*.json`, citing the preferences file. I went on without deleting and without the JSON files.
- **Test copy:** it had one changed line, to choose the content folder. `git status` for `packages/` is as before.
- **To remove:** `C:\Users\amand\AppData\Local\Temp\gp1tN2yK\gaxYb6Vv\pwa.Hml9`, and `status-before.txt` and `gentle-jobs-Qm8lik` beside it.

## Tests to add

In `packages/web/test/unseen.test.ts`, at the end of "the application opened while nobody answers". They cover defects 1, 3 and 4, the HEAD advisory, and defect 2. Defects 5 and 6 still need browser tests.

```ts
  it("a mark that waits and is taken back after opening the page again without the study is not recorded", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    let isCut = false;
    const seeing = await place.tab(mine, { isCut: () => isCut });
    isCut = true;
    all(seeing, atoms, read);
    all(seeing, water, read);
    seeing.stop();
    const { tab, reach } = await openAway(place, mine);
    assert.deepEqual([of(tab, atoms).closed, of(tab, water).closed], ["whole", "whole"]);
    all(tab, atoms, { type: "start-again" });
    all(tab, water, { type: "start-again" });
    reach();
    await saved(tab);
    assert.deepEqual([of(tab, atoms).closed, of(tab, water).closed], [null, null]);
    assert.notEqual(recorded(place, atoms).status, "completed");
  });

  it("compares also what is done while the study is arriving", async (t) => {
    const { place, computer } = await together(t);
    all(computer, atoms, read);
    all(computer, hamilton, { type: "judge", judgement: "understood" });
    await saved(computer);
    let isCut = true;
    const asked = Promise.withResolvers<void>();
    const answer = Promise.withResolvers<void>();
    const phone = opening(place, browser(), { isCut: () => isCut, wire: { through: async (request, _method, path) => {
      if (path.includes("reference=")) { asked.resolve(); await answer.promise; }
      return request();
    } } });
    await until("it opens", () => phone.view.phase === "lost");
    all(phone, hamilton, { type: "judge", judgement: "review" });
    isCut = false;
    void phone.wake();
    await asked.promise;
    all(phone, atoms, { type: "start-again" });
    answer.resolve();
    await saved(phone);
    assert.equal(recorded(place, atoms).status, "completed");
  });

  it("what is written while something else answers at that address waits as without connection", async (t) => {
    const place = await desk(t, programs);
    let answers: "nobody" | "another" | "atril" = "nobody";
    const tab = opening(place, browser(), { isCut: () => answers === "nobody", wire: { through: (request) => (answers === "another"
      ? Promise.resolve(new Response("<h1>Otra</h1>", { headers: { "content-type": "text/html" } })) : request()) } });
    await until("it opens", () => tab.view.phase === "lost");
    answers = "another";
    await tab.wake();
    await new Promise((resolve) => setTimeout(resolve, 100));
    tab.record(hamilton, write(guide, "no se pierde"));
    answers = "atril";
    void tab.wake();
    await saved(tab);
    assert.deepEqual(place.service().study.writings(`activity:${hamilton.activity}`).map(({ value }) => value.text), ["no se pierde"]);
  });

  it("a mark that gives way to something later in another device is not lost without a word", async (t) => {
    const { place, computer } = await together(t);
    let isCut = true;
    const phone = opening(place, browser(), { isCut: () => isCut, now: () => Date.now() - 3_600_000 });
    await until("it opens", () => phone.view.phase === "lost");
    phone.record(hamilton, read);
    computer.record(hamilton, { type: "doubt", place: page(36), text: "una duda" });
    await saved(computer);
    isCut = false;
    void phone.wake();
    await saved(phone);
    assert.ok(recorded(place, hamilton).status === "completed" || phone.view.notice === "mark-elsewhere");
  });

  it("an older application cannot send what was done without the study, because it would not compare it", async (t) => {
    const place = await desk(t, programs);
    const mine = browser();
    const { tab } = await openAway(place, mine);
    tab.record(hamilton, write(guide, "sin ver"));
    const formats = mine.paper.keys().filter((key) => key.startsWith("atril/change/")).map((key) => /"format":(\d+)/.exec(mine.paper.get(key) ?? "")?.[1]);
    assert.ok(formats.length > 0 && !formats.includes("2"));
  });
```
