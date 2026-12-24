# Writing a unit

For agents that write study units in `content/`. The file format is in [`packages/academic-content/README.md`](../packages/academic-content/README.md). This page says what a good unit contains and how much of it.

The model is the variational principles unit, in [`programs/physics-mathematics/`](programs/physics-mathematics). It is a **key unit**: most units need less.

## Every unit has

1. **Exact readings.** Edition and sections, each with its verification state. Say when printings or page numbers differ.
2. **One open book at a time.** Split where a reader naturally stops, never inside an argument. Say where to stop.
3. **Real prerequisites.** Each one is covered earlier in the route or named at the start as assumed.
4. **Essential and skippable parts.** For each part that can be skipped, say what is lost.
5. **For each reading:** one thing to predict or try first, guiding questions, and one task with the book closed. Their answers go in `debrief`, never in what is always visible: instructions, titles, summaries, objectives, motivations, criteria or notes.
6. **A re-entry** when a book is reopened: three questions and the change of notation.
7. **Known errata that affect understanding,** in one list, by printing.
8. **A short oral guide** that uses only required material, has at least one case solved nowhere in the unit, and says what the learner has not studied yet.
9. **Delayed questions** with reference answers.
10. **An independent academic review** before it is called ready. Record it in `reviews`.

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
| `motivation` + `instructions` | 230 words. 300 when a book is reopened or corrected, 400 when we supply the text |
| Notes on resources (`attention`, `skippable`, `note`) | 150 words |
| `debrief` | 220 words. 700 when it corrects a book or holds a proof |
| Those two together, against the book | About 20 words for each page read. A short section may use 350; 450 if the book is reopened or corrected, or the text is ours |
| Objectives, criteria, prerequisites and connections | 220 words together |
| Guiding questions | 3 for each reading |
| Exercises | 0 or 1. Up to 3 in a key unit. All optional |
| Hints | 6, from lightest to most revealing. One idea each |
| Oral guide | 4 or 5 questions. Up to 8 to choose from in a key unit |
| Delayed questions | 2 to 4 |

The model unit has four exercises because it is the model. Do not take that as the norm.

If an explanation does not fit, the learner probably has to do something first: put the task in `instructions` and the explanation in `debrief`.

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
- A scan of doubtful origin may be used to check a fact. Never link it as reading.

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

Then read the unit twice, without editing: once as the learner, from the first step, asking whether anything is used before it is taught or answered before it is asked; once as the examiner, asking whether each question assumes only required material.

Text for the learner is in Rioplatense Spanish with voseo: precise, warm, without flattery.
