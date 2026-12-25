<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:docs:README.md -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# Architecture documentation

## Store

Store: `14d5f8cf-d900-4c45-9702-eb586e6e668d`

## Purpose

<!-- oa:manual:begin purpose -->
_Write this section by hand; it is preserved when the documentation is regenerated._
<!-- oa:manual:end purpose -->

## Documents

| Document | Contents | Status | Entries |
| --- | --- | --- | --- |
| [adr/](adr/) | Architecture decision records, one per decision | published | 100 |
| [context.md](context.md) | C4 level 1: the system, its actors and its external systems | empty | 0 |
| [containers.md](containers.md) | C4 level 2: the containers of the system | empty | 0 |
| [components.md](components.md) | C4 level 3: components, flows and other design elements | empty | 0 |
| [contracts.md](contracts.md) | Interfaces and contracts | empty | 0 |
| [quality.md](quality.md) | Quality attributes, constraints, non-functional requirements and fitness rules | empty | 0 |
| [risks.md](risks.md) | The risk register | published | 1 |
| [requirements.md](requirements.md) | Requirements with their traceability links | empty | 0 |
| [deployment.md](deployment.md) | Deployment nodes and environments | empty | 0 |
| [runbooks.md](runbooks.md) | Operational runbooks | empty | 0 |
| [glossary.md](glossary.md) | Glossary of terms | empty | 0 |
| [exceptions.md](exceptions.md) | Exceptions the developer accepted of the architect, with why and when to reconsider | empty | 0 |

## Decisions

- proposed: 0
- adopted: 89
- superseded: 3
- revoked: 8
- rejected: 0

