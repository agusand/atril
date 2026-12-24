# What platform phase 1 still lacks

By an AI verifier, on commit db9a386, 2026-12-24. Read-only comparison of the backlog stories with what works.

**None of stories 2, 3, 6, 7 or 8 can be closed today.** Story 2 is nearest. Story 8 has almost nothing as written.

Everything was tested on HEAD `db9a386`, in a temporary copy with invented studies on port 4631. I ran no suites.

## Story 2: independent programmes over a shared base

| Sentence | Verdict | Evidence |
|---|---|---|
| Two programmes with different pedagogies share a book and a concept without copies | **Met** | I added an essay programme that uses Gelfand and `integration-by-parts`. One record, "page 3" and "understood", appeared in both programmes. The library showed Gelfand once. |
| Renaming or reordering keeps identity | **Met** | I moved a completed reading to another stage and it stayed completed, with its text. For renaming: `packages/server/test/sharing.test.ts:37` (read, not run). |
| Personal state is separate | **Partly** | Progress is in `personal.db`. But which books they own, and what is known of their copies, is in `docs/curriculum/…/bibliography.md:142` and read by the web build. The format guide says ownership is personal. |
| Adding a programme needs no code | **Partly** | Five YAML files were enough: it validated, built, was served and opened at its first step. Three things fail; see below. |

What fails when a programme is added:
- **Phases:** a stage with a written phase says "Todavía no está escrita", with no build warning. `packages/web/build/build-program.ts:18,31` reads only `stage.steps`.
- **Planned books:** a book named only by a planned stage is missing from the library (`build/library.ts:12-27`).
- **Plan-only programme:** its home state is "done", whose text is "Terminaste todos los pasos". I ran the function but did not see the screen. ADR 0018 accepted this.

**Smallest work:** T15 must read phases and planned resources from `content/`, and add a "not written yet" home. Ownership goes with story 7.
**Person's decision:** none.

## Story 3: an external agent builds and maintains a programme

| Sentence | Verdict | Evidence |
|---|---|---|
| Creates with only the documentation, schemas and tools | **Partly** | The guide, 8 schemas and examples are good. There is no root README or AGENTS.md, and no record of a fresh agent doing it. My trial does not count, because I had read the code. |
| Validates and corrects | **Met** | `npm run check:content` exists. The loader rejected my mistakes with file, place and remedy. |
| Imports | **Partly** | Importing means putting files in `content/`, committing and running `npm run deploy`. `content/README.md` does not say so. |
| Invalid references | **Met** | Rejected, with a remedy. |
| Cycles | **Not** | Accepted between activities, concepts and stages, and even an activity that requires itself. Only cycles in the ledger of changes are rejected. |
| Repeated chapters | **Not** | The same chapter in two activities is accepted, and so is the same activity twice in a route. |
| Missing coverage | **Not** | An activity in no route is accepted. So is a prerequisite placed after what needs it. |

The guide admits these gaps (`packages/academic-content/README.md:107-110`).

**Smallest work:**
1. Reject cycles.
2. Warn about repeated chapters, activities in no route and order. These must be warnings, because rereading is legitimate.
3. Write one page on the path from files to application.
4. Have a new agent do it without reading the source.

**Person's decision:** what "coverage" is measured against. I recommend activities in no route and strict prerequisites that nothing covers.

## Story 6: improve a programme without losing the history

| Sentence | Verdict | Evidence |
|---|---|---|
| I compare versions | **Not** | No command or screen does it. `version` is only a label. |
| I see the impact | **Not** | The service has `/suggestions`, but the application never asks for it (`packages/web/src/saving/service.ts:36-52`). It only shows texts that lost their place. |
| Progress survives reordering | **Met** | Observed, as in story 2. |
| Progress survives replacing a book | **Partly** | The completed reading, its text and the history stayed. The old chapter's "read" mark became a pending suggestion that no screen shows. |

An activity deleted without a ledger entry is accepted silently. Its progress is kept, but only as an "unknown" suggestion.

**Smallest work:** one command that compares two Git versions. It lists what was added, moved, replaced or deleted without an entry, and what recorded progress each change touches. Then a small screen for pending suggestions.
**Person's decision:** whether the comparison must be in the application or a report from the agent is enough.

## Story 7: library

| Sentence | Verdict | Evidence |
|---|---|---|
| My 12 books are there | **Met** | The library data has 12 owned: 7 on the route and 5 to consult. |
| The 2 uncertain ones are marked | **Met** | Adkins and the Sears–Salinger material: "Creemos que lo tenés". |
| Each card shows the edition | **Partly** | None of the 12 has a confirmed edition. The card says what is assumed or unknown. |
| Chapters used | **Partly** | Listed only for books with written steps, which today means none of the 12. The others say only how reliable the chapter numbers are. |
| Careers | **Partly** | The card lists stages without naming the programme (`library/BookCard.tsx:45-47`). |

**Risk for T19:** books are matched by title and author. "The Feynman Lectures on Physics, Volume I" does not match "Lecciones de Física I", and Apostol I and Simmons fail the same way. If the catalogue uses those titles, the books will appear twice and "Lo tenés" will be on the wrong copy.

**Smallest work:** put the 12 books in the catalogue, record ownership and edition as personal state, and show chapters and programme on the card.
**Person's part:** look at the title pages of the 12 books, starting with the 2 uncertain ones.

## Story 8: notes

| Sentence | Verdict | Evidence |
|---|---|---|
| Notes with formulas linked to a reading | **Partly** | Answers and doubts are linked and accept TeX as text. There is no free note (`packages/server/README.md:483`), and the learner's formulas are not drawn. |
| Search by text | **Not** | Neither the service nor the application has it. |
| Readable outside the application | **Partly** | The export wrote my text and its formula to `escritos.md`. It is a manual command, not a live notebook. |

**Smallest work:** a "note" linked to a reading, a preview with formulas, search over all texts, and inclusion in backups and export.
**Person's decision:** Markdown files, as already decided by the parent, or the database plus export. I recommend the database: backups, undo and two devices already work there. It would change that recorded decision.

Story 9 is "done", but its criterion includes notes, which do not exist. Check it again after story 8.

## Stories 4, 5, 10 and 11, beyond the screen being designed

- **4:**
  - Exploring by subject: `areas` exist in the content, but the web never uses them.
  - The reason a step comes at that point (its `note`) is dropped in the build.
- **5:**
  - No way to skip a step.
  - No way to mark a concept as understood; only how the session went is recorded.
  - Undo covers only deleted texts, although the service can undo any change.
  - Problems on paper cannot be opened or marked.
- **10:**
  - No manifest or service worker, so it is not an installable PWA.
  - Never tested on a real phone or tablet; two simulated devices did agree.
  - No password: anyone who can open the tailnet address can read and write. **Decision:** is the tailnet enough, or only named devices?
- **11:** the name and icon are approved. Missing is the person's approval after a real session on the three devices, in both modes. L14 rejected the current look.

## Order

1. **T15 with T19:** phases, planned books and the plan-only home. Fix the book matching before publishing.
2. **Validation (3):** before T17 writes some thirty more stages.
3. **Library (7):** the catalogue work is already under way.
4. **Skip, undo and problems (5), then subjects and reasons (4).**
5. **Comparison and suggestions (6):** before changing content that they have already studied.
6. **PWA and access (10).**
7. **Notes (8), then recheck 9.**
8. **Fresh-agent trial (3), then the real session (11).**
