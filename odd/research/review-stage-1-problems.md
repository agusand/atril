# Review of the reading plan of stage 1 and its five problems

By an AI agent that did not write them, 2026-12-24. It is not a review by a human expert.

**The plan can go ahead, but no problem should be used exactly as it stands.** The computed numbers reproduce, with one small exception (minor 2). Three conclusions would mark a correct answer wrong: the contact in problem 4, and the octave and the two strings in problem 5.

I am an AI reviewer, not a human expert. I worked from the statements alone first, but the output with your solutions arrived in the same step as my first numeric run. My derivations for problems 1 to 3 and the main results of 4 and 5 came before it.

## Wrong

**W1. Problem 4: the loss of contact depends on how the data are read** (`01-reading-plan.md:448`, `:450`, `:527-533`)
- **It says:** the wheel lifts off between 33 and 41 km/h, because 3.96 kN exceeds the static 3.83 kN. That margin is 3.5 %.
- **Problem:** the 3.5 cm and the 37 % are measured on the real car, tyre included. Of those 3.5 cm, 3.4 mm are the tyre compressing. Read that way, contact is never lost:

| Reading of the data | Peak oscillating load | Contact (static 3.83 kN) |
|---|---|---|
| Ours: rigid tyre for the data, body fixed | 4.08 kN | Lost, 33–41 km/h |
| 3.5 cm includes the tyre, same ζ | 3.92 kN | Lost, 34–39 km/h |
| 37 % measured on the full model | 3.74 kN | **Not lost** |
| Both measured on the full model | 3.58 kN | **Not lost** |

- **It should:** raise the washboard from 2 cm to 2.5 cm. The four peaks become 5.1, 4.9, 4.7 and 4.5 kN, so contact is lost in every reading. At 80 km/h it is still kept: about 3.0 kN of oscillation, minimum about 0.9 kN. Recalculate point 5, or say that 3.5 cm and 37 % are for the suspension alone.

**W2. Problem 5, point 5: what is heard** (`:594`, `:691`)
- **It says:** with δ = 0 the struck string falls silent at 1.25 s, as the answer to "¿qué se oye?".
- **Problem:** the energy exchange is right, but the sound comes out through the shared bridge, roughly as x₁+x₂. With δ = 0, x₁+x₂ contains only one mode, so its amplitude is **constant and no beat is heard**. With δ = 1 Hz it swings between 0.56 and 1, so there is a beat, 1.08 times per second. That is the opposite of the impression ours gives.
- **The same flaw is in the statement:** if both strings are struck equally, the beats at δ = 0 vanish in depth. They do not stay at 0.4 per second.
- **It should:** ask how each string moves and where the energy goes, not what is heard. Describe 0.4 as the smallest separation between the two frequencies. "What does the bridge radiate?" would be a good extra question.

**W3. Problem 5, point 2: the main number contradicts the statement** (`:582`, `:591`, `:636-642`)
- **It says:** 523.65 Hz, taking 261.6 Hz as the frequency without stiffness.
- **Problem:** the statement says that the string *is tuned* to 261.6 Hz, and asks about double 261.6 Hz. The solution quietly changes that to "double the real fundamental". With its own main reading, the beat against 523.2 Hz would be 0.45 Hz, not 0.34.
- **It should:** give **523.54 Hz**, 0.34 Hz above 523.2, one beat every 3 s. The other reading can be the side note.

## Misleading

1. **Problem 2, point 3: which clock?** (`:204`) The Earth's clock gives 50 days and 0.14c. The ship's clock, where v = c·tanh(gτ/c), gives 61 days and 0.17c. Both are correct. Add "según el reloj de la Tierra".
2. **Problem 4, point 1: "se sacude más"** (`:454`, `:504`) By displacement the worst speed is 60 km/h. By acceleration it is 75 km/h, and the solution itself says that comfort follows acceleration. Ask for displacement, then for acceleration.
3. **Problem 4: the tyre is not that rigid** (`:506`) With both masses, the peak on road A is 6.75 cm, not 5.96, which is 13 % more. "The wheel follows the ground" hides that error.
4. **Problem 4, the mechanic** (`:519`) Doubling the damping lowers the washboard load to about 2.8 kN, so contact is kept. "Para la ruta, no" omits the strongest argument in favour.
5. **Problem 3, "es el futuro"** (`:401` area) It never says how long. At today's rate it takes more than 4,000 million years, and about 14,000 million with a 1/a⁶ torque. The Sun changes first.
6. **Problem 5, "sin latidos"** (`:582`) Not all the harmonics can agree. The fourth mode of the low string is at 1049.75 Hz, against at least 1047.07 for the second of the high one. Say that the tuner listens to the second mode against the fundamental, or accept that objection.
7. **Taylor comes after it is used** (`:191`) From memory, the low-speed expansion that yields the energy is at the end of Feynman **15**, not 16. Move reading 8 before 15, or correct the reason.
8. **Simmons § 17 uses complex exponentials** (`:433`), from memory. They only arrive in readings 20 and 21. Move § 17 after them, or warn.
9. **Feynman 48 leans on unread chapters** (`:574`). From memory, it includes a section on quantum amplitudes and refers to optics. Give it the same warning as chapter 47.

