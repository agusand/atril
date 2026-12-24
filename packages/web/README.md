# Atril in the browser

The React application of [decision 3](../../docs/architecture/adr/0003-local-first-application-react-and-vite-a-small-hono-service.md). For now it holds one study session, for one real step: «El principio de Hamilton».

| Command, from the root | Does |
| --- | --- |
| `npm run dev` | Serves it at <http://127.0.0.1:5187>, on this computer only |
| `npm run build` | Writes it to `packages/web/dist/` |
| `npm test --workspace web` | Tests the action, the session made from the content, and its state |

**Nothing is saved yet.** The state lives in the memory of the page. `src/study/session-state.ts` is the only module that knows it, and the study server will replace where it is kept.

## Point of view

A lectern in a room. The sheet with what to do now stands on a ledge, and the ledge always holds where one is and the way on. While reading, the sheet goes away and the desk turns dark, also in the light mode: the light is for the book.

- **One colour, one meaning.** `--mine` is the hand of the person: what they predicted, bent or wrote, how far they went and what they can do next. Anything printed is in ink.
- **Depth says what it is.** Room, ledge, sheet, card, slip of paper. A slip appears only on the page of the book that it speaks of.
- **Movement explains a change.** Sheets pass along the ledge in the direction of the session. With reduced motion they change at once.

`src/styles/tokens.css` is the source of colour, type and space, and replaces the values of `design/system.md`.

## Acts

| Address, after `/estudio/<activity>/` | One thing to do |
| --- | --- |
| `retomar` | Answer three questions from memory |
| `predecir` | Confirm a prediction, then bend a path and see the action respond |
| `leer` | Turn the page along with the book, and leave a doubt on it |
| `explicar` | Say it aloud, or write it, with the book closed |
| `comparar` | Open the explanation next to one's own words |
| `terminar` | Say where one stops; then see what stayed, go back in or start again |

An act that already gave what it is for fills its knot and lights the way on. Nothing waits for it: every act is always open.

## From content to screen

`build/study-session-plugin.ts` loads and validates `content/` with `academic-content`, and `build/build-session.ts` turns the activity into data with Markdown and TeX already rendered. The browser gets no parser. If the content is not valid, or no longer has what an act needs, the build stops and says where.

`build/plans/hamilton-principle.ts` holds what the format cannot say yet: the pages of each section and remark, which question goes with which page, which concept of the catalogue helps with each question to recall, and how long the explanation aloud takes. It has no text of its own. What it quotes is looked up in the content.

The blocks of `instructions` and `debrief` are recognised by their names in bold, such as `**Antes de leer.**`.

## The figure

`src/figures/action/action.ts` has the physics. A particle of 1 kg goes from −1 m to 1 m in 1 to 3 s, free or tied to a spring with a period of 4 s. The person moves two points. The middle one adds `ε₁ sin(πt/τ)` to the real motion and the one at a quarter of the time adds `ε₂ sin(2πt/τ)`, so that each alone shows one case of the debrief: with the oscillator and more than half a period, the first lowers the action and the second raises it. Points that mixed both hid the drop from whoever moved only one.

`exploration.ts` remembers which forces and durations were tried, and proposes what is missing without saying what will happen. The action is integrated numerically and tested against the formulas of the debrief.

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
