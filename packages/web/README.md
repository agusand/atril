# Atril in the browser

The React application of [decision 3](../../docs/architecture/adr/0003-local-first-application-react-and-vite-a-small-hono-service.md). It opens every activity of every program in `content/` as a study session, made from the content alone.

| Command, from the root | Does |
| --- | --- |
| `npm run dev` | Serves it at <http://127.0.0.1:5187>, on this computer only |
| `npm run build` | Writes it to `packages/web/dist/` |
| `npm test --workspace web` | Tests the action, the sessions made from the content, and their state |

**Nothing is saved yet.** What the person does in each activity lives in the memory of the page, in `src/study/studies.ts`, and is lost when the page closes. Everything written is kept with the reference of what asked for it (`prompt:<activity>/<id>` or `question:<evaluation>/<id>`), never with its position, so that the study service can take it as it is.

## Point of view

A lectern in a room. The sheet with what to do now stands on a ledge, and the ledge always holds where one is and the way on. While reading, the sheet goes away and the desk turns dark, also in the light mode: the light is for the book.

- **One colour, one meaning.** `--mine` is the hand of the person: what they predicted, bent or wrote, how far they went, and the one button that commits their work. Everything else is in ink, controls included.
- **Depth says what it is.** Room, ledge, sheet, card, slip of paper. A slip appears only on the page of the book that it speaks of.
- **Movement explains a change.** Sheets pass along the ledge in the direction of the session. With reduced motion they change at once.

- **Controls are one family.** The next step is a filled button. Secondary actions are `Tool`: an icon and its words, never underlined, with a surface only under the pointer and on at most one of each area. Underlining is for links inside a text. The icons are one set, in `src/shell/Icon.tsx`.

`src/styles/tokens.css` is the source of colour, type, corners and space, with a closed scale of eight sizes, and replaces the values of `design/system.md`. Each act has its own stylesheet in `src/styles/`.

## Acts

`/` is the home (`src/home/`): where one was, what to do now and what comes after. It says only what is in the content or was done while the page is open. The stages of the career that are not written yet come from the table in `docs/curriculum/<program>/README.md` (`build/career.ts`), until the program itself lists them. `/pasos` lists the steps, and all of them are open. A session has only the acts for which its activity has something (`src/study/acts.ts`):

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

## From content to screen

`build/study-programs-plugin.ts` loads and validates `content/` with `academic-content`. `build/build-program.ts` turns each step into a session with Markdown and TeX already rendered, so the browser gets no parser. `build/book-reading.ts` lays out the pages to be read and puts each question, remark and erratum on them.

- The build stops, and says where, when the content is not valid, points to something that does not exist, or gives a figure values that it does not take.
- Only the `try` prompts show a figure. A figure on any other prompt, or one that is not built yet, gives a warning, and its question stands alone. Those that exist are in `src/figures/figures.ts`.
- A text of ours is an activity without a core resource whose `instructions` have headings. Its headings are the pieces, and its `guide` prompts come after them. Without headings, `instructions` stay in the drawer and open the first `guide` prompt, if there is one.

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
| `@types/*` | Types | MIT |
