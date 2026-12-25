# Stage 1 as written in `content/`: review

**Verdict: not yet.** Fix items 1 to 6 first; all are small text or order changes. Items 7 to 14 can go in the same batch. Nothing in the physics of the closings failed.

I read the snapshot staged over `41dcb6e`. It was committed as `f08ee29` while I worked; only `complex-numbers` and `sound-wave-equation` differ, and they already fix two duplicates I had found.

Paths are under `content/programs/physics-mathematics/`.

## Must change before installing

**1. The app sends the person to the answer of problem 9 before the problem.**
- `nowOf` and `itemsOfPhase` (`packages/web/src/study/route.ts`) put every reading before the closing.
- After reading 60, the main button therefore opens Tong 7.4.6. The previous reading said to stop there because "cuenta parte del problema".
- Its objective also answers point 5: "qué parte del universo no puede mandarle nunca una señal…".
- **Fix, `program.yaml:334`:** move `physics.accelerated-motion` to be the first step of `what-returns-by-itself`, with this note:
  > Es el mismo viaje del problema que acabás de cerrar, contado por otra persona. Sirve para corregirte. Si todavía no lo hiciste, dejá ésta para después.
- Then move the note "Desde acá los dos caminos son el mismo…" so that it still opens phase 10.
- Phase 14 has the same order with King 7 and Feynman 51 and 52, but nothing leaks. Use this note on those three:
  > **Va después del problema.** Abrí antes el problema: está al final de la lista de la fase.

**2. Problem 9: the first three hints lead down the old, harder road** (`exercises/one-g-trip-to-alpha-centauri.yaml`).
- They ask for the momentary rest frame and for "una función de la velocidad que sí [se suma]". The statement now gives the force, and the hyperbolic functions can be skipped.
- The three good hints are 4 to 6, so a stuck person opens the wrong ones first.
- **Fix, wording only, same count:** put the texts of 4, 5 and 6 in positions 1, 2 and 3. Put the old ones in 4, 5 and 6, each beginning:
  > **Otra manera, más larga.**

**3. The same leftovers in problems 2 and 3.**
- `hearth-age.yaml`: hints 2 and 3 ask the person to deduce the rules that the statement now gives. Move the texts of 4 and 5 to positions 2 and 3. Then:
  - Hint 4: "**Sólo para «Para ir más lejos».** Cada átomo es una moneda muy cargada…" (the old text).
  - Hint 5: "En una diferencia, los azares a veces se compensan. Por eso se suman los cuadrados de los márgenes, y no los márgenes."
- `stopped-moon.yaml`: hint 2 repeats the statement, and the useful one comes after the Kepler hint. Put the text of 4 in 2. New hint 4:
  > ¿Cuántos días vale tu unidad de tiempo? Buscá qué combinación de $r_0$ y $a_0$ da segundos.

**4. Problem 13: our question gives away part of the exam** (`struck-string-and-crossing-pulse.yaml`).
- MIT 5(b) asks "What is the lowest unexcited mode?". Our statement, read before trying, asks "¿Por qué el modo más grave no suena en A?".
- **Text:**
  > **Una pregunta nuestra.** Hacela al final. ¿Se podía saber qué modos callan sin integrar? ¿Dónde y cómo habría que golpear para que el más grave sonara lo más posible?

**5. Problem 8: the short answer to point 4 is the old one** (`receding-moon.yaml`, `solution.answer`).
- The statement asks for two distances and which way the system goes. The answer gives one distance and "es un mínimo de la energía".
- **Text:**
  > Hay dos. La lejana, a unos $5{,}54\times10^{8}$ m, con día y mes de unos 47 días de hoy: hacia ahí va. La cercana, a unos $1{,}46\times10^{7}$ m, con 4,9 horas: de ahí se escapa siempre. Al ritmo de hoy tardaría unos 4 500 millones de años.

**6. Two review questions of stage 2 send the person to pages that do not answer** (`program.yaml`, prerequisites of `analytical-mechanics`). I opened the pages.
- **"¿Por qué una fuerza central conserva el momento angular?" → Dourmashkin 25.6.** That section (p. 25-20) assumes $L$ is constant. The reason is in 25.3 (p. 25-7). Point it to `activity:physics.planetary-orbits`, with:
  > Si no sale: Dourmashkin 25.3, o Kleppner 10.3.
- **"¿Cómo se mueve un bloque sobre una cuña que también resbala?" → example 8.10.** There the wedge is *pushed* with a given acceleration; it is not free. **Text:**
  > ¿Qué aceleración tiene un bloque que baja sin rozar por una cuña que alguien empuja con aceleración constante?

  The plan notes make the same claim ("el bloque sobre la cuña que también resbala").

## Should change

**7. Three points of what one must know are false or incomplete.** The plan has them too.
- `transients.yaml:8` is false as written. Stored energy oscillates within each cycle unless the drive is at $\omega_0$; only its average is constant.
  > Decir por qué la energía guardada, en promedio, no cambia una vez que el movimiento se instaló.
