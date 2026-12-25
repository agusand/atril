# Writing content

For agents that write in `content/`. The file format is in [`packages/academic-content/README.md`](../packages/academic-content/README.md). This page says what good content has and how much of it.

| Piece | Is | Rules |
| --- | --- | --- |
| **Light reading** | Which chapter to read now, and what for. It is the norm: the person sits down and reads | [Light readings](#light-readings) |
| **Closing problem** | One problem on paper at the end of each phase, like an exam | [Closing problems](#closing-problems) |
| **Full unit** | A reading with things to recall, try and rebuild. An optional help, for few subjects | The rest of this page |

## Light readings

- **Only what helps to decide and to read:** `title`, `motivation`, `skipIf`, the exact parts and, for a few, what to look for in `attention`. No prompts. A field with nothing to say is left out.
- **`objectives` says what one must know at the end.** See [below](#what-one-must-know-at-the-end).
- **`title` names the subject.** Whoever has another edition finds the reading by it, so it never says only a number.
- **`motivation` is one or two sentences** about why it comes now. How to read it goes in `instructions`; why it is at that point of the route, in the `note` of the step.
- **`skipIf` is a test that the person can do,** and completes "Podés saltearla si…". If nothing depends on the reading, use `optional` in the step.
- **The identifier is the subject,** such as `math.partial-derivatives`. Never the number, the phase or the book: the reading will move.
- **Do not number other readings.** Name them: "la lectura sobre la integral". Their number changes.
- **A chapter number belongs to one edition** and has its verification in the catalogue. What nobody checked says so.
- **Two books for the same reading are one activity,** so progress stays if the person changes of book. What is studied is the book that the person has; the other, such as a free one, has the role `alternative`. If they would have to buy it, the free one is what is studied: Cline and not Goldstein. `instructions` has a paragraph of its own for the `alternative`, which begins exactly "**Si vas con Goldstein,**", with the surname of its first author: "**Si vas con Goldstein,** en lugar de Cline leé…". The application shows it apart, closed, with the sections, stops and errata of that book. What does not begin so is read by everybody, with either book.
- **When only the free book was opened or tried,** the instructions for everybody stay with the subject: no page, stop or erratum of the book of the person. The first reading of each phase says which way was tried and what their book must have for the closing problem, as a question that they answer with it in hand. The reading that gives that piece says where to read it if it is missing.
- **One work for each book.** Look for it in `catalogue/works/` first. The application recognises the books of the person by title and first author, so give a book they have the title that they know.

## What one must know at the end

The list `objectives`: 2 to 4 points in a reading, 3 to 5 in a phase. The person reads it before starting, comes back to it at the end, and finds out honestly whether they know each point.

- **One line that begins with a verb,** and is something to say, do or decide with the book closed. Never "entender", "conocer" or "familiarizarse".
- **At least one point is the idea for which the chapter is worth reading.** No drill.
- **A phase joins its readings.** Its points need several of them, and cover what its closing problem asks.
- **It names the question, not the answer,** when the reading, a hint or the problem is about to ask it.
- **It says when it holds.** Constant coefficients, a stable equilibrium, no air. Look for a counterexample to every "siempre", "nunca", "todo" and "cualquier". Do not ask why a law holds: nobody may know.
- **It must be true without the book.** If nobody opened the chapter, write physics or mathematics that belongs to its subject.

Good: "Decir qué le pasa a la energía cuando hay rozamiento, y por qué entre átomos la cuenta vuelve a cerrar."

Bad: "Entender la energía potencial." It is the title again, and anyone can say yes to it.

## Closing problems

- **One for each phase,** and it brings together most of its readings in one situation. No list of exercises, no drill.
- **It can be solved with what was read until there.** Every datum is in the statement. Say which are invented or from memory in `verification`.
- **It has everything:** `statement`, `materials`, `time` with a place to split it, `prerequisites` with what it uses of each reading, `hints`, `solution`, `criteria`, `frequentMistakes` and `further`.
- **`criteria` complete "Una buena respuesta tiene…".** Another way that is also right goes last, as a sentence of its own.
- **One that lives in its source,** such as the exam of a course, is `original` and never copies the text. `statement` says what it is about, where it is (address, exam, number), the words that are needed and what it takes for granted, and then our own questions. `source` says it again for the machine. `solution.answer`, the first thing that opens, warns of the errors of the published solution without telling them, and only then says where it is. `solution.reasoning` corrects them and answers our questions. Two short problems are one, with hints that begin "**Para A.**".
- **`further` without `answer`** is an open question. Leave it so if nobody worked it out.
- **The solution says who solved it.** Somebody who did not write it solves it before looking, and is recorded in `reviews`. That does not make it `verified`: see [what earns it](#what-earns-verified). A note never gives the result away.

**Hints are only ever added at the end.** What is recorded is the position of the last one that was opened. Do not insert, reorder, split or remove any once published: correct its wording, or add another after the last. It holds for every exercise.

**One exception:** when the statement changed so much that the first hints lead down a road it no longer asks for, the good ones go first, with the same count. Who had opened the old ones sees as many open, now with the new texts, and nothing asks them about it: that costs less than a wrong road for everyone who comes after. Keep the old ones after, saying what they are.

# Writing a full unit

**The learner never sees a unit as a page.** The application opens each activity as a session: one thing on the screen at a time, with the book on the desk. Judge a unit by going through its sessions, moment by moment, and not by reading its files.

The model is the variational principles unit, in [`programs/physics-mathematics/`](programs/physics-mathematics). It is a **key unit**: most units need less.

## Every unit has

1. **Exact readings.** Edition and sections, each with its verification state. Say when printings or page numbers differ.
2. **One open book at a time.** Split where a reader naturally stops, never inside an argument. Say where to stop.
3. **Real prerequisites.** Each one is covered earlier in the route or named at the start as assumed.
4. **Essential and skippable parts.** For each part that can be skipped, say what is lost.
5. **Prompts for each reading:** something to recall, something to try, questions to keep in mind on exact pages, and one task with the book closed. See [Prompts](#prompts).
6. **A re-entry** when a book is reopened: `recall` prompts about it, and the change of notation in `instructions`.
7. **Known errata that change what is understood,** once, in the catalogue, by printing and with their own verification.
8. **A short oral guide** that uses only required material, has at least one case solved nowhere in the unit, and says what the learner has not studied yet.
9. **Delayed questions** with reference answers.
10. **An independent academic review** before it is called ready. Record it in `reviews`.

## Prompts

Each one stands alone on a screen, in large type, with nothing around it.

- **One question.** If there is an "and", there are two prompts, or one too many. A final task may add a second short question about its own result.
- **It is understood alone.** No "that proof" or "the previous curve". Name the thing, or describe it again. An equation number is not a name: say what the equation is. The answer too is read away from the rest: repeat the formula it starts from.
- **It has something to grab.** Prefer a case that can be pictured or worked out (a skate, two rings, $f = x$ on a cusp) to a question about the theory.
- **`try` must surprise or cost something.** If the learner would guess it without thinking, drop it.
- **`guide` goes where the book raises it,** with exact pages, and at most one for each page. Do not ask what the book answers in the next line.
- **Answer the question first,** then explain. The answer is read next to what the learner wrote.
- **`recall` needs `revisit`, not an answer.** Check that what it points to does answer it: the application shows the description of the concept.
- **No answer before its moment.** Look for it in every visible text: titles, summaries, objectives, motivations, criteria, notes, errata, the other prompts, and the summary of the next activity.
- **Recognising is not answering.** If the definition on the same screen, or the prompt before it, already names what is asked, ask for the work instead.

Do not translate a page into prompts. What does not work as a question on a screen goes in `instructions` if it must stay at hand, in `debrief` if it explains, or out.

**Figures.** Ask for one only where moving something teaches what text cannot. Write down what the person moves, what responds, what they may discover, and the closed formula that will test it. The prompt must make sense without the figure.

## Conversations

The learner reads the evaluations alone, on the same kind of screen, until there is a tutor. The same files must serve an examiner.

- **The question works without anybody on the other side.** No "I will defend the proposal": put that in `oralGuide`.
- **`expected` is a good answer said by the learner,** in the first person. It does not describe a student.
- **`criteria` complete the sentence "Fijate si…"** in the second person and in lower case. They say what makes an answer solid.
- **A criterion asks only for what the question asks.** Test each one: could somebody who answers exactly what is asked, and well, fail it? If so, change the question, make the criterion a follow-up, or drop it. When a question is shortened, read its criteria again.
- **The other two levels** go first in `frequentMistakes`, as "**A medias:**" and "**Superficial:**". The format has no field for them.
- **`followUps` come without their answers.** The less obvious ones go in `oralGuide`.

## Only when it adds something

- Exercises, their hints and their checks.
- Text of our own: for a gap that the readings leave, or to correct an error in a book.
- Supplementary papers, historical notes, `connections`, `understandingCriteria`.
- **"Qué experimento lo sostiene":** a short note, only where there is an honest answer. "None, it is a theorem" and "none of its own, it reformulates laws tested elsewhere" are honest answers. Do not force it.

## Limits

They are ceilings, not targets. Going over one needs a reason.

| What | Limit |
| --- | --- |
| Reading | 10 to 20 pages of the book; fewer if they are hard |
| Prompts in a session | 8: 2 or 3 to `recall`, 1 or 2 to `try`, 2 or 3 to `guide`, 1 to `close` |
| `text` of a prompt | 35 words |
| `answer` | 60 words. 130 if it is a proof or closes the session |
| `summary` + `motivation` + `instructions` | 70 words. 100 when the book needs a warning or notation, 250 when the text is ours |
| Each note (`attention`, `skippable`, `stops`, `note`) | 25 words, and 7 notes in all |
| `debrief` | 130 words, or none. 430 when it corrects a book or completes a text of ours. Cut it with `###` headings: each part is a screen, with at most 120 words or a table |
| Objectives, criteria, prerequisites and connections | 160 words together |
| Everything visible in a session, errata apart | 400 words. 500 when the text is ours |
| Exercises | 0 or 1. Up to 3 in a key unit. All optional |
| Hints | 6, from lightest to most revealing. One idea each |
| `prompt` of an evaluation | 35 words |
| `expected` | 90 words |
| Oral guide | 4 or 5 questions. Up to 8 to choose from in a key unit |
| Delayed questions | 2 to 4 |

Words are counted between spaces, so a formula counts as a few. When a text is over its limit, cut before splitting.

The model unit has four exercises because it is the model. Do not take that as the norm.

If an explanation does not fit, the learner probably has to do something first: make it a prompt, and the explanation its `answer`.

## Exercises

- Each one reveals something: a hidden hypothesis, a limiting case, two formalisms compared. No drill.
- Do not solve in one what another already solves.
- State every initial datum. An answer that depends on a missing one is wrong.
- The solution is complete and includes a limiting case and dimensions.
- Problems of a book are cited by number, never copied.

## What earns "verified"

A solution is `verified` when all of this holds:

1. Every step was derived again after writing it, not only read.
2. The result was compared with a source opened at the place cited, **or** checked by a script kept in the repository.
3. Its `verification` names that source or script, and its `note` separates what was compared from what was derived here.

An independent review is recorded in `reviews`. It does not replace any of the three.

For everything else:

- A source supports only what someone would find by opening it there. Having read an abstract verifies the abstract.
- Page numbers, titles, editions and errata come from an opened source. Memory is not one.
- A judgement carries no `verification`: "recommended", "worth skipping", "comes back later". Give the reason in `note`.
- When the claims of one block have different states, split the block or say which is which. If the main claim lacks support, the block is `unverified`.
- A plausible sentence that limits a result ("only if", "never", "for all") is where errors hide. Look for a counterexample before writing it.
- "Minimum" says among which competitors. A minimum among neighbours can lose to something of another shape.
- **A verification note is visible at any time.** Say what was checked and how, by point or by prompt, and never the result. "The distances were computed here", not the distances.
- A scan of doubtful origin may be used to check a fact. Never link it as reading.

### Errata

- Compare each entry with the line of the list, not with an earlier summary of it.
- A list for "the sixth printing and later" says that the error is there, not that earlier printings lack it. Use `printings` only for what the source says. If the text differs in a way that the reader can see, describe that instead of guessing a number.
- What the list says and what was derived here are told apart in the `note`. If a line of the list does not fit the book, say so and do not repeat it.
- An error that a prompt asks the learner to find does not go in the errata: it would give the answer away.

## Scripts

One small script for each exercise, in `programs/<program>/checks/<exercise>.check.ts`. `texts.check.ts` holds the claims of activities and evaluations that were derived here.

- TypeScript that Node runs directly, with `node:test` and `numerics.ts`. No dependencies.
- Only assertions that support the solution, with its initial data in sight.
- Check from an independent starting point, such as the equations before reducing them. Substituting a formula into itself proves nothing.
- A check must fail when the formula it supports is wrong: alter the formula in a scratch copy and see it fail.
- Randomness has a fixed seed.

## Before you finish

```sh
npm run check:content
npm run check:solutions
npm run typecheck
```

Then go through the unit twice, without editing:

- **As the learner,** session by session, with the book open: recall, try, read with each question on its page, close, and only then the answers. Ask whether anything is used before it is taught or answered before it is asked, and whether some moment would make you leave.
- **As the examiner,** asking whether each question assumes only required material.

Text for the learner is in Rioplatense Spanish with voseo: precise, warm, without flattery.