## Minor

1. Problem 2 (`:248` area): "la fuerza vale mg en los dos sistemas" is stated as known, and it is not in these readings as far as I remember. The first route proves the result; say so.
2. Problem 1, air: with drag also during the stretch, the force falls 2.1 %, not "algo más de 1 %". The conclusion holds.
3. Problem 3: say that the final "día" is one turn relative to the stars.
4. Problem 4, point 2 uses 64 km/h although "esa velocidad crítica" was 60. The answer, two undulations, does not change.
5. Line 34 says that phases 1 to 4 use only chapters 12 to 25, but phase 3 sends the reader to Feynman 7.

## Can they be solved with what was read?

| Problem | What the readings do not give | One situation? | Time stated → my judgement |
|---|---|---|---|
| 1 | Rope around a curve; hint 2 opens it | Yes | 2–3 h → 3–4 h |
| 2 | Acceleration felt on board, additive rapidity, photon rocket | Yes | 3–4 h → 5–7 h |
| 3 | The bulge that leads the Moon, stability from energy | Yes, the best one | 3–4 h → 4–6 h |
| 4 | Moving support *with* a damper, and two masses before King 4 | Yes, but long | 4–5 h → 6–9 h |
| 5 | Little; the fourth-order term is given | **No**: points 3 and 4 are separate exercises | 5–6 h → 8–10 h |

Nobody has tried any of these times, mine included.

**Hints.** They are graded, with three exceptions:
- **Problem 3, hint 1** gives away nearly all of point 1. Ask first which turns faster, the Earth or the Moon.
- **Problem 5, hint 3** hands over the model that the statement asks them to invent. Put a verbal hint before it.
- **Problem 3, the statement** itself announces the two solutions.

## Order, phases and the edition notice

- **Order:** apart from misleading 7 to 9, the interleaving makes sense, and I found no unjustified repetition.
- **Length:** phases 1 to 3 are short. Phase 4 has 12 readings and phase 5 has 14, including five King chapters, so the end is not in sight. Split phase 5 at the "descanso natural". Problem 5 splits well too: strings and bridge (point 5) after King 4 to 6, octave and dispersion at the end.
- **Edition notice:** the arithmetic is right, and it admits that the only known split is German. But it is 15 lines for someone already in chapter 12, about a doubt that matters only in phase 5. Leave one line at the top and move the rest there.

## As that person: ten seconds?

**No.** The first reading is at line 46, after the rules, a table and the edition checks. Start with: "**Hoy: Feynman I, capítulo 12. Después: Simmons, § 1–5.**" Take "Qué cambiaría en E01" (`:743`) out of their document; it is a note for whoever maintains the plan.

## Solved and found correct

- **Problem 1:** 5.20 kN; with friction 6.48, 2.95 and 9.43 kN; 3.25 kJ lost (31 %) by both routes; 6.2 kN when the rope transfer is counted.
- **Problem 2:** 6.00 and 3.58 years, 0.952c, 0.67 light years, 1/40 and 1/1,630, news from 1.63 years, horizon at 354 days.
- **Problem 3:**
  - Today: 2.1 ms per century, 3.1 TW, 3.7 % to the Moon.
  - The end: 5.54×10⁸ m and 47 days; 1.46×10⁷ m and 4.9 h; which root is stable; 2×10²⁹ J.
  - Tilted axes: 5.41×10⁸ m, 45.6 days and 4°.
- **Problem 4:** ζ = 0.30, the rigid-tyre table, the crossing at √2, the wheel at 11.8 Hz and 34 km/h, and 2.4 kN at 80 km/h.
- **Problem 5:** 715 N, B = 4.28×10⁻⁴, both rows of energies, 18.8 mJ, 325 and 402 m/s, √(δ²+κ²), 1/650, 14 %, and mode 17.

## Could not check

- The books themselves and the web: I had no network. My comments on what each chapter contains are from memory, including misleading 7 to 9.
- The user's editions, and whether a Spanish edition was split.
- The origin of the physical data, and the real times.

## Verdict

| Problem | Verdict |
|---|---|
| 1. Climber | **Use it.** The air percentage can be fixed in passing |
| 2. Alfa Centauri | **Correct first**: one phrase, which clock |
| 3. The Moon | **Correct first**: time scale and hint 1. The physics is right |
| 4. The car | **Correct first**: W1 is required, then misleading 2 to 4 |
| 5. The tuner | **Correct first**: W2 and W3, and split it. No need to replace it |

**S15:** partly met; the order between books is there, but what to read today is not visible at once. **S16:** not met until problems 2 to 5 are corrected.

I changed nothing in the repository and created no scratch files or servers. The calculations ran as inline Python, not through the packaged probe runner.

**Risk:** medium. Used today, problems 4 and 5 could tell somebody who reasoned well that they are wrong. Phase 1 can start now; its problem is sound.
