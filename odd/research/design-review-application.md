# Design review of the application, 2026-12-24

By an AI agent that did not make the screens, on the published copy of commit 47c523b. It is not a review by a human designer.

## Overall judgement, as I would tell it to the user

> Tenías razón: no venís mal para nada. Atril ya tiene una idea propia: el atril, la mesa que se apaga cuando abrís el libro, tus palabras en naranja.
> Lo que le falta es disciplina. La misma frase tuya aparece a 24 px en una pantalla y a más del doble en otra, los bordes se corren al cambiar de paso, y hay huecos en el medio que parecen olvidos.
> El naranja ya no quiere decir solo "tuyo": también pinta botones, enlaces y pestañas.
> En el teléfono, pasar de página, que es lo que más hacés, queda arriba y se mueve de lugar. De noche todo se aplasta otra vez.
> Nada de esto pide empezar de nuevo: casi todo es sacar, alinear y repetir la misma decisión.

I went through the whole session at the three sizes in both modes. There were no page errors and no sideways overflow. I also laid most of the changes below over the live page as CSS and looked at the result; each change says **tried** or **not tried**. That CSS is in `prop.css`, in the scratch folder.

## The ten changes, by impact

**1. Leer, 390: put page turning under the thumb.** *Medium. Tried on a page without a note.*
- **What happens:** `+` sits at the top and moves with the length of the section title: y = 138, 167 or 195 px. Most pages also scroll (898 to 1067 px of content in 844), which hides the page bar.
- **Why:** this is the most repeated gesture, made with one hand while the other holds the book.
- **Change, at ≤720 px:**
  - Move both buttons into `.fore-edge`, as a grid of `3.5rem 1fr 3.5rem` with a gap of `.75rem`: back, bar, forward.
  - Make it `position: sticky; inset-block-end: var(--ledge-height); background: var(--room)`. Buttons are 56 px.
  - Section title: one line, 1.1875rem, with ellipsis. Page number: 5.5rem, aligned left. Carried question: 1.5rem. Own words: two lines at most.

**2. Retomar, Predecir, Explicar and Terminar, computer: one empty area, at the bottom.** *Small. Tried.*
- **What happens:** `margin-block-start: auto` and `flex: 1` push content apart. In Predecir there are 283 px between the question and its field. In Retomar the card is 557 px tall for one question, with its buttons far below.
- **Why:** a gap in the middle separates what belongs together, so it looks forgotten. The same space at the bottom looks calm.
- **Change:**
  - `.wager` and `.aloud`: `margin-block-start: var(--space-5)`.
  - `.card`: `flex: 0 1 auto; min-block-size: clamp(9.5rem, 34vh, 20rem)`. Keep 9.5rem on the phone.
  - `.stopping .page-now`: `flex: none; margin-block-start: var(--space-4)`.
  - Use the space gained in Predecir to raise its question from 27 to 34 px. It is the task, and today it is the smallest question of the session.

**3. Every screen: orange goes back to meaning "yours".** *Small. Tried, except the summary label.*
- **What happens:** orange also paints "Abrir la explicación", "Recordármelo", the tab underline, the outside link and every hover. After answering a card, the next one appears with "No me sale" already tinted under the pointer, as if it were chosen.
- **Rule:** orange is for what the person wrote or moved, how far they went, and the one button that commits their work. Everything else is ink.
- **Change:**
  - `.sealed .solid`: `background: var(--ink); color: var(--sheet)`.
  - `.pieces [aria-current]`: `border-color: var(--ink)`.
  - Outside links, "Volver a la página" and `.reminder-note summary`: `color: var(--ink)`.
  - `.outlined:hover` and unpressed `.choice:hover`: ink border and `color-mix(in srgb, var(--ink) 7%, transparent)`. Put hover inside `@media (hover: hover)`.

**4. Comparar and Explicar: one size for the person's words.** *Small. Tried.*
- **What happens:** the same prediction is 24 px while writing, about 56 px in Comparar, and 24 px again once the explanation opens. At 56 px it shouts, and it shrinks just as one starts comparing.
- **Change:** in `.yours .my-words`, `.pad textarea` and `.doubts .my-words`, use `clamp(1.375rem, 1.1rem + .8vw, 1.75rem)` with line height 1.4. Remove `--text-huge` from the person's words.

**5. Computer: one frame.** *Small. Tried at 1440 and 1366.*
- **What happens:** at 1440 the left edge is 40 px in the header, 96 on the sheet and 80 in Leer, and it jumps between acts.
- **Change:**
  - `max-inline-size: 86rem` on `.sheet`, `.with-book` and `.reading`.
  - `.thread { margin-inline-start: -2.6rem }` from 901 px up, so "Retomar" starts under the logo.
  - Everything then runs from 40 to 1400, in line with the ledge button.