- [ADR 0001: Run Gentle Shell as the tutor engine, over RPC, behind a local service](adr/0001-run-gentle-shell-as-the-tutor-engine-over-rpc-behind-a-local.md) - adopted
- [ADR 0002: Write academic programs as versioned YAML files with a shared catalogue](adr/0002-write-academic-programs-as-versioned-yaml-files-with-a-share.md) - adopted
- [ADR 0003: Local-first application: React and Vite, a small Hono service, SQLite for personal state and Markdown notes](adr/0003-local-first-application-react-and-vite-a-small-hono-service.md) - superseded by [ADR 0068](adr/0068-local-first-application-react-and-vite-a-small-hono-service.md)
- [ADR 0004: Atril artboards keep their own inline copy of tokens, base CSS and demo script](adr/0004-atril-artboards-keep-their-own-inline-copy-of-tokens-base-cs.md) - adopted
- [ADR 0005: Keep personal-store.ts as one file of 327 lines](adr/0005-keep-personal-store-ts-as-one-file-of-327-lines.md) - adopted
- [ADR 0006: Keep acts.css as one file of about 300 lines](adr/0006-keep-acts-css-as-one-file-of-about-300-lines.md) - revoked
- [ADR 0007: The session plan holds facts about the academic activity inside the application code: the pages of each section, which question goes with which page, which concept helps with each question to recall,](adr/0007-the-session-plan-holds-facts-about-the-academic-activity-ins.md) - superseded by [ADR 0050](adr/0050-retire-the-session-plan-written-in-the-application-code.md)
- [ADR 0008: Keep the Goldstein 2.2 errata in both hamilton-principle and the catalogue until that activity moves to prompts](adr/0008-keep-the-goldstein-2-2-errata-in-both-hamilton-principle-and.md) - adopted
- [ADR 0009: Should the service refuse a `writing` identifier that already belongs to a text about another reference? The guide says that sending the same `writing` again edits it, but the key of current_state is](adr/0009-should-the-service-refuse-a-writing-identifier-that-already.md) - adopted
- [ADR 0010: Keep the suggestion rules of texts and of states as two short functions](adr/0010-keep-the-suggestion-rules-of-texts-and-of-states-as-two-shor.md) - adopted
- [ADR 0011: Keep backup.ts as one module of 306 lines](adr/0011-keep-backup-ts-as-one-module-of-306-lines.md) - revoked
- [ADR 0012: Keep the read of the last journal row in both the writer and the backup module](adr/0012-keep-the-read-of-the-last-journal-row-in-both-the-writer-and.md) - adopted
- [ADR 0013: Split acts.css into one stylesheet for each act, with sheet.css for what they share](adr/0013-split-acts-css-into-one-stylesheet-for-each-act-with-sheet-c.md) - adopted
- [ADR 0014: Build every study session from the academic content and drop the session plan in code](adr/0014-build-every-study-session-from-the-academic-content-and-drop.md) - adopted
- [ADR 0015: Give the browser every session in one module built with the application](adr/0015-give-the-browser-every-session-in-one-module-built-with-the.md) - revoked
- [ADR 0016: Split backup.ts into copies.ts (read and compare), files.ts (shared file helpers) and known-branches.ts (the kept answers)](adr/0016-split-backup-ts-into-copies-ts-read-and-compare-files-ts-sha.md) - adopted
- [ADR 0017: Read the stage titles of the career from the curriculum map until the program lists its planned stages](adr/0017-read-the-stage-titles-of-the-career-from-the-curriculum-map.md) - revoked
- [ADR 0018: Leave the home without a state for a program that has no written steps](adr/0018-leave-the-home-without-a-state-for-a-program-that-has-no-wri.md) - revoked
- [ADR 0019: Keep restoreBackup as one function with nested cleanup blocks](adr/0019-keep-restorebackup-as-one-function-with-nested-cleanup-block.md) - adopted
- [ADR 0020: Keep the wording of invalid requests in both study.ts and study-api.ts](adr/0020-keep-the-wording-of-invalid-requests-in-both-study-ts-and-st.md) - adopted
- [ADR 0021: Keep the equivalence levels written out in the HTTP protocol](adr/0021-keep-the-equivalence-levels-written-out-in-the-http-protocol.md) - adopted
- [ADR 0022: Keep the order of the copy that is ahead in protocol.ts apart from byWhatIsSaved](adr/0022-keep-the-order-of-the-copy-that-is-ahead-in-protocol-ts-apar.md) - adopted
- [ADR 0023: ADRs 0013, 0014 and 0016 say in their text that they take the place of decisions 6, 7 and 11. The published register still shows both sides as adopted, with 'superseded: 0' and 'Superseded by: none'.](adr/0023-adrs-0013-0014-and-0016-say-in-their-text-that-they-take-the.md) - adopted
- [ADR 0024: Start Atril with a per-user scheduled task and a supervisor of its own](adr/0024-start-atril-with-a-per-user-scheduled-task-and-a-supervisor.md) - adopted
- [ADR 0025: Translate what the service says with a table of sentences in deploy](adr/0025-translate-what-the-service-says-with-a-table-of-sentences-in.md) - adopted
- [ADR 0026: Write the five session details out in each schema list instead of generating the lists](adr/0026-write-the-five-session-details-out-in-each-schema-list-inste.md) - adopted
- [ADR 0027: Keep the rule that chooses the version of a text inside personal-store.ts](adr/0027-keep-the-rule-that-chooses-the-version-of-a-text-inside-pers.md) - adopted
- [ADR 0028: Keep the walk over texts of old identifiers in both #unplacedIn and #textSuggestions](adr/0028-keep-the-walk-over-texts-of-old-identifiers-in-both-unplaced.md) - revoked
- [ADR 0029: Keep the small record helper in both session-state.ts and records.ts](adr/0029-keep-the-small-record-helper-in-both-session-state-ts-and-re.md) - adopted
- [ADR 0030: When a question was split into several, and the person moves an old text to one of its successors, should the browser keep offering that text for the other successors? `apply` removes it from `unplace](adr/0030-when-a-question-was-split-into-several-and-the-person-moves.md) - adopted
- [ADR 0031: Keep the limit of a passage title in translate.ts as well as in the schema of the service](adr/0031-keep-the-limit-of-a-passage-title-in-translate-ts-as-well-as.md) - adopted
- [ADR 0032: Keep translate.ts as one file of 303 lines](adr/0032-keep-translate-ts-as-one-file-of-303-lines.md) - adopted
- [ADR 0033: keeper.ts begins with 594 lines, about twice the size at which this project looks at a file, and no reason is recorded as there was for translate.ts (303) and personal-store.ts (327). Its class sends](adr/0033-keeper-ts-begins-with-594-lines-about-twice-the-size-at-whic.md) - adopted
- [ADR 0034: When an older study took the place of the one there was, and the person goes on working and only later presses 'bring back', should the old marks (state of the step, how far one read, page, judgement)](adr/0034-when-an-older-study-took-the-place-of-the-one-there-was-and.md) - adopted
- [ADR 0035: Keep the page size of the history in keeper.ts as well as in the schema of the service](adr/0035-keep-the-page-size-of-the-history-in-keeper-ts-as-well-as-in.md) - adopted
- [ADR 0036: Check the digests of a copy with unknown values each time that the state of the copies is read](adr/0036-check-the-digests-of-a-copy-with-unknown-values-each-time-th.md) - adopted
- [ADR 0037: Keep the walk over the wordings of a text inside personal-store.ts](adr/0037-keep-the-walk-over-the-wordings-of-a-text-inside-personal-st.md) - adopted
- [ADR 0038: Keep the rule of the first opening of an answer inside study.ts](adr/0038-keep-the-rule-of-the-first-opening-of-an-answer-inside-study.md) - adopted
- [ADR 0039: Keep the order between a text and its answer inside export.ts](adr/0039-keep-the-order-between-a-text-and-its-answer-inside-export-t.md) - adopted
- [ADR 0040: Keep every interface text in texts.ts, with those of the saving and the copies](adr/0040-keep-every-interface-text-in-texts-ts-with-those-of-the-savi.md) - adopted
- [ADR 0041: Keep App as one component of about 90 lines](adr/0041-keep-app-as-one-component-of-about-90-lines.md) - adopted
- [ADR 0042: Keep one walk over the versions of a text, with a flag for going past deletions](adr/0042-keep-one-walk-over-the-versions-of-a-text-with-a-flag-for-go.md) - adopted
- [ADR 0043: Keep the rule of where an attempt's answer can be opened in both Attempt.tsx and study/home.ts](adr/0043-keep-the-rule-of-where-an-attempt-s-answer-can-be-opened-in.md) - adopted
- [ADR 0044: Keep the rule of a public name in deploy/src/config.ts as well as in the service](adr/0044-keep-the-rule-of-a-public-name-in-deploy-src-config-ts-as-we.md) - adopted
- [ADR 0045: Recognise that a release is older than the study by its shared sentence](adr/0045-recognise-that-a-release-is-older-than-the-study-by-its-shar.md) - adopted
- [ADR 0046: Let the person choose whether the scheduled task of Atril has a logon trigger](adr/0046-let-the-person-choose-whether-the-scheduled-task-of-atril-ha.md) - adopted
- [ADR 0047: Keep the path of the Windows system folder written where each program is run](adr/0047-keep-the-path-of-the-windows-system-folder-written-where-eac.md) - adopted
- [ADR 0048: Keep the GitHub commands of the person inside deploy/src/cli.ts](adr/0048-keep-the-github-commands-of-the-person-inside-deploy-src-cli.md) - adopted
- [ADR 0049: Let recuperar --github look in GitHub and the main folder of copies, and not in the configured second folder](adr/0049-let-recuperar-github-look-in-github-and-the-main-folder-of-c.md) - adopted
- [ADR 0050: Retire the session plan written in the application code](adr/0050-retire-the-session-plan-written-in-the-application-code.md) - adopted
- [ADR 0051: Keep the signs of an earlier study in deploy/src/cli.ts as well as in the service](adr/0051-keep-the-signs-of-an-earlier-study-in-deploy-src-cli-ts-as-w.md) - adopted
- [ADR 0052: Read the stages, their reasons and readings, and the books of a career from docs/curriculum until the program lists them](adr/0052-read-the-stages-their-reasons-and-readings-and-the-books-of.md) - revoked
- [ADR 0053: Keep the split of a problem's title into name and statement in both journal-rows.ts and export.ts](adr/0053-keep-the-split-of-a-problem-s-title-into-name-and-statement.md) - adopted
- [ADR 0054: Keep the search of each title through the whole list in GET /programs/:program](adr/0054-keep-the-search-of-each-title-through-the-whole-list-in-get.md) - adopted
- [ADR 0055: Keep the E01 and E02 tables of 01-05.md as they are while the reading plans carry the finer order](adr/0055-keep-the-e01-and-e02-tables-of-01-05-md-as-they-are-while-th.md) - adopted
- [ADR 0056: Keep the E03 and E04 tables of 01-05.md as they are while their reading plans carry the finer order](adr/0056-keep-the-e03-and-e04-tables-of-01-05-md-as-they-are-while-th.md) - adopted
- [ADR 0057: Keep the E05 table of 01-05.md and the related map documents as they are while the stage 5 reading plan carries the choice and order of readings](adr/0057-keep-the-e05-table-of-01-05-md-and-the-related-map-documents.md) - adopted
- [ADR 0058: Keep the E06 table of 06-10.md and the related map documents as they are while the stage 6 reading plan carries the choice and order of readings](adr/0058-keep-the-e06-table-of-06-10-md-and-the-related-map-documents.md) - adopted
- [ADR 0059: Keep the numbers of stages and phases written in the texts of the program](adr/0059-keep-the-numbers-of-stages-and-phases-written-in-the-texts-o.md) - adopted
- [ADR 0060: Stages 3 to 6 enter content/ with the works of the old map tables (Griffiths and Olver; Pugh; Callen, Kardar, Blitzstein–Hwang and Wasserman; Shankar, Kardar and Norsen). Their newer reading plans say](adr/0060-stages-3-to-6-enter-content-with-the-works-of-the-old-map-ta.md) - superseded by [ADR 0088](adr/0088-stages-3-to-6-of-content-list-the-works-of-their-reviewed-re.md)
- [ADR 0061: Give the browser a light index and load each session and each problem as a module of its own](adr/0061-give-the-browser-a-light-index-and-load-each-session-and-eac.md) - adopted
- [ADR 0062: Keep the list of the person's own books in packages/web/build/own-books.ts until the study service has a place for it](adr/0062-keep-the-list-of-the-person-s-own-books-in-packages-web-buil.md) - adopted
- [ADR 0063: Keep the styles of the phases, the light reading and the whole library in problem.css until the new look](adr/0063-keep-the-styles-of-the-phases-the-light-reading-and-the-whol.md) - revoked
- [ADR 0064: Keep the branch of the problem screen inside App, with its body in OnPaper](adr/0064-keep-the-branch-of-the-problem-screen-inside-app-with-its-bo.md) - adopted
- [ADR 0065: Keep translate.ts as one file now that it also records marks, hints and problems](adr/0065-keep-translate-ts-as-one-file-now-that-it-also-records-marks.md) - adopted
- [ADR 0066: Keep the E07 table of 06-10.md and the related map documents as they are while the stage 7 reading plan carries the choice and order of readings](adr/0066-keep-the-e07-table-of-06-10-md-and-the-related-map-documents.md) - adopted
- [ADR 0067: The mandatory policy 'Strong typing' forbids escape hatches that silence the type checker. The prototype has three: `parse(...) as T` in construir.ts, over five hand-written interfaces that repeat the](adr/0067-the-mandatory-policy-strong-typing-forbids-escape-hatches-th.md) - adopted
- [ADR 0068: Local-first application: React and Vite, a small Hono service, and SQLite for the personal state and the notes](adr/0068-local-first-application-react-and-vite-a-small-hono-service.md) - adopted
- [ADR 0069: Keep the listing of a program's phases in both titles.ts and summary.ts](adr/0069-keep-the-listing-of-a-program-s-phases-in-both-titles-ts-and.md) - adopted
- [ADR 0070: Keep translate.ts whole with the notes of a phase as a third kind of subject](adr/0070-keep-translate-ts-whole-with-the-notes-of-a-phase-as-a-third.md) - adopted
- [ADR 0071: Keep the rule of a closed phase in both study/route.ts and the summary of the service](adr/0071-keep-the-rule-of-a-closed-phase-in-both-study-route-ts-and-t.md) - adopted
- [ADR 0072: Keep App as the one component from an address to a screen, now with a single frame in Shell](adr/0072-keep-app-as-the-one-component-from-an-address-to-a-screen-no.md) - adopted
- [ADR 0073: Marking a session with a book as read also records all its chapters as read. Undoing that mark opens the session again, but its chapters stay read in the study for ever, because chaptersTakenBack only](adr/0073-marking-a-session-with-a-book-as-read-also-records-all-its-c.md) - adopted
- [ADR 0074: In Notas, the link of a doubt written in a session with questions records `go-to` at its page. In a session that is already finished, `go-to` sets `closed: null`, so only looking at where a doubt was](adr/0074-in-notas-the-link-of-a-doubt-written-in-a-session-with-quest.md) - adopted
- [ADR 0075: The bar and the home both say 'dudas abiertas' but count them by different rules. The home uses openDoubts of the service, which has every unresolved doubt. The bar counts the doubts of notesOf, which](adr/0075-the-bar-and-the-home-both-say-dudas-abiertas-but-count-them.md) - adopted
- [ADR 0076: Keep the markup of the texts from before beginning again in each of the three screens that show them](adr/0076-keep-the-markup-of-the-texts-from-before-beginning-again-in.md) - adopted
- [ADR 0077: A cancel while the engine is being reset waits for that reset, up to replyMs](adr/0077-a-cancel-while-the-engine-is-being-reset-waits-for-that-rese.md) - adopted
- [ADR 0078: Keep the E10 to E16 tables of the map and the related map documents as they are while the reading plans of stages 10 to 16 carry the choice and order of readings](adr/0078-keep-the-e10-to-e16-tables-of-the-map-and-the-related-map-do.md) - adopted
- [ADR 0079: Keep the small plural helper in both cli.ts and coverage.ts](adr/0079-keep-the-small-plural-helper-in-both-cli-ts-and-coverage-ts.md) - adopted
- [ADR 0080: Keep the E17 to E19 texts of the map and the related map documents as they are while the reading plans of stages 17 to 19 carry the choice and order of readings](adr/0080-keep-the-e17-to-e19-texts-of-the-map-and-the-related-map-doc.md) - adopted
- [ADR 0081: Move sendApart from cli.ts to deploy/src/github/send-apart.ts](adr/0081-move-sendapart-from-cli-ts-to-deploy-src-github-send-apart-t.md) - adopted
- [ADR 0082: Give the path of powershell.exe one owner in deploy/src/run.ts](adr/0082-give-the-path-of-powershell-exe-one-owner-in-deploy-src-run.md) - adopted
- [ADR 0083: Keep talk.ts whole as the one owner of the state of the conversation with the tutor](adr/0083-keep-talk-ts-whole-as-the-one-owner-of-the-state-of-the-conv.md) - adopted
- [ADR 0084: Let load.ts own the page size of the history in the web](adr/0084-let-load-ts-own-the-page-size-of-the-history-in-the-web.md) - adopted
- [ADR 0085: Keep the E20 text, the destinations and branches document and the related map documents as they are while the new reading plans carry the choice and order of readings](adr/0085-keep-the-e20-text-the-destinations-and-branches-document-and.md) - adopted
- [ADR 0086: Keep the claim of outgoing questions inside talk.ts now that it has 543 lines](adr/0086-keep-the-claim-of-outgoing-questions-inside-talk-ts-now-that.md) - adopted
- [ADR 0087: Keep the threads text and the related map documents as they are while the plans of H1 to H3 carry the choice and order of readings](adr/0087-keep-the-threads-text-and-the-related-map-documents-as-they.md) - adopted
- [ADR 0088: Stages 3 to 6 of content/ list the works of their reviewed reading plans](adr/0088-stages-3-to-6-of-content-list-the-works-of-their-reviewed-re.md) - adopted
- [ADR 0089: Keep the works and their sections listed in the written stage 2, next to its 65 readings](adr/0089-keep-the-works-and-their-sections-listed-in-the-written-stag.md) - adopted
- [ADR 0090: Keep the strokes of each book on the home from the service while its text is counted in the browser](adr/0090-keep-the-strokes-of-each-book-on-the-home-from-the-service-w.md) - adopted
- [ADR 0091: Count a reading as optional in the whole programme when any of its routes marks it so](adr/0091-count-a-reading-as-optional-in-the-whole-programme-when-any.md) - adopted
- [ADR 0092: Keep the stage 1 gap tables inside each book's card file until the stage 1 plan is rewritten](adr/0092-keep-the-stage-1-gap-tables-inside-each-book-s-card-file-unt.md) - adopted
- [ADR 0093: Keep the E01 text and the related map documents as they are while the rewritten stage 1 plan carries the choice of books](adr/0093-keep-the-e01-text-and-the-related-map-documents-as-they-are.md) - adopted
- [ADR 0094: Keep the works and their sections listed in the rewritten stage 1, next to its 92 readings](adr/0094-keep-the-works-and-their-sections-listed-in-the-rewritten-st.md) - adopted
- [ADR 0095: Let the good hints go first when a rewritten statement leaves the old ones on a wrong road](adr/0095-let-the-good-hints-go-first-when-a-rewritten-statement-leave.md) - adopted
- [ADR 0096: Keep the rule of the main book written directly in readingsOfBooks and not through mainBookOf](adr/0096-keep-the-rule-of-the-main-book-written-directly-in-readingso.md) - adopted
- [ADR 0097: Leave the lines of stages 4, 8 and 11 that point to the old stage 3 for a later change, listed with their replacements](adr/0097-leave-the-lines-of-stages-4-8-and-11-that-point-to-the-old-s.md) - adopted
- [ADR 0098: Keep two definitions of what left the route: no scope in the service, no main route in the web build](adr/0098-keep-two-definitions-of-what-left-the-route-no-scope-in-the.md) - adopted
- [ADR 0099: Keep the works and their sections listed in the written stage 3, next to its 57 readings](adr/0099-keep-the-works-and-their-sections-listed-in-the-written-stag.md) - adopted
- [ADR 0100: Keep the reading on the electric potential before the one on Gauss's law, with a warning for whoever reads Halliday](adr/0100-keep-the-reading-on-the-electric-potential-before-the-one-on.md) - adopted
