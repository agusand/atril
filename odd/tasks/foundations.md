# Foundations: content format, tutor feasibility and curriculum map

Objective: deliver backlog stories 1 (P1), 12 (P12) and 32 (C1) in parallel. Branch: `feature/foundations`. Delivery strategy: `ask-on-risk` (nothing is pushed without the developer).
Test runner: `node --test` on Node 24 with strict TypeScript. No CI exists yet, so the focused tests of the touched package run locally.

## Specs

The full verbatim requirements are in `odd/brief.md`; a section number below (for example "brief 5") makes that whole section binding. Quotes are verbatim.

### Content format (story 1)

- S1. Reading unit fields: "Libro y edición", "Capítulos y secciones", "Objetivos", "Motivación pedagógica", "Prerrequisitos", "Conceptos centrales", "Apartados que requieren especial atención", "Apartados que pueden omitirse", "Conexiones con conocimientos anteriores", "Conexiones con teorías posteriores", "Criterios de comprensión", "Ejercicios integradores", "Evaluaciones", "Fuentes y estado de verificación".
- S2. "No es necesario rellenar artificialmente todos los campos cuando alguno no aporte valor." A missing optional field is never an error.
- S3. "asegurate de que el modelo académico permita representar actividades distintas de las lecturas [...] otras carreras podrían incluir proyectos, análisis de código, ensayos, cursos, papers, casos de estudio y otras modalidades de aprendizaje."
- S4. "programas independientes, recursos compartidos, conceptos transversales, configuraciones pedagógicas particulares, identificadores estables y separación entre contenido académico y estado personal". Brief 3, 4, 5, 7, 24, 25 and 37 apply.
- S5. "un agente de desarrollo externo pueda investigar, diseñar, validar, importar y mantener carreras completas mediante archivos estructurados, documentación, esquemas de validación y herramientas apropiadas, sin modificar el código de la aplicación". Story 1 delivers the files, schemas and authoring guide; import, cross-program checks and the CLI belong to story 3.
- S6. Acceptance: one Physics unit and one unit of a discipline not centred on books are both described with no exception to the format. Exercises (brief 11) and evaluations (brief 12) are content too: "no dependa exclusivamente de generarlos en tiempo de ejecución".
- S7. Honesty: "No inventes capítulos, secciones, títulos ni prerrequisitos." Every bibliographic claim carries its verification state (brief 39).

### Gentle Shell feasibility (story 12)

- S8. "Realizá una prueba técnica temprana de la integración con Gentle Shell para validar su viabilidad y las decisiones arquitectónicas relacionadas". Brief 15, 18 and 20 apply.
- S9. Real observed proof of: live streamed answer, cancellation, resuming the conversation after the process restarts, and blocked file and command access.
- S10. "NO quiero agregar API keys de proveedores de inteligencia artificial." "No inventes comandos ni APIs." "No sustituyas silenciosamente Gentle Shell por otro proveedor o mecanismo."
- S11. Limits and recommended architecture are written down; a failed check comes with grounded alternatives.

### Curriculum map (story 32)

- S12. Brief 26 to 32 apply in full, with the freedom of L3: "tenés libertad para determinar la estructura académica, el orden, la profundidad, la cantidad de etapas y la bibliografía. No existe una cantidad objetivo de libros ni una obligación de mantener decisiones curriculares anteriores."
- S13. "quiero que puedas intercalar distintas ramas de física y matemática cuando tenga sentido pedagógico."
- S14. Every stage up to the present frontiers has purpose, main books and order, justified with sources. The role of the Feynman volumes and of Goldstein is decided with reasons (brief 29.5, 29.6).
- S15. One active book at a time, one unambiguous main route, no redundant full manuals (brief 29.1, 29.2, 29.7).
- S16. Every area of brief 30 is placed in a stage or excluded with a reason. Established results, effective models, hypotheses and speculative theories are told apart.
- S17. The critical review of brief 32 is done by an independent reviewer, and its fixes are applied and recorded.
- S18. The learner-facing curriculum documents are written in Spanish.

## Tasks