**6. Night: give the depth back.** *Small. Tried.*
- **What happens:** the contrast between surfaces is 1.22 (sheet on room), 1.13 (well on sheet) and 1.20 (ledge on sheet). The card stack and the folded paper almost disappear. This is the old "chato" again.
- **Change, night tokens outside Leer:** `--room #060d0a`, `--sheet #1e2f27`, `--sheet-edge #47604f`, `--well #121e19`, `--line #40584c`, `--ledge #2b463a`, `--ledge-lip #5b7f6e`, `--control #8ba094`.
- **Result:** 1.39, 1.22 and 1.37. Soft text stays at 6.9 and orange at 7.3.

**7. Comparar: tabs that hold still and say what was opened.** *Medium. Tried, except the ledge rule.*
- **What happens:**
  - "Tus dudas" shrinks the sheet, so the tabs drop about 225 px on the phone.
  - On the phone the fourth tab wraps to a second row.
  - Opening one explanation lights "Terminar por hoy", and nothing says that three parts are unseen.
- **Change:**
  - Remove the `min-block-size` of `.comparing:has(.doubts)`.
  - Phone labels: "Predicción", "Preguntas", "Explicación", "Dudas", with `flex-wrap: nowrap; justify-content: space-between`.
  - A dot of .5rem in `--mine` before each tab already opened.
  - Light the ledge when prediction and explanation are both open. It still never blocks.

**8. Comparar open, 1366×768: the figure must fit beside the text.** *Medium. Not tried.*
- **What happens:** content is 926 px tall, so the ledge cuts the figure's buttons. "Ver el caso k = 1" and "k = 2" fill an extra row, far from the sentence that explains them.
- **Change:**
  - Move those two buttons under the paragraph that says "con k = 1 la acción baja".
  - Once open, show the original questions in one line with ellipsis.
  - Below 800 px of height, set `--instrument: 10rem`.
  - Goal: the action value and "Ver el movimiento" visible without scrolling.

**9. Whole application: a closed type scale.** *Medium. Not tried as a whole.*
- **What happens:** I counted 21 sizes at 1440, 20 at 1366 and 14 on the phone. Several are nearly equal: 16, 17, 18, 19 and 20; or 43.7, 44.1, 46.4 and 46.6.
- **Change:** eight steps, plus the page number.

| Token | Size | Use |
| --- | --- | --- |
| `--text-small` | 17 | Labels, controls, notices, axes of the figure |
| `--text-body` | 20 | Reading, slips, explanations |
| `--text-lead` | 24 | Summary, own words in small places |
| `--text-own` | 22 to 28 | Own words |
| `--text-h2` | 28 | Headings inside a sheet |
| `--text-asked` | 26 to 34 | A question with other things beside it |
| `--text-asked-alone` | 28 to 44 | A question alone |
| `--text-title` | 38 to 60 | Title of the screen |

**10. Leer, computer: calmer lower half.** *Small. Tried, except the clamp.*
- **What happens:** in light mode, the yellow `#ffe28a` slip is the brightest thing on a desk meant not to shine. Below it, a thick orange bar competes for attention. At 1366, a page with a note overflows by 39 px and hides the section labels.
- **Change:**
  - `--slip: #d9bd68` in Leer in both modes.
  - `.edges` 2.25rem tall; pages .5rem; current page 1.5rem.
  - Slips straight: `rotate: none`. A tilt of 0.4° looks like a rendering error, not paper.
  - When the page has a note, clamp the carried prediction to two lines.

## Small polish

| Where | Now | Change |
| --- | --- | --- |
| Page buttons in Leer | `−` and `+`, like a quantity | `‹` and `›`. Keep `−` and `+` in Terminar, where one corrects a number |
| Corner radii | 5, 4, 3 and 2 px, and the new `.tool` uses 8 | 8 px for anything pressed, 4 for sheets and wells, 2 for slips |
| `.solid` | Hard 2 px shadow, unlike the rest | Remove it |
| Titles | Line height .98; "p" touches "l" in "principio / Hamilton" | 1.04 |
| Retomar, answered | "Volver a esta pregunta" ×3 | "Cambiar" |
| Retomar, answered | "Recordármelo" 50 px below its answer | Same row as "Cambiar" |
| Retomar, "Me acuerdo" | Nothing to check against | Offer the reminder there too, as "Comprobarlo" |
| Predecir | "Arrastrá el punto del medio" twice after confirming | Keep it in the figure, drop the sentence |
| Prediction field, phone | Four lines, first one cut off | `field-sizing: content; max-block-size: 14rem` |
| Explicar | Empty grey line before starting | Show it only while speaking |
| Explicar, after speaking | "Empezar los dos minutos" again | "Explicarlo otra vez" |
| Explicar, writing | 3 px orange frame around half the sheet | 3 px line on the left only |
| Terminar | "Querés repasarlo." | "Te quedó para repasar." |
| Listo por hoy, nothing written | "Nada escrito." three times | Hide empty parts; one line: "Hoy leíste, sin escribir." |

## What must not be touched

