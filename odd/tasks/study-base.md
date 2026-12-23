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
- [ ] T2 (S1-S5) Model unit written in the content format. Route: worker. Depends on T1.
- [ ] T3 (S1-S3) Independent academic review of the model unit and corrections. Route: explorer with web access, then the same worker. Depends on T2.
- [ ] T4 (S6, S7) Proposed split of the rest of the program. Route: explorer. Depends on nothing. Draft: `odd/content-split-draft.md`; waits for the model unit and the developer's approval.
- [x] T5 (S8-S10) Stack and personal state options. Route: explorer. Evidence: `docs/research/stack-and-personal-state.md`; decision 3 adopted by the developer.
- [ ] T6 (S8-S10) Independent programs and separate personal state built. Route: worker. Depends on T5 and the developer's decision.
- [x] T7 (S11-S13) Name and identity directions in `design/`. Route: worker. Delivered: `design/study-space/`, nine artboards; the developer chose: name Atril, visual direction Margen with the page control of Atril on the phone.
- [ ] T8 (S11-S13) The chosen identity unified in `design/atril/`, with a design system, book covers, library and the installed application. Route: worker. Depends on T7.

## Log

- L1: the developer's messages, verbatim, in `odd/brief.md`. This feature starts from the plan the developer accepted with "Si si" on 2026-12-23.
- 2026-12-23: split proposed by the explorer: 55 outcomes in 8 phases that follow the route, one outcome per stage or natural half, each with readings, exercises, evaluations and review. Presented together with the model unit, because no outcome can start before the unit is approved and the unit shows whether the size is right.
- 2026-12-23, developer's answers (verbatim options): stack, "Sí, la apruebo (recomendada)"; notes outside the application, "Sí, como archivos Markdown (recomendada)"; second backup copy, "Lo decido más adelante". Decision 3 adopted.
- 2026-12-23, checked on the developer's computer: `node:sqlite` with SQLite 3.54.1, search without accents, rollback, `backup()` and `VACUUM INTO` work. Tailscale HTTPS is on, and its root address already serves another application of the developer: this one must use its own port and never replace that one. The computer has a single disk.
- 2026-12-23: the research for the model unit found that Noether's theorem is outside the chosen readings (Goldstein 13.7, Gelfand-Fomin 20), that section 2.4 changed between printings, and that the map attributes to Cronström and Raita a retraction that their paper does not state. The unit supplies Noether and the map is corrected in T2.
- 2026-12-23: identity directions delivered in `design/study-space/`: Margen (01 desktop, 02 phone, 03 home), Atril (04, 05, 06), Signatura (07, 08, 09). The parent looked at the desktop artboards in both modes, the phones in light mode, and the Margen, Atril and Signatura homes in dark mode. Seen: in 08 at 390 px the title touches the page box. Not designed yet: book covers and the installed PWA. Name availability was not checked. The page, note, states and paused program are demonstration data, and the physics text has had no academic review.
- 2026-12-23, developer's choice (verbatim options): visual direction, "Margen, con el control de página de Atril (recomendada)"; name, "Atril". `design/study-space/` stays as the record of the alternatives; T8 unifies the choice.