- [x] T1 (S8-S11) Gentle Shell feasibility proof in `spikes/gentle-shell/` and its report. Route: worker. Evidence: 15 of 15 live checks (writer), 13 of 13 offline tests, clean typecheck and 3 of 3 no-quota checks (parent rerun). Commit: the one that adds `spikes/gentle-shell/`.
- [x] T2 (S1-S7) Content format package, schemas, two example units and authoring guide. Route: worker. Evidence: 177 of 177 tests and clean typecheck (parent rerun); independent verification from the guide alone, then one correction round; the JSON Schemas checked with an independent validator (Ajv). Commit: the one that adds `packages/academic-content/`.
- [x] T3 (S12, S14, S16) Curriculum research, six read-only investigations by area. Route: explorers. Evidence: six reports received; T4 stores them with the map.
- [x] T4 (S12-S18) Curriculum map written from the research. Route: worker. Depends on T3. Evidence: consistency check OK (133 of 133 brief items, 94 local links, 140 URLs traced to the research); read by the parent. Commit: the one that adds `docs/curriculum/`.
- [x] T5 (S17) Independent critical review and corrections. Route: verifier, then the same worker. Depends on T4. Evidence: two independent AI reviews with web access, both "ready after corrections"; every finding and its outcome in `docs/curriculum/physics-mathematics/decisions.md` section 14. No human expert has reviewed it.
- [x] T6 Architecture decisions recorded and documentation published. Route: parent. Evidence: decisions 1 and 2 adopted, `docs check` clean.

## Log

- L1, L2, L3: the developer's messages, verbatim, in `odd/brief.md`.
- 2026-12-23: backlog approved and saved (40 stories, 13 phases). Stack for the first package: strict TypeScript on Node 24, chosen from the developer's experience list and the strong typing policy.
- 2026-12-23: T1 accepted. Tutor engine decision adopted as `docs/architecture/adr/0001-*`. Limits kept open: the tool list restricts the model, not the engine; long conversations, exhausted quota and expired sign-in were not tried; the live proof ran twice against the instruction to run it once.
- 2026-12-23: T2 built, 122 of 122 tests. An independent verifier, writing content from the guide alone, found that the ledger of changes accepted contradictory histories and that a planned stage could not name its works. One correction round is running.
- 2026-12-23: T2 accepted after one correction round. The format decision is recorded as proposed (`docs/architecture/adr/0002-*`) and waits for the developer; final content is not loaded before that.
- 2026-12-23: slice boundaries so far: brief and plan (4464cb7); tutor spike (7b9b4c6); content format; curriculum map. Each is one reviewable unit. Nothing is pushed.
- 2026-12-23: curriculum map corrected after two independent reviews: 20 trunk stages, 7 destinations, 7 branches, 57 trunk books. Still open: chapter numbers of Feynman I and Apostol I, the developer's own editions, and every choice of chapter that rests on a table of contents. Units are checked with the book open in stories 33 and 35.
- 2026-12-23: curriculum map committed (de1bc9b). Native review of the tutor spike (range 4464cb7..7b9b4c6, lenses risk and resilience): approved, lineage review-21019ab91ea87703. Its non-blocking findings are input for the real client in stories 13 and 14, not for the spike: mark the client unusable after a deadline, so that late text never reaches the next run; confirm that the engine behind the launcher ended before reporting "closed"; keep a kill path that works when the process listing fails; isolate errors of the `onEvent` callback; always close the engine in the proof even if the listing fails; handle the abort promise when the engine exits; commit a lockfile for whatever is kept.
- Assessed tiers: 7b9b4c6 high, reviewed and approved; 6c27754 medium, review not due (under_budget); de1bc9b passive, review not due.
- Next: the developer decides on the format decision (T6) and on closing stories 1, 12 and 32 in the backlog. Then stories 33 (model unit), 34 (split the rest of the program), 2 (independent programs) and 11 (identity).
- 2026-12-23: asked whether to approve the format decision and to close stories 1, 12 and 32, the developer answered "Si si". Decision 2 adopted; the three stories are `done` in the backlog, everything else unchanged. This feature is closed; work continues in `odd/tasks/study-base.md`.