- The ledge with its six knots and one way on. It answers "where am I and what next" on every screen.
- The desk going dark in Leer, also by day, and the huge page number at full brightness. I tried dimming the number and it looked disabled.
- The person's words in orange italic, and their prediction coming back beside the book.
- The sealed explanation, and "read" kept apart from "understood".
- The red book with its ribbon. It is the only object, and that is why it works.
- Alegreya with Alegreya Sans, and the plain voice: "No me sale", "Cerré el libro".
- The figure: direct, and it hides the answer until one predicts.

## Will the system hold what is being built?

Mostly yes. I read the current working files but did not see them running. Three warnings:
- `.tool` puts a grey surface behind every secondary action. With two in Leer plus a slip, it becomes a row of grey pills. Allow one with a surface per area; the others get it on hover.
- `.tool` in `--mine` would bring back problem 3.
- Long section titles must be cut, not wrapped, or problem 1 returns.

## Principles for the screens to come

1. One thing leads each screen, and it is what to do now.
2. Objects stand on the ledge; empty space goes at the bottom or above them, never between a question and its answer.
3. Orange is what the person did. A program not started has none.
4. State is shown with the thing itself (ribbon, filled knot, turned pages), not with percentages or badges.
5. Edges at 40 px, the eight sizes, three radii.

**Home, computer.** The same room and ledge, with three levels:
- **Left, 17rem:** the current book on the ledge, with its ribbon at the last page.
- **Centre, the only sheet:**
  - Small label "Donde quedaste".
  - Title "El principio de Hamilton".
  - "Página 37 de 45. Te falta explicarlo."
  - Their last doubt, in orange: the thread to pick up.
- **Right, on the room without a sheet:** "Después", with the next two steps as plain lines, then "Ver todo el recorrido".
- **Ledge:** the knots of the stage on the left; "Seguir en la página 37" in orange on the right.
- **First time:** the same composition, with "Empezá por acá", no ribbon, and "Empezar".

**Home, phone.** The sheet first, a 6rem book in its top right corner, "Después" below, and the button on the ledge. No greeting, streaks or charts.

**Route of the program.** One vertical thread with the same knots; only the current step is open, with its summary.

**Library.** Spines on ledges, grouped by stage, with the ribbon only on books being read. The cover appears on choosing one.

## What would make it memorable

1. **"Lo que dijiste la otra vez".** After trying in Retomar, one sees one's own earlier explanation, with its date. Over decades, this is what no other product can give. It needs saved state.
2. **The predicted path.** Before confirming, the person draws the path they think wins. Comparar shows it as a faint line under the real one: one's own mistake, seen.
3. **The edge of the book as memory.** The page bar becomes the edge of the book in home and library: pages read, and dots where there were doubts. A dot opens that doubt.

## Requirements

| Spec | Verdict |
| --- | --- |
| S2 | Met |
| S3 | Met |
| S7 | Partly met: responsive, light and dark work. Keyboard focus, reduced motion and installing were **not checked** |
| S11 | Not met in the published copy; being changed by the other person |
| S13 | Review delivered; the polish is still to be done |

A safety guard blocked my keyboard script: it read a method name (`p.key`) as a sensitive file. I left that check out instead of working around it. Someone should still tab through the six acts. The phone was emulated, so thumb comfort is judged from position and size, not from a real hand.

## Screenshots

Folder, also the only scratch directory I created: `C:\Users\amand\AppData\Local\Temp\gpAMu1Dk\ga3oLEhz\tmp.3TJfkmSw4w`

- **Computer:** `contacto-computadora.png`
- **Phone:** `contacto-telefono.png`
- **With the changes applied:** `propuesta-computadora.png`, `propuesta-oscuro.png`, `propuesta-telefono.png`, and 1366 in `sh/prop-1366.png`

| Point | Screenshot in `shots/` |
| --- | --- |
| 1 | `390-light/10-leer-first`, `13-leer-noted`, `20-leer-p44` → `propuesta/390-4-leer` |
| 2 | `1440-light/01-retomar`, `05-predecir`, `32-terminar` → `propuesta/1440-1`, `-2`, `-8` |
| 3 | `1440-dark/02-retomar-3`, `1440-light/25-comparar-sealed` |
| 4 | `1440-light/25-comparar-sealed` against `26-comparar-open` |
| 5 | `1440-light/05-predecir` against `10-leer-first` |
| 6 | `1440-dark/01-retomar`, `25-comparar-sealed` → `propuesta/1440-dark-1`, `-6` |
| 7 | `390-light/25-comparar-sealed`, `31-comparar-doubts` |
| 8 | `1366-light/26-comparar-open` |
| 9 | Measured on the page, not visible in one screenshot |
| 10 | `1366-light/13-leer-noted` → `propuesta/1366-4-leer` |

I changed nothing in the repository, and the server on 4187 is still running.

**Risk:** low for 2 to 6 and 10, which are mostly CSS and tokens, though the other person is editing the same style files, so apply them after that work lands. Medium for 1, 7 and 8, which move elements and need a new check of focus order. Medium for 9, which touches every screen and should go alone.
