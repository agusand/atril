<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:3@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0003: Local-first application: React and Vite, a small Hono service, SQLite for personal state and Markdown notes

## Status

- Status: superseded by [ADR 0068](0068-local-first-application-react-and-vite-a-small-hono-service.md)
- Revision: 2

## Context

One user with several devices, data that must last decades, undo and history, backups, notes that outlive the software, offline study in a later phase, and no overengineering or commercial service (odd/brief.md sections 10, 14, 24, 35, 36 and 37).

## Decision

The application is a React single-page PWA built with Vite. A small Hono service on Node 24, listening only on the loopback address of the home computer and published to the developer's devices through Tailscale Serve, owns all data. Personal state lives in one SQLite file through node:sqlite, as current-state tables plus one append-only journal written in the same transaction. Notes are Markdown files with frontmatter; the database only indexes them. Validated content goes to a second, disposable database. State is keyed by content identifiers, which are never rewritten: old ones are resolved through the content ledger when reading. Formulas are written in TeX and rendered with KaTeX.

## Rationale

One local service with one database file gives transactions, history and simple backups, and keeps the main copy out of browser storage that can be evicted. SQLite has a stable format meant to be read for decades. Markdown files stay readable without the application. React and TypeScript are known to the developer.

## Consequences

The computer must be on until offline study arrives in story 28. node:sqlite is a release candidate, so it stays behind one storage module. A note and its index are not saved atomically. Tailscale Serve already publishes another application of the developer at its root, so this one uses its own port. Every write carries a client-made identifier, a device and a time, so that later synchronization does not need a rewrite. The computer has one disk and the place of the second backup copy is still undecided: until then a disk failure loses everything.

## Alternatives considered

- **IndexedDB first with synchronization**: It puts the main copy in browser storage that can be evicted and needs synchronization from the first day
- **Full event sourcing**: Event versions and replayed projections cost too much for one user; the journal gives the history
- **A full-stack framework such as Next or SvelteKit**: Server rendering is not needed and it ties the data service to the release cycle of the interface
- **Notes as database rows**: The developer wants to edit them outside the application
- **Angular**: The developer knows it too, but it is heavier for an application centred on reading

## Evidence

- [supports] docs/research/stack-and-personal-state.md: Options compared with current official documentation. On the developer computer, SQLite 3.54.1 through node:sqlite passed accent-insensitive search, rollback, and two backup methods with integrity check

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:8@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:11@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 3
- Derived level: 3
- Factors: impact high, reversibility medium, uncertainty medium, scope medium
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Asked '¿Aprobás esta base para la aplicación? React con Vite en la pantalla, un servicio pequeño en Node (Hono) en tu PC y tu progreso en un único archivo SQLite, con historial de cada cambio para poder deshacer.' the developer chose 'Sí, la apruebo (recomendada)'; for notes, 'Sí, como archivos Markdown (recomendada)'; for the second backup copy, 'Lo decido más adelante' (2026-12-23)

## Supersession chain

- Supersedes: none
- Superseded by: [ADR 0068](0068-local-first-application-react-and-vite-a-small-hono-service.md)

## Provenance

- Origin: architecture
- Recorded by: developer Agustín Andreacchi
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
