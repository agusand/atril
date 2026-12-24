# Study app: the study experience in the real application

Objective: replace the flat look with an experience worth sitting down for, built as the React application of decision 3 and judged by using it. Backlog stories 11 (P11) and 4 (P4). Branch: `feature/foundations`. Delivery strategy: `ask-on-risk` (nothing is pushed without the developer).
Test runner: `node --test` for logic and a real browser for the experience. No CI yet.

## Specs

- S1. L4 in `odd/brief.md`, verbatim: "El look and fill no me termina de gustar [...] Es muy chato, solo se diferencian por cambios en las fonts, la ux es pesima. No se por que usaste html, siendo 2026 deberiamos hacer solo SPAs, son mucho mas optimas, para algo tanto framework." From now on screens are shown in the running React application, never as static HTML pages.
- S2. Brief 21 and 22: "Quiero sentir que estoy entrando en mi propia biblioteca académica y espacio de estudio." Elegant, sober, with personality, and no generic dashboards, arbitrary gradients, streaks or guilt.
- S3. The name Atril and the icon stay: the developer approved them.
- S4. The physical book is next to the screen. At every moment it is obvious what to do now, and one thing is asked at a time.
- S5. Read and understood stay apart, nothing blocks, and answers stay hidden until asked (brief 10 to 12).
- S6. Content comes from `content/`; no text is written into components (decision 2).
- S7. Installable later, responsive, light and dark, keyboard, contrast, reduced motion (brief 35, 36).

- S8. Brief 10, 35 and 36: "Prestá especial atención a la preservación del progreso personal." What the learner does in a session (page, state, prediction, explanation, doubts) is saved, survives a restart, can be undone, and can be restored on a clean installation. The second place for backups is not chosen yet ("Lo decido más adelante").
- S9. Brief 25 and L2: programs are data. A new activity becomes a session without writing code for it.
- S10. L6: "A medida que vas avanzando en el desarrollo, podés ir actualizando un deployment local [...] y eso mismo a su vez, lo podés exponer vía tailscale." The published copy is updated at every step that works. It has its own port and never replaces the other application on the root address. Tailnet only, never public.
- S11. L7: "para pasar de claro oscuro, meter un iconito, esas opciones de nabbar subrayadas, son bastante feas, algo modernito, algo que haría un diseñador." The controls of the application look designed: icons where they are clear, no underlined text as navigation.
- S12. L7: "no sé por qué me manda el principio de Hamilton, no es la main page, digamos." The address of Atril opens a home, not a step.
- S13. L8: "metele una review con criterio de designer ux/ui. No venimos mal para nada, pero mejor si pulimos." It polishes; the direction stays.
- S14. L9: "Github, que se yo", about the second place for the copies of the personal data. L10: there is no disk that can stay plugged in ("1. No"), and GitHub may hold the texts without a key of their own ("2. Si").

## Critique of the parent (what must not come back)

1. Everything has the same weight: one background, three text colours, and hierarchy made only of size and italics.
2. No sense of place or progress: 37 screens of scrolling, and nothing says where one is or what is next.
3. What to do now is buried between prerequisites, verification notes, errata and metadata, all visible at once.
4. Nothing responds: no action, no state, no movement, no reward for trying something.
5. A unit about paths and motion does not show a single path or motion.
6. The side column is a list of small print that is empty for most of the page.

## Tasks

- [x] T1 (S1-S7) A working study session in React for one real step, with a new visual direction. Route: worker. Evidence: runs from beginning to end; 33 tests, build and types pass (writer); used by the parent with mouse and keyboard at 1366x768 without errors. Not committed yet.
- [x] T2 (S1-S7) Independent look at the experience by using it, and corrections. Route: verifier, then the same worker. Depends on T1. Evidence: the parent used it and found eight points; corrected, 40 tests, eight window sizes in both modes (writer); screens looked at again by the parent.
- [x] T3 (S1) The developer uses it and decides. Answer in L5: "Supongo que si, ya sabes que necesito jajaja encara eso". The direction goes on; details are the parent's.
- [x] T4 (S8) The study service: HTTP on the loopback address, the learner's writing, backup, restore and export. Route: worker. Evidence: nine commits from 7c9173e to bbd279c; three independent verifications; 300 tests.
- [x] T5 (S9) Structure in the content format for what a session needs, instead of a plan written by hand. Route: worker. Evidence: d52c56d, 209 tests, approved by the architect as the second judgement that decision 7 asks for.
- [x] T6 (S6, S9) Move the unit to that structure and let every activity open as a session. Route: worker. Depends on T2, T5. Evidence: eight steps at their own addresses, 45 tests, screens looked at by the parent; published.
- [x] T7 (S8) Connect the session to the service: what one does is saved. Route: worker. Depends on T2, T4. Built and committed: 8f12c07, 9a65622, 058111d, fc95685, 961ae96, with the service at 6b4dfd5. Waits for the last verification. Verified: odd/research/verify-saving-3.md.
- [ ] T8 (S2, S6, S11, S12) Home first, then program route and library, on this look, with the header and controls redesigned. Route: worker. Depends on T6. Goes before T7, because of L7. The home is built and published; the complete route and the library remain (T12).
- [x] T9 (S10) The local deployment runs on its own: the study service instead of a static copy, started with Windows, and one command to update it. Route: worker. Depends on T4. Installed for real on 2026-12-24 at 13:52 from 40e60f2, by hand start; checked on this computer and through Tailscale; the study is empty and Atril was left off.
- [x] T10 (S2, S3, S7, S11, S13) Review with the criteria of a UX/UI designer, by someone who did not make the screens, and polish. Route: verifier for the review, then the worker of the application together with T8. Evidence: 70d201e, screens looked at and used by the parent on the published copy.
- [ ] T11 (S14) The second copy goes to a private GitHub repository. Route: worker. Depends on T4 and T9. Before the first upload, the developer sees what is sent, where and how it is protected.
- [ ] T12 (S2, S6) Complete route of the program and library. Route: worker. Depends on T7.

