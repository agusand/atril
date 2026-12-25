# Trial: a new agent builds a programme with only the documentation

By an AI agent that had not seen the project, on commit 6b5b0f8, 2026-12-25.

## Could I do it?

**Yes for creating, validating, correcting and changing the programme. The handover (START step 7) was not tried.** I wrote "Filosofía de la ciencia":
- two stages, the first with two phases;
- six readings, one of them Feynman I ch. 7, which the physics programme already has;
- one essay and two closing problems.

It was valid on the first `check`. I read no `.ts` or `.tsx`.

**The books are not checked.** I had no network, so the Hume, Popper and Kuhn chapters come from memory and are marked `unverified`.

## Where the documentation failed, by importance

1. **Splitting a reading loses its "read" mark** (`packages/academic-content/README.md`, "How identifiers evolve").
   - I split a finished reading in two, both `full`. Both came back as pending, and nothing on screen said so. A one-to-one `full` replacement did keep the mark.
   - The server README says this is by design: a split only gives a suggestion. The content README only hints at it.
   - It should say: "After a split, no part is shown as done, not even with `full`. To keep progress, leave the old identifier on one part."
2. **Replacing a book is not explained** (same section).
   - I removed the old work. That needed one ledger entry for the work and another for a chapter missing from the new book.
   - Keeping the old work in the shared catalogue needs no entry at all. It should say so, and say what `equivalence` means for a book.
   - It should also say when a reading with a new book needs a new identifier. Mine stayed "Leída" with a book nobody had read.
3. **START step 6 only gives `npm run dev`, which saves nothing.**
   - The temporary study (`npm run dev:study -- --data <folder>`) is only in `packages/web/README.md`.
   - Step 6 should name it, and say to restart it after changing content. Otherwise the page offers "Hay una versión más nueva", because the service still has the old content.
   - It should also say that the tutor is off there.
4. **The minimal example collides if copied, as START step 3 says to do.** `feynman-lectures-1` already exists in `content/`, with edition `english` and not `online`.
5. **START step 2 does not show what it promises.** It says to look for existing works, but `coverage` only counts them. It should point to `content/catalogue/works/`.
6. **`/biblioteca/<book>` does not say what `<book>` is.** The work id and `work/edition` both ended at `/biblioteca`.

## Messages of the tools

All five deliberate faults gave the file, the place and what to do. A broken reference, a cycle and a repeated activity are errors. An activity in no route and a late prerequisite are warnings. Another 13 faults, such as bad YAML or a wrong kind, were also clear.

`compare` showed the move, the new chapters, the split and what was missing from the ledger. What did not help:
- **`compare` on a split:** it says of `full` that "whoever finished the old one has nothing left to do", but the application shows both parts as pending.
- **Unverified chapters:** `check` warns about unchecked editions only in planned stages. My chapters from memory gave no warning.
- **Noise:** 24 old physics warnings surround those of a new programme, and there is no filter by programme. Checking only the programme's folder gives 28 false errors, because the catalogue is outside it.
- **`coverage`** counts the essay as a reading.

## What is odd in the application with two programmes, by importance

1. **A reload changes programme.** `/estudio` and `/problemas` do not say which programme they belong to. After studying physics, F5 opened philosophy.
2. **A note disappears from a split reading.** `/notas` places it in "Kuhn, capítulo III", but neither new reading shows it.
3. **Library and notes mix both programmes under the name of one.**
   - "Los libros del programa" lists all the books, with "Etapa 5" and no programme name.
   - Feynman I says "0 de 30 lecturas", adding both programmes.
4. **Home lists Feynman I twice** under "Lo que llevás hecho", with different counts and no programme name.
5. **Search does not name the programme:** two "Feynman I, capítulo 7" and two "Etapa 1".
6. **The essay is treated as a reading.**
   - It says "Antes de leer", "Tapar el texto" and "Faltan 4 lecturas", and its title appears twice in lists.
   - Its reference books and the chapter in `where` were not in the screens I opened.
   - The two-page essay has no place of its own: the only box belongs to the spoken question.
7. **Physics shows through:**
   - an atom icon for philosophy;
   - "Toda la carrera" for a two-stage programme;
   - the Feynman note says "hasta la fase 9 de la primera etapa", which is a phase of physics.
8. **Spanish:** "capítulos III e IV" should be "III y IV", because it is read "cuatro".
9. **Tutor:** in the temporary study it says to update Atril, which would not turn it on.

Otherwise the content appeared in correct Spanish. A broken file shows a clear error on the page.

## Not checked

- The tutor's answers.
- `compare --since`, `git commit` and `npm run deploy`: a safety gate here refused the commit in the copy, so I compared two folders instead.
- A phone-sized screen, `npm run build`, evaluations and alternative routes.

## Outside the documentation

I read the activity, programme and catalogue files in `content/`, some of which the documentation does not name. My first command listed the ADR titles, but I opened none.

I linked each package in `node_modules` separately instead of using one junction. With one, the copy would have run the live code of the repository.
