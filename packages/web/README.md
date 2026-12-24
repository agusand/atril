# Atril in the browser

The React application of [decision 3](../../docs/architecture/adr/0003-local-first-application-react-and-vite-a-small-hono-service.md). It shows the route of every program in `content/`, opens each reading, session and problem of it, and is made from the content alone.

| Command, from the root | Does |
| --- | --- |
| `npm run dev` | Serves it at <http://127.0.0.1:5187>, on this computer only and without saving anything |
| `npm run dev:study` | The same, with a study service of its own: see [What is saved](#what-is-saved) |
| `npm run build` | Writes it to `packages/web/dist/` |
| `npm test --workspace web` | Tests the action, the sessions made from the content, their state, and saving them with the real service |

**What the person does is saved** by the study service, and waits in the browser until it is. Everything written is kept with the reference of what asked for it (`prompt:<activity>/<id>`, `question:<evaluation>/<id>` or `exercise:<id>`), never with its position

## Point of view

A lectern in a room. The sheet with what to do now stands on a ledge, and the ledge always holds where one is and the way on. While reading, the sheet goes away and the desk turns dark, also in the light mode: the light is for the book.

- **One colour, one meaning.** `--mine` is the hand of the person: what they predicted, bent or wrote, how far they went, and the one button that commits their work. Everything else is in ink, controls included.
- **Depth says what it is.** Room, ledge, sheet, card, slip of paper. A slip appears only on the page of the book that it speaks of.
- **Movement explains a change.** Sheets pass along the ledge in the direction of the session. With reduced motion they change at once.

- **Controls are one family.** The next step is a filled button. Secondary actions are `Tool`: an icon and its words, never underlined, with a surface only under the pointer and on at most one of each area. Underlining is for links inside a text. The icons are one set, in `src/shell/Icon.tsx`.

`src/styles/tokens.css` is the source of colour, type, corners and space, with a closed scale of eight sizes, and replaces the values of `design/system.md`. Each act has its own stylesheet in `src/styles/`.

## Acts

`/` is the home (`src/home/`): what to read now and what comes after. What to read now is always the first reading of the route that is still open, wherever one was last. What was begun further on, and the problem of a phase whose readings are over, are at its side. A program with nothing written says that it is a plan.

`/recorrido` is the whole career as one thread (`src/route/`): the trunk in order, the destinations after it and the branches, for whoever wants them. The open stage says what it is for, why it comes there and what it prepares. If it is written, it has its phases with the readings in order, each change of book, what can be skipped and the problem that closes each one. If not, the books that it plans, with their chapters. Each reading can be marked there as read, known or pending. `/pasos` goes to it.

`/biblioteca` is the library, shared by all the programs (`src/library/`), with each book once. It is in colour when some reading that is written uses it. Taken out, it says which copy is assumed, its errata by printing, and which chapters each stage uses. The errata are by printing because the study has no place yet for which one the person has.

`/problema/<exercise>` is a problem to solve on paper (`src/problem/`): its hints one by one, its solution and where the last question leads when they are asked for, what came out, how it went, and whether it is done or left for later. How it went and whether it is done are two things.

**A light reading** is an activity with a book and nothing to answer. It has a single screen, at `/estudio/<activity>/leer`: what to read, what for, and what can be left out. One marks it and goes on. Read marks its chapters as read too, and pending takes that back. Known is to skip it: nothing is said of its chapters.

Any other session has only the acts for which its activity has something (`src/study/acts.ts`):

| Address, after `/estudio/<activity>/` | When it exists | One thing to do |
| --- | --- | --- |
| `empezar` | Nothing to recall | See what it is, what it needs and how it goes |
| `retomar` | `recall` prompts | Answer from memory; the content helps with what did not come out |
| `intentar` | `try` prompts | Leave an answer, on the screen or on paper, and move the figure if there is one |
| `leer` | A core resource, a text of ours, or `guide` prompts | Turn the pages along with the book, or read the text piece by piece and work out what it asks. With nothing to read, answer the `guide` prompts one by one |
| `reconstruir` | `close` prompts or `deliverables` | Say it aloud, or write it, without looking |
| `comparar` | Answers, criteria or a `debrief` | Open each answer next to one's own words |
| `conversar`, `despues` | `evaluations`; those with purpose `retention` go in `despues` | Answer one question at a time, now or some weeks later |
| `terminar` | Always | Say where one stops; then see what stayed, and go to the next step |

An act that already gave what it is for fills its knot and lights the way on. Nothing waits for it: every act is always open.

## What is saved

`src/saving/keeper.ts` keeps what the person does: at once in the browser, and in the study service as soon as it can. Its requests and answers are those of `server/protocol`. What is shown is always what the service has, with what still waits on top.

| What | Where | When |
| --- | --- | --- |
| Attempts, answers, explanations and doubts, each with its place | Service, `writing` | When one pauses for 1.2 s, or after 10 s of writing without stopping |
| How far each section was read | Service, `reading` | 0.8 s after the last page. Turning the last page of a section says that it is read, never that it is understood |
| State of the step: begun, finished, left before the end, skipped, begun again | Service, `activity` | At once |
| State of a problem: begun, done, left for later, pending again | Service, `problem` | At once |
| Moment of the session and place in the reading | Service, `session`: `act` and `place` | 0.8 s after the last change, and only once something was done in the step |
| How it went, what was remembered, what was said aloud or done on paper, that an answer or a solution was seen, and each hint | Service, `session`: `outcome`, `recall`, `practice`, `answer` and `hint` | At once |
| What to do with a text whose question changed | Service, `succession` | At once |
| Figures, which answers are open, which attempts are not confirmed, and which of two versions one was writing | Only this browser: they belong to the screen | At once |

| File | Does |
| --- | --- |
| `records.ts` | What is recorded, and what each change does to it |
| `translate.ts` | From that to a session or a problem, and from what the person does to changes. The study does not know the names of the screens |
| `load.ts`, `service.ts` | Everything of a program in one request, and the rest of the API |
| `outbox.ts`, `shelf.ts`, `browser-vault.ts` | What waits, and where the browser keeps it |
| `refusals.ts`, `local-time.ts`, `plain-words.ts` | Which refusals can pass, the local time of the person, and Markdown and TeX as plain words |
| `erased.ts` | The texts that the person deleted while the page is open, to bring them back |
| `desk-memory.ts` | What this browser remembers of the screen and of the device, which is not sent |
| `bring-over.ts` | Reads what older applications kept in the browser. It can go when none has it any more |
| `turns.ts` | When each change can be sent, and what to do when the service refuses or fails |
| `view.ts` | What the screens are given, and which state of the saving is told |
| `keeper.ts` | Puts it all together: sends, waits, asks for news and says how it is going |

### In the browser

- **Two places** (`shelf.ts`). `localStorage` has everything at once, so closing the page right after a letter loses nothing, and the other tabs see it. But a crash can lose its last minute, so IndexedDB has it too, written with `durability: "strict"`. Each value goes with its time, also what was taken away, and when opening the newest one is right. If IndexedDB takes long to answer, nothing is called saved until it does.
- **The queue** (`outbox.ts`) has each change with its own key, so two tabs never write over each other, and only one tab sends at a time. A change that was never sent, or was refused, takes the next version of the same thing. One that was sent is not touched until its answer. Raise `FORMAT` when an older application could not understand an entry.
- **A change that disappears** from the browser without this application having taken it away is put back and sent again. Only the service says that something is saved. One that cannot be read is shown as it is.

### With other devices

- **The same text changed in two places.** Each change of a text says on which one it is based. If the text had changed, the service keeps both and says where this one is, and both are shown. Each browser goes on with its own, so nothing changes under the hands of the person, and only the person takes one away.
- **A mark** (the page, how it went) has one value, and the service keeps the last one that arrives. So after a time without connection the keeper first asks what there is, and does not send a mark that is older. Between asking and sending, another device could still change it.
- **What was in view.** Each change keeps, from when it is made, the local time of the person and the fingerprint of the content of its page, and is sent with them however late. The study keeps for ever what each question said under that fingerprint, so it is only said when it is sure: the build asks for it before and after reading the files (`build/read-content.ts`), and nothing is said of what an older application kept nor of what is brought back to an older study.
- **A text is closed when its question can have changed.** While a text waits, its next version takes its place. Not if the page has another content, nor if the answer was opened in between: then both are sent, so that the study knows what was written before.
- **That an answer was seen** is recorded the first time since the step was begun. Which ones are open belongs to the screen, so another device does not show them open.
- **A question that said another thing** is shown next to the text in plain words (`plain-words.ts`): the browser has no reader of Markdown nor of TeX, and drawing formulas for a small note would weigh about 75 kB compressed. A page made from another content than the one of the service does not say it, because it can be showing that same question.
- **A text deleted by mistake** can be brought back below its place until the page is loaded again. It is recorded once more with the same name, like any other change, so it also works without connection and never goes over what another device wrote since.
- **Stopping halfway** is recorded as `partially-completed`, and the step stays open: only ending at the last page counts as finished. While a reading is not at its last page, the home and the list say so, whatever act was opened later, and the step opens at that page unless something was done in that act.
- **An older study in the place of the last one.** The keeper remembers the last change that it saw of the journal. If the study does not have it, the texts that were in view are offered to be saved again. They never go over what is there by then: each one is added next to it.
- **A question that changed or went away.** Its texts are shown in the step, with the question as it was, until the person moves them to the new one or puts them aside.
- **Beginning a step again** records `pending` for its activity and deletes nothing. What was done before that moment belongs to another time, and the texts are in the drawer.
- **An older application.** The build takes the fingerprint of the content, and each change says it. When the service has another one, the person is offered to load the page again.

**Without a service** (the first answer is not its JSON) everything stays in the memory of the page, and the application says so. If the service does not answer when opening, it waits and never shows an empty study.

`npm run dev:study`, from the root, starts the application and a service with a new study in the temporary folder. With `-- --data <folder>` it keeps it there. `npm run dev` has no service. Neither opens the study of the person.

## From content to screen

`build/study-programs-plugin.ts` loads and validates `content/` with `academic-content`. `build/build-program.ts` makes the route, `build-session.ts` each session and `build-problem.ts` each problem, with Markdown and TeX already rendered, so the browser gets no parser. `build/book-reading.ts` lays out the pages to be read and puts each question, remark and erratum on them.

**What arrives when.** The page starts with an index: the stages, phases and planned books, the library, and of each reading and problem only what is needed to find it and to record what one does (`Step` and `Problem` in `src/study/study-session.ts`). The words of each session and each problem are a file of its own, loaded when it is opened (`src/study/contents.ts`). If it does not arrive, the screen says so and can ask for it again.

**The books that the person has** are in `build/own-books.ts`, only until the study service has a place for them: they are personal and belong to no program. Each one is found in the catalogue by the identifier of its work.

- The build stops, and says where, when the content is not valid, points to something that does not exist, or gives a figure values that it does not take.
- Only the `try` prompts show a figure. A figure on any other prompt, or one that is not built yet, gives a warning, and its question stands alone. Those that exist are in `src/figures/figures.ts`.
- A text of ours is an activity without a core resource whose `instructions` have headings. Its headings are the pieces, and its `guide` prompts come after them. Without headings, `instructions` stay in the drawer and open the first `guide` prompt, if there is one.

## The logic apart from the screens

Nothing in `src/study/` nor in `src/saving/*.ts` draws anything or knows the look, so another one can use them as they are:

| File | Knows |
| --- | --- |
| `route.ts` | The readings in order, each change of book, which marks each one can get, and the problem that is to be done |
| `home.ts` | What to read now, what was left open, what is missing and what comes after |
| `shelves.ts`, `parts.ts` | Which chapters of each book each stage uses, where one is in a book, and how chapters are said |
| `session-state.ts`, `studies.ts`, `acts.ts` | What was done in a session or a problem, and what each event does to it |
| `address.ts`, `contents.ts` | What an address opens, and what is loaded for it |

## The figure

`src/figures/action/action.ts` has the physics. A particle of 1 kg goes from −1 m to 1 m in 1 to 3 s, free or tied to a spring with a period of 4 s. The person moves two points. The middle one adds `ε₁ sin(πt/τ)` to the real motion and the one at a quarter of the time adds `ε₂ sin(2πt/τ)`, so that each alone shows one case of the debrief: with the oscillator and more than half a period, the first lowers the action and the second raises it. Points that mixed both hid the drop from whoever moved only one.

The content asks for it as `action`, with `system` (`free` or `oscillator`), `duration` and `onlyThisForce`, which leaves the choice of the force out.

`exploration.ts` remembers which durations were tried with each force, and proposes what is missing without saying what will happen. The action is integrated numerically and tested against the formulas of the debrief.

## Dependencies

| Package | Why | Licence |
| --- | --- | --- |
| `react`, `react-dom` | Decision 3 | MIT |
| `@fontsource-variable/alegreya`, `@fontsource/alegreya-sans` | The fonts, served by the application. By Juan Pablo del Peral, Huerta Tipográfica, Argentina | OFL 1.1 |
| `vite`, `@vitejs/plugin-react` | Development and build | MIT |
| `katex` | Formulas, when building. The browser gets only its styles and fonts | MIT |
| `marked` | Markdown, when building | MIT |
| `academic-content` | Loads and validates the content | This repository |
| `server` | The shapes of its API in the browser, the fingerprint of the content when building, and the service itself in the tests | This repository |
| `@types/*` | Types | MIT |