## Log

- L4: in `odd/brief.md`.
- 2026-12-23: first session running in `packages/web`: six acts (Retomar, Predecir, Leer, Explicar, Comparar, Dejar), an action figure one can bend, a new look (lectern, dark desk while reading, orange for the person's hand, Alegreya). Every act fits in about one screen at 1440. The parent used it and found: the ledge cuts the main button of Predecir at 1366x768, the ledge disappears in short windows, the last act is a dead end, nothing can be written down while reading, large sheets with small text, and unclear words. T2 corrects them.
- 2026-12-23: a frozen copy of this first version is served at http://127.0.0.1:4187/ so that the developer can react to the direction while T2 runs.
- L5: in `odd/brief.md`. Decided by the parent: short writing tied to an activity or a page (prediction, explanation, doubt) is personal state in the database, with journal and undo; the notebook of story 8 stays as Markdown files.
- 2026-12-23: native review of 8413f93 (tier high, lenses risk and resilience) could not start: `lens_context_budget_exceeded`, the commit is too large for it. No review took place. What the commit does have: two independent verifications, the architect's approval and the tests. From now on, changes to the stored data are committed in smaller pieces so that this review can run.
- 2026-12-23: T2 found that the first figure taught the opposite of what it should: with the oscillator the action never went down, because each point mixed a broad and a fine bend. The middle point now bends the whole path. Nobody new to it has tried it yet.
- L6: in `odd/brief.md`. 2026-12-23: published with `tailscale serve --bg --https=8443 http://127.0.0.1:4187`; answers at https://agustin.tail86a4d0.ts.net:8443/ with a valid certificate, and the other application still answers. To remove it: `tailscale serve --https=8443 off`. The static copy depends on a job of the current session until T9.
- Decision 7 (developer): the plan stays in TypeScript for one activity, and the format is judged again before a second one gets a session. That moment is T6, with the eight activities of the unit written in the proposed structure as evidence.
- 2026-12-24: the unit was written again as sessions. An independent AI reviewer derived the new answers and found two false statements, one answer given away and errata with printings that the source does not support; all corrected, with two new checks (30 in total) and every erratum compared with the authors' lists. Four figures are proposed for later: surface-between-rings, shifted-skate, turning-wire, zigzag.
- L7: in `odd/brief.md`. The experience improved a lot; small design revision, and a real home. The home goes before the connection to the service.
- 2026-12-24: T4, piece 1 of 4 committed as 7c9173e. An independent verifier then attacked the rest: no confirmed change was lost in 43 forced kills, and no foreign site or address got in; but copies could be reported as made and be deleted, stop after a clock correction, or be replaced by silently damaged ones, and a log that cannot be written broke the service. Nothing real is stored until this is corrected and verified again.
- Open (developer): the service has no password. Whoever can open the tailnet address can read and change the study.
- L8: in `odd/brief.md`.
- 2026-12-24: T10, the review is done by an AI agent: `odd/research/design-review-application.md`. Accepted by the parent as a whole, to be applied with the home; its test images were deleted with its scratch folder, so the parent judges the result in the application.
- 2026-12-24: T4, piece 2 (copies, digest chain, lock) committed as dba0d1a after four rounds with the architect; each one found real defects. The second independent attack is running. Restore, export, HTTP and commands remain in the working tree.
- L9: in `odd/brief.md`.
- For T7 or later: all sessions are bundled together (148 kB compressed for 8 steps); with hundreds, the service must serve them one by one.
- 2026-12-24: T6 committed as 7dc1441 after eleven rounds with the architect: most findings were valid content that a future unit could have and the session lost in silence. Changes are committed in smaller parts from now on. The texts were rewritten after seeing them on the screen, and an independent AI reviewer derived them again.
- T8 and T10 go in two parts: first the polish on the screens that exist, then the home.
- 2026-12-24: the parent used the published home: first visit, start, turn pages quickly, leave a doubt, return, go on. All held.
- 2026-12-24: two architect reviews timed out after 30 minutes without a verdict or a commit (content texts with documents, and the home). Each is repeated as a fresh review.
- 2026-12-24: the home is committed as 012bd0d. The application saves through the service in the working tree; a verifier is trying to lose text. The service gains a place for the state of a session before the first real study exists, because the first migration cannot change afterwards. The installation (T9) is being written and is not applied for real until the saving is verified.
- 2026-12-24: the verifier tried to lose text through the application. One connected computer: nothing lost. Failures: texts saved and not shown after an older study takes over (W1), up to a minute lost if the browser crashes offline (W2), an older text over a newer one for hours after a cut (W3), texts of changed prompts not shown (W4), "Guardado" after storage was cleared (W5), blank wait with storage disabled (W6). The installation for real waits for these corrections and a new verification.
- 2026-12-24: the installation is committed as d2a68ee, not applied yet. The service gained the state of a session (2023cfe), both versions of a text edited twice (350dc23) and the texts whose question changed (170de4e). The application is being connected to them. Order from here: connect, verify again, commit, install for real, show the developer; then the second copy, for which a proposal is being prepared.
- 2026-12-24: proposal for T11 in docs/research/second-copy-on-github.md: compressed verified copies as assets of a private repository, with few kept, made by a command apart that the study never waits for. Two questions for the developer: whether a disk can stay plugged in, and whether GitHub may hold the texts without encryption. Nothing is uploaded before the answer.
- L10: in `odd/brief.md`. GitHub becomes the second copy, private and without encryption of our own.
- 2026-12-24: the application is connected to everything the service offers (134 tests); W1, W3 and W4 held in the writer's proofs. Being verified and reviewed.
- L11: in odd/brief.md. The server of the published copy is off and nothing is installed or started until the developer asks. T9 and T11 are ready as patches in .local/deploy-patches/ (105 and 134 tests) and wait. Work goes on one task at a time, to spare the computer.
- 2026-12-24: second verification of the saving, odd/research/verify-saving-2.md: W1 to W7 hold and 5,192 sentences left a trace, but "Guardarlo de nuevo" covers newer text (blocker), and stopping halfway counts as finished. Before the first migration is closed: keep the wording of a question that was answered, and the time offset of each change.
- 2026-12-24: committed 9a65622 (the keeper, with the two blockers of the verification fixed) and 8a74faa (copies of a newer version). In progress: the wording of answered questions and the local time of each change, the last thing that may change migration 1. Then: connect it, commit the screens (unstaged in packages/web), last verification. Decision 7 still waits for the written confirmation of the developer.
- 2026-12-24: committed 0221280 (the wording of each question and the local time, under the digest chain) and 6b4dfd5 (when an answer was first seen). Migration 1 is closed from here on. Left: connect them, commit the screens, last verification. Question for the developer, without hurry: whether to record study time; today it is not recorded and it cannot be known later.
- 2026-12-24: the screens of the saving (058111d), going on from the page where one stopped and the undo (fc95685), and what was in view when each text was written (961ae96) are committed. The last verification runs on 961ae96.
- 2026-12-24: third verification, on 961ae96 (odd/research/verify-saving-3.md, by an AI agent): one can begin to study for real, on one computer and with a phone. 1,070 sentences, all everywhere. Left, without touching what is stored: five sentences about the texts that can be false (A to E). For T9: keep with each installation the pair of content fingerprint and git commit. The largest risk is that there is no second copy (T11).
- 2026-12-24: the sentences of the third verification are corrected (956fae2, eeecd7f). The installation is being brought up to date with HEAD, with starting as a choice of the person and the use of memory and processor measured. Nothing is installed.
- 2026-12-24: the installation is complete in the repository: corrections (5caea66), choice of how it starts (df511cf) and the second copy on GitHub (a009690). Measured by its writer: about 98 MB of memory on and at rest, 112 MB while studying, nothing while off, 32 MB of disk with three versions. A second independent verification runs. Nothing is installed and nothing was created on GitHub.
- Pending, said plainly: the native code review of high-risk commits was not run after 8413f93, which was too large for it. These commits had the architect review and independent verifications.
- L12: in odd/brief.md. The developer agrees to install when the verification passes, by hand as recommended, and to connect the copy on GitHub, whose own question they answer themselves. Study time is not recorded. Decision 7 is retired.
- 2026-12-24: second verification of the installation (odd/research/verify-installation-2.md): install today, connect the copy after N1 to N4. Atril is installed. Its first content is 8edcf011... at commit 40e60f2, written in installed-contents.jsonl next to the study.
- 2026-12-24: the corrections of the GitHub copy are committed (cc4738c) and the installation was updated for the first time, in 47 s, with Atril off. Connecting waits for the final yes of the developer, who was shown the whole text. T12 starts.
