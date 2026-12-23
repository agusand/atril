# T5: stack and personal-state options

Dates are npm or Node release dates as observed. **[F]** marks a fact I read in a source, **[J]** my judgement. The comparison was made from sources, without running anything; the later check on the developer's computer is in the section "Checked on the developer's computer".

## 1. Personal state

**Recommendation [J]:** one SQLite file, `personal.db`, through `node:sqlite`. Keep current-state tables plus one append-only `change` table, both written in the same transaction.

**Facts**
- `node:sqlite` has needed no flag since 23.4 and 22.13, and is a **release candidate** since 24.15.0, not yet stable ([Node 24 docs](https://nodejs.org/docs/latest-v24.x/api/sqlite.html)). The installed 24.22.3 includes that. The latest 24.x is 24.24.0 (2026-12-07), a security release ([index](https://nodejs.org/dist/index.json)).
- It has a `backup()` function (23.8), is synchronous, and enables `defensive` by default since 24.14 ([same docs](https://nodejs.org/docs/latest-v24.x/api/sqlite.html)).
- Node builds it with FTS5 ([sqlite.gyp](https://raw.githubusercontent.com/nodejs/node/v24.24.0/deps/sqlite/sqlite.gyp)).
- SQLite is a US Library of Congress recommended storage format for datasets ([source](https://www.sqlite.org/locrsf.html)). Its developers plan to support it to 2050 ([LTS](https://www.sqlite.org/lts.html)), and the file format dates from 3.0.0 in 2004 ([format](https://www.sqlite.org/fileformat2.html)).
- Copying a live database file can leave a bad backup after a failure. The online backup API or `VACUUM INTO` avoid this ([backup](https://www.sqlite.org/backup.html)).

**What to store [J]**

| Kind | Examples | Form |
|---|---|---|
| Facts that happened | reading session, attempt, answer, evaluation, hint used | immutable rows |
| Current state | status, current page, pending or difficulty marks, active or paused program | one row per (entity, field) |
| Journal | every write to the above | `change` row with old and new value |

- **Undo and corrections:** append a compensating change. Never delete history.
- **Migrations:** numbered SQL files tracked by `PRAGMA user_version`. Take a backup before each one. No migration library.
- **Backup:** `VACUUM INTO` or `backup()` to a dated file, bundled with notes and attachments, daily and before migrations. Restore means unpacking into an empty data folder. Test that in CI or a test file.
- **Decades:** also export JSON Lines and Markdown, including the titles of the referenced content, so the export reads without the application or the content files.
- **Typing:** decode rows with Zod. No casts.
- **Location:** outside the repository and outside synced folders such as OneDrive. SQLite documents hazards on network filesystems ([source](https://www.sqlite.org/useovernet.html)).

**Content identifiers [J, on facts from the package]**
- Key state by the typed reference (`activity:x`, `part:w/e/ch07`, `concept:y`).
- **Never rewrite stored references on load.** Resolve them through the ledger when reading. Retired identifiers are never reused (content README), so the old reference stays unambiguous.
- `full` equivalence with a single successor can display as carried over. `partial`, `none`, splits and retirements become a suggestion the learner decides on, and that decision is recorded as a change. The README says equivalence "only informs".
- A `Ledger` class with `outcomeOf` and `currentSuccessorsOf` already exists in `packages/academic-content/src/ledger.ts`, but `src/index.ts` does not export it. T6 needs that export.

**Sharing [J]:** reading progress keys on edition or part, and concept state on the concept, so both programs see them. Activity state is per activity, so it stays per program.

**Validated content:** a second, disposable `content.db`, rebuilt when file hashes change and never backed up. On invalid content, keep serving the last valid build and show the problems.

**Rejected**
- **better-sqlite3 13.2.0** (2026-11-14, [npm](https://registry.npmjs.org/better-sqlite3)): mature, but a native addon to rebuild across Node versions. It is the fallback if the release-candidate API breaks.
- **Plain JSON or YAML files:** no transactions or queries, so you would rebuild a database.
- **IndexedDB first with sync** (for example Dexie 4.4.7): puts the main copy in evictable browser storage and requires sync from day one.
- **Full event sourcing:** event versioning and replayed projections for one user. The journal gives history and sync at far lower cost.

## 2. Notes

**Recommendation [J]:** Markdown files are the source of truth, one per note, in `data/notes/`. Frontmatter holds `id` and the content references. The database holds only a rebuildable FTS5 index and the previous revisions.

- **Facts:** Obsidian stores notes as plain Markdown files in a folder and refreshes on external changes ([Obsidian help source](https://raw.githubusercontent.com/obsidianmd/obsidian-help/master/en/Files%20and%20folders/How%20Obsidian%20stores%20data.md)). FTS5 supports external-content tables ([docs](https://www.sqlite.org/fts5.html)).
- **Search:** index on save, and rescan changed files at start. Choose a tokenizer that ignores Spanish accents (`unicode61 remove_diacritics`), and test it.
- **Backups:** the archive must hold both the database snapshot and the notes folder.
- **Cost:** a note and its database records are not written atomically, and on Windows a rename can fail while another program holds the file. Write to a temporary file, then rename, and report failures.
- **Rejected:** rows in the database. They give simpler transactions and merging, but Obsidian compatibility would become an export, and brief §14 asks for a knowledge base that outlives the software. Choose rows if you will never edit outside the application.

## 3. Server

**Recommendation [J]:** Hono with `@hono/node-server`, server-sent events (SSE) for the tutor, plain POST for send and cancel, listening on `127.0.0.1` only.

- **Facts:** Hono's latest is 5.0.5, with no runtime dependencies listed ([dist-tags](https://registry.npmjs.org/-/package/hono/dist-tags), [manifest](https://registry.npmjs.org/hono/latest)). `@hono/node-server` is 2.1.13 (2026-12-15, [npm](https://registry.npmjs.org/@hono/node-server)). Hono has `streamSSE` ([streaming](https://hono.dev/docs/helpers/streaming)).
- Without HTTP/2, SSE is limited to 6 connections per browser ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)). Use one stream per tab, only while the tutor answers.
- **Rejected:**
  - **Plain `node:http`:** you would hand-write routing, static files, ranges and body limits.
  - **Fastify 5.12.10** (2026-12-15, [npm](https://registry.npmjs.org/fastify); 6 is in pre-release): a sound second choice with a larger plugin surface.
  - **Full-stack frameworks:** they tie the data service to the UI's release cycle.
  - **WebSockets** (`ws` 8.23.4): nothing here needs a two-way stream.

**Security [J]:** check `Host` and `Origin` and limit sizes. Serve adds `Tailscale-User-Login` and strips incoming copies of it ([Serve](https://tailscale.com/kb/1312/serve)). Requiring your login there is a cheap gate. Devices you share to others also reach Serve, per the same page. A local process can forge the header, so it does not replace the session token the feasibility report recommends.

## 4. Frontend

**Recommendation [J]:** a React single-page app built with Vite, with plain CSS (variables and modules).

- **Facts:** React's latest is 19.3 ([versions](https://react.dev/versions); npm 19.3.1). Vite gets regular patches on 8.4, with backports to some older minors ([releases](https://vite.dev/releases); npm 8.4.5). Its majors follow Node's end-of-life schedule, roughly yearly.
- **Longevity [J]:** keep domain logic in framework-free TypeScript, keep the dependency list short, and budget a yearly upgrade.
- **Rejected:**
  - **Next and SvelteKit:** server rendering and SEO are not needed. SvelteKit 3.7.0 (2026-12-22) shows the major-version churn ([npm](https://registry.npmjs.org/@sveltejs/kit)).
  - **Svelte 5.63:** less code, but not in your stack.
  - **Angular:** you know it, and its release discipline is a fair argument, but it is heavier for a reading-centred app.
  - **Server-rendered HTML:** smallest, but offline would force a rewrite.

## 5. PWA over Tailscale

**Facts**
- HTTPS needs MagicDNS and the HTTPS setting enabled. Machine and tailnet DNS names are then published in public certificate logs ([HTTPS](https://tailscale.com/kb/1153/enabling-https)).
- Certificates last 90 days. Files made with `tailscale cert` must be renewed by you (same page).
- `tailscale serve --bg` persists across reboots ([serve CLI](https://tailscale.com/kb/1242/tailscale-serve)).
- Chrome and Edge install PWAs on Windows ([web.dev](https://web.dev/learn/pwa/installation)). Installability needs a manifest ([MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)).
- Safari deletes script-writable storage, service worker included, after 7 days of Safari use without interaction. Home Screen apps keep their own counter ([WebKit](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)).
- WebKit may evict data under quota or storage pressure. `navigator.storage.persist()` is granted by heuristics such as running as a Home Screen app ([WebKit](https://webkit.org/blog/14403/updates-to-storage-policy/)).
- Safari has no Background Sync ([caniuse](https://caniuse.com/background-sync)).

**Recommendation [J]:** `tailscale serve --bg` in front of the loopback port. I infer that Serve renews its own certificates, but the page does not say so for Serve. Verify it. On iPad and Android, add to the Home Screen.

**Needed from day one [J]**
- One stable origin. Renaming the machine or tailnet creates a new origin, and unsynced browser data stays behind.
- All assets, including fonts, served locally.
- A service worker that caches the app shell and has an explicit update prompt (`vite-plugin-pwa` 2.0.0, 2026-10-03, [guide](https://vite-pwa-org.netlify.app/guide/)).
- Writes go through one client function that sends change operations with client-generated ids.
- The API carries a protocol version.
- The server stays authoritative. The browser holds only a cache and, later, an outbox that sends on app open and on reconnect.

## 6. Formulas

**Recommendation [J]:** KaTeX, with TeX kept as the source and rendering behind one module.

| | Facts | Judgement |
|---|---|---|
| **KaTeX 0.19.1** (2026-10-23, [npm](https://registry.npmjs.org/katex)) | Outputs HTML plus MathML by default ([options](https://katex.org/docs/options)); ships woff2 fonts ([fonts](https://katex.org/docs/font)) | Fast, synchronous, predictable offline |
| **MathJax 4.1.3** (2026-07-03, [npm](https://registry.npmjs.org/mathjax)) | Speech, Braille and expression exploration ([a11y](https://docs.mathjax.org/en/latest/basic/accessibility.html)); line breaking ([v4](https://docs.mathjax.org/en/latest/upgrading/whats-new-4.0.html)) | Better accessibility and narrow screens, heavier setup |
| **Native MathML** | Chrome and Edge 109+, Safari 10+ ([caniuse](https://caniuse.com/mathml), [MathML Core](https://www.w3.org/TR/mathml-core/)) | No JavaScript, but quality varies by engine and font |

Keep KaTeX's `trust` off for tutor and note text ([security](https://katex.org/docs/security)). Make wide display formulas scroll on phones. Switch to MathJax if the model unit shows that breaking or screen-reader support matters.

## 7. Synchronization later

**Fix now [J]**
- A `deviceId` per installation. The server is a device too.
- UUIDs for changes, facts and notes. `crypto.randomUUID()` v4 is enough, since order does not come from the id. UUIDv7 is the time-ordered option ([RFC 9562](https://www.rfc-editor.org/rfc/rfc9562.html)).
- Change shape: `{ changeId, deviceId, occurredAt (UTC, ms), entity, operation, payload, baseSeq }`. The server adds `seq`.
- Operations express intent ("set page 112", "set status") and are idempotent by `changeId`.
- Deletions are changes too.
- A device pulls "changes since `seq`".

**Merge rules when story 28 arrives [J]**
- Facts are unioned.
- State fields take the latest `occurredAt`, and the losing value stays in history.
- A note edit carries its base revision hash. On a mismatch, keep both copies.

**Do not build yet:** offline queue, CRDTs, vector or hybrid clocks, peer-to-peer sync, merge UI, multi-user.

## 8. Packages

```text
packages/academic-content   existing; also export Ledger
packages/study-protocol     change and API schemas, ledger-independent types; browser-safe
packages/server             storage, migrations, content.db, HTTP, backup; tutor later
packages/web                React PWA
```

`study-protocol` has two users only once `web` exists, so create it then [J]. Data lives outside all packages. `web` must not import the content loader, which uses `node:fs`. Node 24 type stripping has been stable since 24.12 and accepts erasable syntax only ([docs](https://nodejs.org/docs/latest-v24.x/api/typescript.html)).

## How the pieces fit

```text
content YAML --validate--> content.db (disposable)
                               |
phone/iPad/PC PWA --HTTPS--> tailscale serve --> 127.0.0.1 Hono service
  React, KaTeX, cache                             |-- personal.db (state + journal)
                                                  |-- notes/*.md (+ FTS index)
                                                  |-- backup archive + readable export
                                                  '-- Gentle Shell over RPC (SSE to browser)
```

## Decisions for the developer

1. Will you edit notes in Obsidian or another editor? If not, database rows are simpler.
2. Do you accept enabling Tailscale HTTPS, which publishes the machine's DNS name in public certificate logs? Choose a neutral name first.
3. Where should the second copy of backups go: another disk or another device? A backup on the same computer does not survive its disk.

The stack was approved on 2026-12-23: see ADR 0003. Notes are Markdown files; the place of the second backup copy is still undecided.

## Checked on the developer's computer (2026-12-23)

Run by the parent session in a temporary folder, with the installed Node 24.22.3:

- `node:sqlite` works with SQLite 3.54.1.
- **Search without accents:** an FTS5 table with the tokenizer `unicode61 remove_diacritics 2` found "La acción estacionaria y la ecuación de Euler" with the query `accion ecuacion`.
- **Rollback:** a row inserted in a transaction that was rolled back was gone.
- **Backups:** the copies made with `backup()` and `VACUUM INTO` opened read-only, held the row, and answered `ok` to `PRAGMA integrity_check`.
- **Tailscale:** it is running, with MagicDNS and HTTPS on. Its root address already serves another application of the developer, so this one uses its own port.
- **Disk:** the computer has a single physical disk.

## Risks
- `node:sqlite` is a release candidate, so keep it behind one storage module.
- The computer asleep or off means no access until story 28.
- Sessions that only read physical books produce little data, so losing an unsynced device later would be easy to miss.
- External note edits can break frontmatter. Report it and never overwrite.
- Hono 5 is a recent major as far as the dist-tags show (5.0.0 is at release candidate under `next`, with 4.x as `latest-4`). I did not check its release date or migration notes; do so before pinning.
- Not verified: serving this application through Tailscale on its own port, certificate renewal by Serve, and installation on the developer's phone and tablet.

## First slice

**Scope:** two tiny programs sharing one work and one concept, the loader into `content.db`, `personal.db` with its journal, and a minimal API with tests. No UI, tutor or notes.

**It proves**
1. Progress on the shared chapter and concept appears in both programs, from one stored row each.
2. Activity status in one program does not affect the other.
3. An identifier renamed through `changes` keeps its progress, with the stored reference unchanged. A split produces a suggestion instead of an automatic carry-over.
4. Adding the second program touches no code.
5. Undo restores the previous value and keeps the history.
6. A backup restored into an empty folder gives the same export.

A follow-up slice should prove the install path: one page with a formula, served through `tailscale serve`, installed on the iPad.
