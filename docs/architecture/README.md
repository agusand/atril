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
| [adr/](adr/) | Architecture decision records, one per decision | published | 12 |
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
- adopted: 12
- superseded: 0
- revoked: 0
- rejected: 0

- [ADR 0001: Run Gentle Shell as the tutor engine, over RPC, behind a local service](adr/0001-run-gentle-shell-as-the-tutor-engine-over-rpc-behind-a-local.md) - adopted
- [ADR 0002: Write academic programs as versioned YAML files with a shared catalogue](adr/0002-write-academic-programs-as-versioned-yaml-files-with-a-share.md) - adopted
- [ADR 0003: Local-first application: React and Vite, a small Hono service, SQLite for personal state and Markdown notes](adr/0003-local-first-application-react-and-vite-a-small-hono-service.md) - adopted
- [ADR 0004: Atril artboards keep their own inline copy of tokens, base CSS and demo script](adr/0004-atril-artboards-keep-their-own-inline-copy-of-tokens-base-cs.md) - adopted
- [ADR 0005: Keep personal-store.ts as one file of 327 lines](adr/0005-keep-personal-store-ts-as-one-file-of-327-lines.md) - adopted
- [ADR 0006: Keep acts.css as one file of about 300 lines](adr/0006-keep-acts-css-as-one-file-of-about-300-lines.md) - adopted
- [ADR 0007: The session plan holds facts about the academic activity inside the application code: the pages of each section, which question goes with which page, which concept helps with each question to recall,](adr/0007-the-session-plan-holds-facts-about-the-academic-activity-ins.md) - adopted
- [ADR 0008: Keep the Goldstein 2.2 errata in both hamilton-principle and the catalogue until that activity moves to prompts](adr/0008-keep-the-goldstein-2-2-errata-in-both-hamilton-principle-and.md) - adopted
- [ADR 0009: Should the service refuse a `writing` identifier that already belongs to a text about another reference? The guide says that sending the same `writing` again edits it, but the key of current_state is](adr/0009-should-the-service-refuse-a-writing-identifier-that-already.md) - adopted
- [ADR 0010: Keep the suggestion rules of texts and of states as two short functions](adr/0010-keep-the-suggestion-rules-of-texts-and-of-states-as-two-shor.md) - adopted
- [ADR 0011: Keep backup.ts as one module of 306 lines](adr/0011-keep-backup-ts-as-one-module-of-306-lines.md) - adopted
- [ADR 0012: Keep the read of the last journal row in both the writer and the backup module](adr/0012-keep-the-read-of-the-last-journal-row-in-both-the-writer-and.md) - adopted
