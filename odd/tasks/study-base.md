# Study base: model unit, program split, independent programs and identity

Objective: deliver backlog stories 33 (C2), 34 (C3), 2 (P2) and 11 (P11). Branch: `feature/foundations`. Delivery strategy: `ask-on-risk` (nothing is pushed without the developer).
Test runner: `node --test` on Node 24 with strict TypeScript. No CI exists yet, so the focused tests of the touched package run locally.

## Specs

The full verbatim requirements are in `odd/brief.md`; a section number below makes that whole section binding. The curriculum map is `docs/curriculum/physics-mathematics/`. The content format is `packages/academic-content/README.md`. Quotes are verbatim.

### Model unit (story 33)

- S1. "elijas una unidad suficientemente representativa y con cierta riqueza conceptual y matemática, para que podamos evaluar realmente la calidad del formato, las lecturas, los prerrequisitos, los ejercicios, las soluciones y las evaluaciones propuestas. Podría ser, por ejemplo, una unidad de mecánica analítica, aunque queda a tu criterio."
- S2. Brief 28, 29, 33 and 34 apply: few integrative exercises with progressive hints and verified reasoned solutions, oral evaluation guides, optional activities, one active book at a time.
- S3. "No inventes capítulos, secciones, títulos ni prerrequisitos." Every bibliographic claim carries its verification state. Protected exercises are referenced, never copied.
- S4. The unit loads as valid with the content format, lives outside the application code, and learner-facing text is in Spanish.
- S5. The developer approves the unit as the standard before the rest is produced.

### Split of the rest of the program (story 34)

- S6. "Toda área del alcance pedido está asignada a un resultado o excluida con motivo." The split may redefine phases Contenido 3 to 6 and interleave physics and mathematics: "quiero que puedas intercalar distintas ramas de física y matemática cuando tenga sentido pedagógico."
- S7. Content work never waits for the developer's reading pace. The split is presented as a backlog revision and nothing is written to the backlog before explicit approval.

### Independent programs over a shared base (story 2)

- S8. "Dos programas con pedagogías distintas comparten un libro y un concepto sin duplicarlos. Renombrar o reordenar contenido conserva su identidad. Mi estado personal está separado, y agregar un programa no requiere tocar código."
- S9. Brief 10, 18, 24, 35, 36 and 37 apply: local-first, one user, data under the developer's control, backups, migrations, several devices, "No sobreingenierices la solución."
- S10. The application stack and the storage of personal state are an architecture decision with alternatives, consistent with decisions 1 and 2, presented to the developer before it is built.

### Name and identity (story 11)

- S11. Brief 21 and 22 apply. "Diseñá una identidad propia y proponé un nombre apropiado para el producto." "Quiero sentir que estoy entrando en mi propia biblioteca académica y espacio de estudio."
- S12. "contemplar explícitamente la experiencia PWA instalable, el diseño responsive y la calidad visual desde las primeras fases [...] Quiero una aplicación que realmente me genere ganas de sentarme a estudiar."
- S13. Several clearly different proposals, each with a name, shown on the study space with real content, formulas, light and dark mode, and desktop, tablet and phone sizes. The developer chooses.

## Tasks

- [x] T1 (S1-S3) Section-level facts and exercise sources for the model unit. Route: explorer. Evidence: `odd/research/unit-variational-principles.md`.
- [x] T2 (S1-S5) Model unit written in the content format. Route: worker. Depends on T1. Evidence: `npm run check:content` valid (parent rerun); solution checks reported by the writer; academic review pending in T3.
- [x] T3 (S1-S3) Independent academic review of the model unit and corrections. Route: explorer with web access, then the same worker. Depends on T2. Evidence: two independent AI reviews and a second look at the new material, reports in `odd/research/`; `check:content` valid and `check:solutions` 25 of 25 (parent rerun). S5, the developer's approval, is open.
- [ ] T4 (S6, S7) Proposed split of the rest of the program. Route: explorer. Depends on nothing. Draft: `odd/content-split-draft.md`; waits for the model unit and the developer's approval.
- [x] T5 (S8-S10) Stack and personal state options. Route: explorer. Evidence: `docs/research/stack-and-personal-state.md`; decision 3 adopted by the developer.
- [x] T6 (S8-S10) Independent programs and separate personal state built. Route: worker. Depends on T5 and the developer's decision. Evidence: 156 server and 193 content tests, 301 random histories and clean types on the parent's rerun; two independent verifications (`odd/research/verify-personal-state*.md`). Backup, restore and export are still missing, so no real progress yet.
- [x] T7 (S11-S13) Name and identity directions in `design/`. Route: worker. Delivered: `design/study-space/`, nine artboards; the developer chose: name Atril, visual direction Margen with the page control of Atril on the phone.
- [x] T8 (S11-S13) The chosen identity unified in `design/atril/`, with a design system, book covers, library and the installed application. Route: worker. Depends on T7. Evidence: nine artboards, icon and `design/system.md`; layout, keyboard and contrast checked in Chrome by the writer, and every phone artboard, the study space, home, library and installed application looked at by the parent.

## Log

