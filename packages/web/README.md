# Atril in the browser

The React application of [decision 3](../../docs/architecture/adr/0003-local-first-application-react-and-vite-a-small-hono-service.md). It shows the route of every program in `content/`, opens each reading, session and problem of it, and is made from the content alone.

| Command, from the root | Does |
| --- | --- |
| `npm run dev` | Serves it at <http://127.0.0.1:5187>, on this computer only and without saving anything |
| `npm run dev:study` | The same, with a study service of its own: see [What is saved](#what-is-saved) |
| `npm run build` | Writes it to `packages/web/dist/` |
| `npm test --workspace web` | Tests the action, the sessions made from the content, their state, saving them with the real service, and the tutor with a stand-in for its engine |

**What the person does is saved** by the study service, and waits in the browser until it is. Everything written is kept with the reference of what asked for it (`prompt:<activity>/<id>`, `question:<evaluation>/<id>` or `exercise:<id>`), never with its position

## Look

It follows the approved prototype, in `design/prototipo/`. A bar at the side is always there; the sheet at its right has one thing to do.

- **One colour, one meaning.** `--mine` is the hand of the person, where they are, and the one main button of each screen. Everything else is in ink.
- **Controls are one family.** `Button`, `Tool` (an icon and its words) and the rows of a list. Underlining is for links inside a text.
- **On a phone** the bar becomes tabs below. In a session, the ledge with its acts takes their place.
- **Everything is served from here.** The fonts are in `src/fonts/`, the icons in `src/shell/Icon.tsx`, and their licences in `public/licencias/`.

`src/styles/tokens.css` is the source of colour, type, corners and space. Each screen and each act has its own stylesheet, and `sheet.css` has what they share.

## Screens

| Address | Is |
| --- | --- |
| `/` | The home (`src/home/`): each program with where one is, and what was done |
| `/estudio` | What to read now, why, what to know at the end, and what comes next (`src/reading/`) |
| `/programa`, `/programa/<program>/<part>` | The stages, which unfold into phases and readings (`src/route/`) |
| `/programa/marcar` | The same, to mark many readings at once |
| `/problemas`, `/problema/<exercise>` | The problems, and one to solve on paper (`src/problem/`) |
| `/notas` | Notes, doubts and results, with where each was written, and search (`src/notes/`) |
| `/biblioteca`, `/biblioteca/<book>` | The books, with the copy assumed, its errata and what is read of each (`src/library/`) |

`/recorrido` and `/pasos`, of older versions, go to `/programa`.

**What to read now** is the first item of the route that is still open, with the problem that closes each phase. Leaving something for later does not stop anybody. **A phase is closed** when every reading that is not optional is read or skipped and its problem is done. It is the rule of the service, and a test compares both.

**Undo** (`src/study/undo.ts`) records what takes the last thing back, made from the state of that moment: a reading is open again, at the page where one was, and each chapter that only the mark said to be read is as it was before. It never brings back an older copy of the state, so what was written in between stays.

**The same reading with another book.** A resource with the role `alternative` is shown in the session, closed, under "Si vas con Goldstein" (`src/shell/OtherWays.tsx`): the paragraph of `instructions` that begins so, its sections, its pages when the catalogue has them, what to look at, what can be left out, where to stop and its errata. The main book stays the reading: its places, its marks and the counts are the only ones.

**A book that is not of the person** (`src/shell/Books.tsx`) says its title and its author, and opens from the reading when the catalogue has an address (`url` of the part or of the edition): in another tab, saying what is known of its price and its language. Without an address nothing is promised. The `note` of its edition is under "Antes de empezar con Cline", open in the first reading of the route that has the book. The library and each stage say too which books one has and where the others open.

**Optional readings are apart.** No reading has a number. Where readings are counted, the optional ones are said by themselves: "2 de 8 lecturas y 4 optativas".

**What to know at the end** (`objectives`) is shown before reading, on marking it as read and on closing the phase. It is never a lock nor a percentage.

**What is done, by weeks.** Readings recorded less than a second apart were marked at once, and nobody knows when they were read. So they count in the total and not in the weeks, and the home says how many they are. One reading marked alone cannot be told apart.

**What left the route** and has something recorded or written is at the end of Programa (readings) and of Problemas, under "Lo que ya no está en el recorrido", and opens as it always did, from Notas too. Without anything recorded nothing is shown. The build puts what no route has in `outside` of the first program (`Outside` in `src/study/study-session.ts`), because the content does not say of which one it was. Nothing that counts, says what comes next or searches looks at it. The service gives what is recorded of it with the study of any program.

**Shortcuts** are in `src/shell/Shortcuts.tsx` and are listed with `?`. `Ctrl K` finds readings, problems, books and screens.

**The tutor** is on any screen, at the side (`T`): see [The tutor](#the-tutor).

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
| A note about a reading, a problem or a phase. An empty one is deleted | Service, `writing`, as `note` | Like the other texts |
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
- **A question that said another thing** is shown next to the text in plain words (`plain-words.ts`): the browser has no reader of Markdown nor of TeX, and these small quotations do not load the one that draws the notes. A page made from another content than the one of the service does not say it, because it can be showing that same question.
- **A text deleted by mistake** can be brought back below its place until the page is loaded again. It is recorded once more with the same name, like any other change, so it also works without connection and never goes over what another device wrote since.
- **Stopping halfway** is recorded as `partially-completed`, and the step stays open: only ending at the last page counts as finished. While a reading is not at its last page, the home and the list say so, whatever act was opened later, and the step opens at that page unless something was done in that act.
- **An older study in the place of the last one.** The keeper remembers the last change that it saw of the journal. If the study does not have it, the texts that were in view are offered to be saved again. They never go over what is there by then: each one is added next to it.
- **A question that changed or went away.** Its texts are shown in the step, with the question as it was, until the person moves them to the new one or puts them aside.
- **Beginning a step again** records `pending` for its activity and deletes nothing. What was done before that moment belongs to another time, and the texts are in the drawer.
- **An older application.** The build takes the fingerprint of the content, and each change says it. When the service has another one, the person is offered to load the page again.

- **What is said to the tutor** is in the same journal, and changes nothing of the study. When only that is new, or what this tab did itself, the study is not loaded again (`changesBetween` in `load.ts`).

**Without a service** (the first answer is not its JSON) everything stays in the memory of the page, and the application says so. If the service does not answer when opening, it waits and never shows an empty study.

`npm run dev:study`, from the root, starts the application and a service with a new study in the temporary folder. With `-- --data <folder>` it keeps it there. `npm run dev` has no service. Neither opens the study of the person.

## The tutor

A panel beside what one is doing (`src/tutor/`). It asks the tutor of the [study service](../server/README.md#the-tutor) and says only where one is: the service writes what the tutor is told.

- **It never covers the screen on a computer.** It has a column of its own. Below 1280 px, the bar at the side keeps only its icons. On a phone it is a sheet over everything.
- **A conversation goes on while one moves**, and says where each question was asked. Opening the panel at another place brings the last conversation of that place. `+` begins another one.
- **From where one is stuck** (`AskTutor.tsx`): next to a doubt, to a point of what one must know, and to a problem. If the tutor cannot answer now, those buttons are not there.
- **The first time nothing goes out by itself.** A question from a button waits in the field, below what leaves the computer. Once the person has sent one from that browser, buttons ask at once.
- **The book is on paper**, so the panel offers a place to copy a paragraph. It goes with the question, after it, under "Copié esto del libro:" (`question.ts`).

| File | Does |
| --- | --- |
| `talk.ts` | The conversation: asks, follows the answer, and what to do when something fails. The screens only show its `view` |
| `live.ts` | The order of an answer that arrives, whether a question got there, and whether one can ask now (`Standing`) |
| `tutor-service.ts` | The requests, and the answer line by line |
| `kept.ts` | The questions that are going out, and what the person was told, in the browser |
| `tab-draft.ts` | The draft of each tab |
| `answer-text.ts` | From what the tutor says to pieces of a few kinds |
| `spot.ts`, `asks.ts` | What a screen is about, and the questions that are already written |

**A question is never sent again by itself.** It is kept in the browser until the service says that it has it. If the connection is cut before, also by loading the page again, the conversation is read first: if the question is not there, the person sees it with the choice to send it or to change it. A connection that says nothing for 45 seconds counts as cut.

**One tab has each question** while it goes out or waits for the person, with a lock of the browser that ends with the tab. So another tab neither says that it was not sent nor can send it, and takes it only when that tab is gone. If the conversation is not there any more because it was deleted somewhere else, that is what is said.

**Before asking, what waits in the page is saved**, because the tutor reads from the study what the person wrote.

**What the tutor says is not trusted.** `marked` reads it, and `answer-text.ts` keeps only paragraphs, lists, tables, formulas and the like. There is no piece for markup, an image or a link, so nothing can draw one: an address is shown as words. A formula cannot load anything, be larger than 10 letters nor draw outside of its place (`src/shell/Formula.tsx`). While it arrives, a formula waits until it is whole.

**What was sent** is known only by the page that asked, because the study does not keep it. What the person did not open yet is covered until they ask to see it.

**No text can take the screen away.** What is over these limits is shown as it was written, and they hold for notes too:

- **Formulas** (`src/study/formulas.ts`): 25 levels deep, 3,000 characters, and nothing that defines a command. A level is a group, or a command that changes the size, the colour, the style or the letters of all that comes after it. In one text, 400 of them and 15,000 characters. The time that KaTeX takes grows with the cube of the depth.
- **Markdown** (`answer-text.ts`): 20 things one inside another, and 1,000 signs of emphasis in a paragraph, and 800 `$$`.
- **Any other error of drawing** stays in its message or note (`src/shell/Safe.tsx`), and one of the whole conversation leaves the panel, with its list, to delete it.

`test/tutor-limits.test.ts` has the families of texts that were tried.

**What the person is told first** is in `texts.tutor.goesOut`. When it says that more goes out than before, raise `NOTICE` in `kept.ts`, and everybody is told again. Better words for the same do not need it.

**Each tab has its own draft**, also after loading it again. The one of a tab that was closed, or that a crash left, waits for the next tab that has none.

## From content to screen

`build/study-programs-plugin.ts` loads and validates `content/` with `academic-content`. `build/build-program.ts` makes the route, `build-session.ts` each session and `build-problem.ts` each problem, with Markdown and TeX already rendered. Only a note with a `$` (`src/notes/Drawn.tsx`) and an answer of the tutor (`src/tutor/DrawnAnswer.tsx`) load KaTeX in the browser. `build/book-reading.ts` lays out the pages to be read and puts each question, remark and erratum on them.

**What arrives when.** The page starts with an index: the stages, phases and planned books, the library, and of each reading and problem only what is needed to find it and to record what one does (`Step` and `Problem` in `src/study/study-session.ts`). The words of each session and each problem are a file of its own, loaded when it is opened (`src/study/contents.ts`). If it does not arrive, the screen says so and can ask for it again.

**The books that the person has** are in `build/own-books.ts`, only until the study service has a place for them: they are personal and belong to no program. Each one is found in the catalogue by the identifier of its work: give it (`work`) as soon as the catalogue has the book, or the library shows it twice.

- The build stops, and says where, when the content is not valid, points to something that does not exist, or gives a figure values that it does not take.
- Only the `try` prompts show a figure. A figure on any other prompt, or one that is not built yet, gives a warning, and its question stands alone. Those that exist are in `src/figures/figures.ts`.
- A text of ours is an activity without a core resource whose `instructions` have headings. Its headings are the pieces, and its `guide` prompts come after them. Without headings, `instructions` stay in the drawer and open the first `guide` prompt, if there is one.

## The content of the tests

`test/content/` is a small program for the tests that need a reading with certain pages, questions or books, so that writing the real content breaks none of them. The others look at the real one and take what they expect from its files.

## The logic apart from the screens

Nothing in `src/study/` nor in `src/saving/*.ts` draws anything or knows the look, so another one can use them as they are:

| File | Knows |
| --- | --- |
| `route.ts` | The readings in order, what is now, which marks each one can get, when a phase is closed, and what left the route |
| `home.ts`, `dates.ts` | What was left open, and what was done each week |
| `notes.ts`, `search.ts`, `undo.ts` | What was written and where, how something is found, and what takes a change back |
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
| Geist, in `src/fonts/` | The fonts, copied here | OFL 1.1 |
| Lucide, in `src/shell/Icon.tsx` | The drawings of the icons | ISC |
| `vite`, `@vitejs/plugin-react` | Development and build | MIT |
| `katex` | Formulas, when building, in the notes of the person and in what the tutor says | MIT |
| `marked` | Markdown, when building and in what the tutor says | MIT |
| `academic-content` | Loads and validates the content | This repository |
| `server` | The shapes of its API in the browser, the fingerprint of the content when building, and the service itself in the tests | This repository |
| `@types/*` | Types | MIT |
