# Second review of the seven problems

By an AI agent that wrote none of them, 2026-12-24. It is not a review by a human expert.

**No calculation is wrong, and nothing needs replacing.** Problems 4 and 6 still need a small text correction each: as written, they could tell someone who reasoned well that they are wrong. Problem 3 needs one word changed.

I saw no solution to problems 4 to 7 before finishing my own numbers. Your message had already given me the 15,000 and 14,000 figures for problem 3. I had read `## Specs` and `## Tasks` of `study-app.md`, not its Log.

| Problem | Verdict |
|---|---|
| 1. Climber | **Use it** |
| 2. Alfa Centauri | **Use it** |
| 3. Moon | **Use it**, after changing one word (line 312) |
| 4. Clock | **Correct first**: one phrase in the statement, one note in the solution |
| 5. Car | **Use it** |
| 6. Strings and bridge | **Correct first**: end of point 5 |
| 7. Octave | **Use it** |

## Correct first

**A. Problem 6, point 5: what the tuner hears while getting closer** (lines 698, 800, 814)
- **It says:** the beats get slower "y menos profundos, hasta desaparecer". The judging box asks for exactly that.
- **Why it fails:** this is true only when both strings are struck. The statement says that in each try the tuner strikes **only one**. Someone who follows that gets a different, correct answer:

| Own difference | One struck, the higher (min/max) | One struck, the lower | Both struck |
|---|---|---|---|
| 2.97 Hz | 0.86 | 0.89 | 0.13 |
| 1 Hz | 0.56 | 0.77 | 0.37 |
| 0.4 Hz | **0.00** | 0.71 | 0.71 |
| 0 | 1 (no beat) | 1 | 1 |

With one string, the beat starts faint, gets **deeper**, is deepest at 0.4 Hz, and then disappears.
- **It should say:** either ask "¿Qué oye a medida que se acerca, si golpea las dos?", or give both cases. Line 814 should add "si se golpean las dos".

**B. Problem 4: where the dirt acts** (lines 434 and 496)
- **It says:** the oil gets dirty, the swing drops to 2°, and the clock gains 8.2 s per day.
- **Why it fails:** that number assumes the push of point 4 does not change its effect. The statement never says so, and someone who combines points 3 and 4 gets something else:

| Assumption | Net change per day |
|---|---|
| Pendulum loses as before, push at the same instant | gains 8.2 s |
| Pendulum loses as before, push at the same **angle** | gains 6.3 s |
| Pendulum itself rubs more, same instant | gains 3.6 s |
| Pendulum itself rubs more, same angle | **loses** 0.8 s |

- **It should say:** in line 434, "se ensucia el aceite **de los engranajes**, y al péndulo le llega menos energía". In point 3, ask for the effect of the amplitude alone. After line 496, add that a push at the same angle would leave about 6.3 s.

## Misleading or minor
1. **Problem 3, line 312:** "para este punto y el siguiente" leaves point 4 out. Someone could already use 23.4° there and get 5.41×10⁸ m instead of 5.54. Write "para los puntos 2 a 4".
2. **Problem 6, line 746:** "Resulta" skips the hardest step. Add that the force on each string's mode is πTY/L and its effective mass is μL/2.
3. **Problem 7, line 916:** B′ = 4B is exact, not only "para rigideces chicas".
4. **Line 13** will need updating, because problems 4, 6 and 7 have now been read independently.

## Solved and found right
- **Problem 4:**
  - 45 %, Q = 2,040, 0.0026 s per day from friction, and 8.23 s per day from the amplitude.
  - A late push **slows** the clock by 3.70 s per day, and an early one speeds it up by the same. My simulation gave ∓3.69. The sign is right and the push is counted once per full swing.
- **Problem 6:**
  - 715 N, 3.62 N, √(δ²+0.4²), 1.51×10⁶ N/m (1.5 kN for 1 mm), 1.25 s and 13.8 %.
  - The bridge model is sound, and its three routes agree.
  - The whole table is right, including which string is struck: 1 to 0.557 for the higher, 1 to 1.30 for the lower, 1 to 0.371 for both.
- **Problem 7:**
  - 523.54 Hz, 1,049.76 against 1,048.97 Hz (0.79 beats per second), 523.93 Hz and 0.39.
  - Pluck at 1/4 from either end, 27.0 %, 325 and 402 m/s.
- **Problem 5:**
  - The table of point 3, the crossing at 91 km/h, and 11.8 Hz at 34 km/h.
  - 4.95 kN against a weight of 3.83, about 3.0 kN at 80 km/h, and at most 3.5 kN with double damping.
  - The wheel lifts off in all four readings of the data, with peaks of 5.1, 4.9, 4.7 and 4.5 kN, always between about 30 and 50 km/h. With double damping it never does.
- **Problem 3, time scale: the writer is right.** Integrating gives 15,300 million years with parallel axes and 12,800 with tilted ones. The reviewer's 14,000 matches neither.
- **Problems 1 and 2, and today's figures in 3:** the main results reproduce. The new paragraph on momentum and energy in problem 2 is correct.

## Situation, readings and time
- **One situation:** yes in all seven. The finger in problem 7 is the loosest part, but it serves the same beat.
- **Readings:** they seem enough, judging by titles and from memory. The hardest jumps are the bridge in 6 and the moving ground with a damper in 5; the hints open both.
- **Times:** plausible and honestly labelled as untested. Problem 6 could run past 7 hours if the learner has to find the bridge model alone.

## The first ten seconds
**Yes, it is clear.** Line 3 says what to read today, what comes next and when to return to Feynman. "Hoy" is fixed text, though, so from the second reading on the document no longer says where one is.

## Could not check
- The books, the learner's editions, and what each chapter really contains.
- The real times and the origin of the physical data.
- I did not solve the "para ir más lejos" of problems 1, 2 and 5, or the qualitative one in 6.

## Specs
- **S15: met in the document** for order, chapters and moving between books. "Where one is" is not met yet; it depends on the application (T15).
- **S16: not met yet, but close.** There is one paper problem per phase and no lists of basic exercises. It is met once A and B are corrected; I would fix line 312 at the same time.

I changed nothing, and created no files, servers or scratch directories. The calculations ran as inline Python, not through the packaged probe runner. During my work, new files that are not mine appeared in `packages/server`: `src/outside-copy.ts` and four tests.