- L1: the developer's messages, verbatim, in `odd/brief.md`. This feature starts from the plan the developer accepted with "Si si" on 2026-12-23.
- 2026-12-23: split proposed by the explorer: 55 outcomes in 8 phases that follow the route, one outcome per stage or natural half, each with readings, exercises, evaluations and review. Presented together with the model unit, because no outcome can start before the unit is approved and the unit shows whether the size is right.
- 2026-12-23, developer's answers (verbatim options): stack, "Sí, la apruebo (recomendada)"; notes outside the application, "Sí, como archivos Markdown (recomendada)"; second backup copy, "Lo decido más adelante". Decision 3 adopted.
- 2026-12-23, checked on the developer's computer: `node:sqlite` with SQLite 3.54.1, search without accents, rollback, `backup()` and `VACUUM INTO` work. Tailscale HTTPS is on, and its root address already serves another application of the developer: this one must use its own port and never replace that one. The computer has a single disk.
- 2026-12-23: the research for the model unit found that Noether's theorem is outside the chosen readings (Goldstein 13.7, Gelfand-Fomin 20), that section 2.4 changed between printings, and that the map attributes to Cronström and Raita a retraction that their paper does not state. The unit supplies Noether and the map is corrected in T2.
- 2026-12-23: identity directions delivered in `design/study-space/`: Margen (01 desktop, 02 phone, 03 home), Atril (04, 05, 06), Signatura (07, 08, 09). The parent looked at the desktop artboards in both modes, the phones in light mode, and the Margen, Atril and Signatura homes in dark mode. Seen: in 08 at 390 px the title touches the page box. Not designed yet: book covers and the installed PWA. Name availability was not checked. The page, note, states and paused program are demonstration data, and the physics text has had no academic review.
- 2026-12-23, developer's choice (verbatim options): visual direction, "Margen, con el control de página de Atril (recomendada)"; name, "Atril". `design/study-space/` stays as the record of the alternatives; T8 unifies the choice.
- 2026-12-23, correction: the log entry above that says Cronström and Raita do not state a retraction is wrong. arXiv:0711.3997 does state it; the research had opened arXiv:0810.3611. The map now says what each source contains.
- 2026-12-23: model unit written: eight steps, four exercises, an oral guide and delayed questions. The writer found limits in the format: no field for an activity's own text, no way to hide the answer to a question asked before reading, no "weeks later", no graded levels in answers. To be settled with the review, before more units are written.
- 2026-12-23: first review of the model unit received (`odd/research/review-unit-sources-and-teaching.md`): ready after corrections. Main points: the oral repeats a solved system and assumes optional exercises, some `verified` records claim more than their source, too much on screen in 2.4, Goldstein 1 is assumed but not said, and a pre-reading answer is visible. Corrections wait for the physics and mathematics review, to be one round.
- 2026-12-23: independent verification of T6 (`odd/research/verify-personal-state.md`): no confirmed change is ever lost, but five defects show progress wrongly or start an empty database in silence (D1-D5), and one blocks a second migration (D6). Correction round running. Decided by the parent, within the autonomy of brief 41: skipping belongs to an activity, not to a chapter, because a chapter is shared between programs; a work without chapters is recorded on its edition. The developer approved running one verifier probe that a safety guard had blocked on a false match.
- 2026-12-23: the format gains one optional field for text that stays hidden until the learner asks, requested by the first review of the model unit. A body field, "weeks later" and graded levels are not added: nothing needs them yet.
- 2026-12-23: second review of the model unit received (`odd/research/review-unit-physics-and-mathematics.md`): sound after corrections. Theorem, proofs and results hold. Two serious errors: the vertical disc rolling freely on a plane satisfies both sets of equations, so it cannot be the example that separates them, and Noether section 1 gives a wrong reason for "para todos". The parent rederived the disc case and agrees. Corrections start when the hidden-text field of the format is ready.
- 2026-12-23: identity unified in `design/atril/`, with tokens in `design/system.md`. To check when the reading screen is built: KaTeX formulas next to TeX Gyre Pagella, real phones and tablets, Safari, screen readers, and whether converting Pagella to a web font is a derived work under its licence.
- 2026-12-23, developer's answers on the identity (verbatim options): icon, "Sí, dejalo así"; launch screen, "Oscura siempre". The launch screen is being changed. Decision 4, recorded by the architect: artboards keep their own inline styles, and the application will define the tokens once.
- 2026-12-23: launch screen dark in both modes (`#15171c`); how each phone draws it is to be seen on real devices.
- 2026-12-23: model unit corrected after both reviews: words on screen down from about 6,000 to 3,700, answers hidden in `debrief`, four solutions backed by scripts in the repository (`npm run check:solutions`, 22 of 22 on the parent's rerun), and the standard for later units in `content/README.md`. The reviewer of the physics takes a second look at the new material. A readable preview is being built for the developer in `.local/preview/`, outside version control.
- 2026-12-23: second look of the physics reviewer: the theory needs no further correction. Last small round: one ambiguous follow-up, texts that give answers away, and three checks that passed with a wrong formula.
- 2026-12-23: model unit committed (436968c), developer's approval pending. Second look at T6 (`odd/research/verify-personal-state-2.md`): the new rules hold in 2,400 random histories; one case still hides progress (a decline also hides values recorded after it), and `settles` must depend on the content the client was showing. Last correction round running.
- 2026-12-23: readable preview of the unit built outside version control (`.local/preview/principios-variacionales.html`) and opened for the developer, with a form for the verdict. KaTeX at 1.1 next to the text font looks right; the application needs the fix that keeps punctuation with the formula. The split of the program is presented after this answer, because it depends on it.
- 2026-12-23, developer's answer (L4 in `odd/brief.md`): the unit "parece que si", which is a provisional yes and not a firm approval; the look and the experience are rejected as flat. The parent measured the preview: 36.8 screens at 1440 px and 58.5 at 390 px, one background colour, no button. T7 and T8 stay as history; the look is worked out again in the real React application, in `odd/tasks/study-app.md`.
