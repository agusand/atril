# Review of stage 1, problems 1 to 4

2026-12-24. The author of this report wrote none of the problems.

I am an AI reviewer, not a human expert. I did the four problems from the statements alone and wrote my answers down before opening any hint or solution. Afterwards I checked both sets of numbers with inline programs.

**No solution has a calculation error.** One question, in problem 2, has several correct answers, and the solution accepts only one of them.

| Problem | Verdict |
|---|---|
| 1. Water | Use it |
| 2. Hearth | **Correct first** (point 3, one sentence) |
| 3. Moon | Use it |
| 4. Probe | Use it |
| 8 and 10, last touches | Use them |

## Wrong: correct before use

**Problem 2, point 3 (statement at line 172, solution at 222–224).** The statement never says whether each hearth has its own empty-detector run, or whether that run also gets longer. This changes the answer:

| Reading | Difference ÷ margin | Hours per hearth |
|---|---|---|
| Each hearth has its own empty run, and it gets longer too (the solution) | 1.27 | 25 |
| One 10 h empty run serves both, so its randomness largely cancels in the difference | 1.48 | **18** |
| Separate empty runs, kept at 10 h | 1.27 | **53** |

- The second reading is the most careful one, and the solution would tell that person they are wrong. The conclusion, "cannot be told apart", holds in all three.
- **Statement, line 172:** «Medido igual, **con su propia medición del detector vacío**, da 9 300 años. […] ¿cuántas horas habría que medir cada uno, **alargando igual la del detector vacío**, para que…?»
- **«Para juzgar», near line 245:** add that someone who used a single empty run gets about 18 h, and that this is right.

## Misleading

- **Line 3:** «empieza en el capítulo 1 y termina en el 52». The stage skips chapters 26 to 46, and only the maintainer's notes say so. A beginner will think the plan has a hole. Add: «Se saltea del 26 al 46: se leen en las etapas 5, 6 y 7».
- **Line 1297:** «En los dos casos […] aunque el sensor siga mostrando dos frecuencias en la cuerda golpeada». This is true only when one string is struck. With equal strings struck together there is a single frequency, as line 1283 says. Limit the sentence to the single-string case.
- **Line 120:** the main reason for the error in problem 1 is missing. Creating surface also takes heat from the surroundings, and the 0.06 J leaves that out. With it the cost is about 0.13 J/m² (from memory), which gives d ≈ 3.6 Å, close to the real 3.1. What the line says points the right way but is vague.

## Minor

- **Line 114:** the question is about 18 g but the solution answers per gram. Add «en 18 g: 4,1 × 10²⁴».
- **Line 118:** about 7.5 % of the vaporisation energy pushes the air away and does not hold molecules together.
- **Lines 344 and 352:** «4,9» and «4,8» days look like a numerical error. They are 4.85 (calculated month) and 4.83 (measured month), so give both with two decimals.
- **Line 371:** using the velocity at the start of each step gives 1.26 (5.5 days). Using the one at the end gives **less** than the true time, 1.08 (4.7 days). Mention both.
- **Line 315:** v²/r is stated without proof. As I remember it, Feynman derives it in chapter 11, which is phase 4. The tangent argument at line 323 is enough, so move it up.
- **Line 29:** update who has reviewed what.

## What I found right

- **Problem 1:** 2 264 J/g, 231 km, d = 1.66 Å, oil film 1 nm, factors 6.9 and 1.9, 6.8 × 10⁻²⁰ J, 11 °C. The cube model and the bond-counting model agree, and the bond count is right.
- **Problem 2:**
  - 9 006 ± 161 years. The √N argument is sound: p(1−p) ≈ p, and independent variances add.
  - Contamination gives 9 170 and 36 300 years.
  - The limit is 38 500 years, or 48 000 with ten times longer.
  - The 63/37 split of the hours is right.
- **Problem 3:**
  - 27.4 days, 17.5 km, bound of 6.18 days. Every row of the table matches.
  - The squashed ellipse is right: π/(2√2) = 1.1107, the same by direct integration. Orbits with a small sideways speed approach it (1.119, then 1.111).
  - The impact speed is 11.1 km/s.
- **Problem 4:**
  - 11.46 km/s seen from Jupiter; 10.8 before and 23.2 after, seen from the Sun. A simulated flyby gave 23.22.
  - 1.69 × 10¹¹ J and −6.8 × 10⁻²¹ m/s. Maximum 24.6 km/s, minimum 1.6 km/s.
  - The reason the speed is conserved is right, and each number is in the correct frame.
  - All three turns are possible without touching the planet. The closest pass is 1.5 Jupiter radii.
- **Problem 8:** 8.23 s from amplitude alone. The delay goes from 3.70 to 5.65 s, so the net gain is **6.27 s per day**. Accepting both 8.2 and 6.3 is correct.
- **Problem 10:** all 12 ratios in the table match. With one string, the beat is deepest at 0.4 Hz whichever string is struck.

Each of problems 1 to 4 is one situation worth understanding, not a list of exercises. The mathematics stays within what the plan assumes, and the physical data agree with what I know. The time estimates look plausible, but nobody has tried them.

## Phases 1 to 4

- The order makes sense, and derivatives arrive just before Feynman 8. The readings do add up to 58. The opening is clear apart from line 3.
- **To check in the books (from memory):**
  - Apostol 3.4 includes a theorem on the continuity of integrals, but integrals only arrive in reading 12. If so, say to skip it for now.
  - Feynman 6 may use an integral sign for areas. If so, one sentence would do: «leelo como un área».

## Could not check

- The books themselves: section contents, and whether each chapter covers what the problem needs.
- The real times, and how a true beginner would do.
- The simulations the document mentions as its own checks; I ran mine instead.

## Verdict on stage 1

- **S15, the plan document: met**, with line 3 to fix. The order, book changes and chapters are explicit. I did not check how the application shows it.
- **S16: unmet until problem 2, point 3 is corrected.** After that it is met for problems 1 to 4, 8 and 10. I did not solve 5, 6, 7, 9 or 11 again.
- **S19, stage 1: met.** It starts at chapter 1 and says nothing about where the person is. The other stages are outside this review.

I changed nothing in the repository and created no files or scratch directories. There are no regression tests to hand over, because this is a text document.