- `ropes-drag-and-pulleys.yaml`: something thrown down faster does pass the limit speed.
  > Decir qué velocidad no pasa nunca algo que se suelta en un fluido, sin resolver la ecuación.
- `forces-in-circular-motion.yaml`: the mass alone is not enough.
  > …a partir de la masa de la Tierra y de la distancia.

**8. Problem 12 says something false** (`unequal-masses-and-beads.yaml:30`): "Los demás problemas de esos exámenes son de luz".
- No. 5 of the first exam is problem 13 A, and no. 3 of the second is sound in a pipe.
- **Text:**
  > Los demás problemas de esos exámenes dejalos. El n.º 5 del primero te espera en la fase 13: no mires su solución, págs. 12 a 14.

**9. The purchase advice lost its warnings** (`whyHere` of stage 1).
- The plan says that nobody tried the Kleppner path and that no expert reviewed this. Both now live only in the stage's `verification`, which `build-program.ts` never reads.
- Stage 1 also says "Kleppner es el que compraríamos", while stage 2 says that if you buy only one, buy Goldstein.
- **Add after "No se buscó el precio.":**
  > Si en toda la carrera vas a comprar uno solo, que sea Goldstein, en la etapa 2: sirve en tres etapas, y Kleppner, sólo en ésta. El camino gratis lo probaron dos IA; el de Kleppner no lo probó nadie. Ninguna persona experta revisó la etapa: si algo no te cierra, puede que tengas razón vos.

**10. `program.yaml:29`:** "el problema que cierra cada fase, uno solo" is no longer true in phases 4, 5, 12 and 13.
> …el problema que cierra cada fase, en papel, como un parcial; en algunas son dos cortos.

**11. `units-and-estimates.yaml`:** the screen shows the skip note *before* what to read, so "Lo demás" refers to nothing.
> De 2.2 a 2.4 leé sólo lo que se nombra abajo. Lo de Planck, la estructura fina, Rydberg y el aliento de Lao-Tsé usa cosas que llegan después.

**12. `pendulum-with-large-swings.yaml:14`:** the 10 pages are for both books, but the note gives them all to Simmons.
- Simmons: "§ 5, la parte del péndulo."
- At the end of the Dourmashkin note: "Entre los dos, 10 págs."

**13. Numbers that the README forbids:**
- `fourier-on-a-string.yaml:17`: "del problema 12" → "del problema que cerró la fase anterior".
- `receding-moon.yaml`: "el planeta del problema 5" → "el planeta que cae de a poco, en la fase 5".

**14. `verification` of stage 2:** "los capítulos de Feynman I del repaso" → "el capítulo 20 de Feynman I del repaso". It is the only one left.

## What held

- **Fidelity.** I compared the plan sentence by sentence with `content/`, both ways. All 92 readings (22 optional) are there, in order, with their sections, pages, stops and both ways. Statements, data, warnings, solutions and criteria are the plan's; items 2, 3 and 5 are the only leftovers.
- **The two students' corrections.** All arrived, or were changed for a reason in the plan notes: heat, ages, focus, rod, example 8.8, 20.5, $J$ fixed, both $\Gamma$ errors, matrices, the pulse and beats.
- **As the person.** I built it with the app's code and read all 92 readings and the 14 closings as text. Except for items 1 and 11, it is plain what to open and when to stop. The warnings on published solutions appear only on opening the solution.
- **Links.** All 59 distinct addresses answer. I downloaded both MIT books, Tong 7 and the 18 exam files:
  - the 23 Dourmashkin chapter sheets and the 11 Georgi sections I checked open at the right page;
  - all exam numbers I looked for, and the solution pages, are as stated.
- **S25, five closings:** the bird, the Moon that stops, the planet and the odd force, Alpha Centauri, the struck string. Every step is given by the statement or by a reading that comes before. No new gap.
- **Numbers.** I recomputed the main numbers of problems 2, 3, 4, 6, 8, 9, 10 and 14, the space station in 5, and the lags in 11. All agree to the digits given.
- **The other points.** I read all 168, and those of the phases. Only item 7 failed, plus the leak in item 1.
- **Later stages.** Stages 3 to 20, the destinations and the branches speak truly of the new stage 1.
- **Checks.** `npm run check:content` exits 0, with 2 warnings about the examples package. `npm run check:solutions` passes 30 of 30.

## What I could not check

- **Paper books** (Feynman, Apostol, Simmons, King, Kleppner): not opened. Points that rest on them were judged as physics, not against the page.
- **Dourmashkin:** I opened only the pages needed for doubts, not every asked section.
- **The real screen:** I read the built data and the components, not a browser.
- **The Kleppner path**, and whether the times are true for a person.
- Problem 7's general formula and the published solutions: I did not redo them.
- No human expert has seen this; I am an AI too.
