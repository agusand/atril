# Stage 1 tried by a reader: phases 8 to 14 (free way), and Kleppner for phases 4 to 9

**Every closing can be done. Phases 8, 11, 12, 13 and 14 need a change first.** The plan and the notes were read at sha256 `455659c6…` and `6b80ec63…`.

| Phase | Verdict | Main change |
|---|---|---|
| 8 Orbits | Can be done with this change | Point 4 does not say what stays fixed. One natural reading gives the opposite answer |
| 9 Relativity | Can be done | Reading 58 uses a section that the plan skips |
| 10 The clock | Can be done | Only a clash of letters |
| 11 Driven | Can be done with this change | One question asks to prove something false. The warning sends the reader to a graph with the same error |
| 12 Coupled | Can be done with this change | The reading skips the pages with the method. Matrices are "optional", but nothing taught them |
| 13 Waves | Can be done with this change | The reflection of a pulse, and where Georgi 6.1 starts |
| 14 Sound | Can be done with this change | No opened main reading says how fast two tones beat |

## Phase 8

**1. Point 4, the two distances.** The statement says to imagine the Moon "apenas más afuera y apenas más adentro", but not what happens to the Earth's spin.
- With the spin unchanged, the far solution comes out unstable. A little further out, the day is shorter than the month, so the tide pushes outward.
- With the total angular momentum fixed, it is stable. I computed both cases.
- The S25 line "lo guía el enunciado" is not so. Proposed text:

> En cada una, imaginá a la Luna apenas más afuera y apenas más adentro, **sin que cambie el momento angular total**: lo que gana la órbita lo pierde el giro de la Tierra. ¿Qué dura más…

**2. "¿Tardaría mucho, al ritmo de hoy?"** The solution keeps today's speed (4,500 million years). Keeping today's torque gives 4,100, which is also a fair reading. Add to the solution:

> Si mantuviste el torque de hoy en vez de la velocidad, te da unos 4 100 millones. También está bien.

**3. Reading 53, OpenStax 13.6.**
- It has about 3,100 words, more than the 3 pages stated.
- It tells the end of the problem: the Earth will finally keep one face to the Moon.
- It has a translation error: "mareas de primavera" for *spring tides*. Proposed text:

> Leé hasta «El efecto del Sol». El final cuenta parte del problema. Donde dice «mareas de primavera», son las mareas vivas.

**Held.** All the numbers: 2.1 ms per century; 3.26, 0.12 and 3.1 TW; 5.54×10⁸ and 1.46×10⁷ m; 5.41×10⁸ m with tilted axes. Dourmashkin 25.2 to 25.4 gives the reduced mass, L = μrv and the circular orbit. I would have needed hint 3 for the second root, and it is enough.

## Phase 9

**1. Reading 58 breaks at Tong 7.4.2.** It says "we can immediately import" results from the Lorentz group, 7.3.2, which the plan skips.
- It uses the matrix Λ, and U·U and P·P. The formula E² = p²c² + m²c⁴, and so the momentum of light, comes from P·P.
- S25 gives 7.4.3 and 7.4.4 as self-sufficient. Add to row 58:

> Antes de la 7.4.2 leé la primera página de la 7.3.2, sólo para saber qué es $X\cdot X$: el intervalo de siempre. Lo que lleva la matriz $\Lambda$ salteálo. De la 7.4.3 quedate con (7.25), (7.28) y (7.30).

**2. Reading 61 (7.4.6) is marked "No" for skipping.** Its first page multiplies by a matrix, three phases before matrices appear. Add:

> La primera página usa matrices. Podés empezar en «Suppose now that the particle undergoes constant acceleration»: la fórmula de arriba es la que sale de derivar $\gamma v=gt$.

**Held.** 6.00 and 3.58 years; 0.952c; 0.67 light years; 50 days; 1/40 and 1/1,600; news from year 1.63; limit 354 days. The 1 % can be taken against either formula, and both give 50 days. In point 4 (the engine) a student will probably need hint 3, which is enough.

## Phase 10

**1. The letters clash.** In Dourmashkin 23.5, γ is the *frequency* of the damped motion and α = b/2m is the damping. In Feynman 23, γ is the damping. MIT writes Γ. Add below the table:

> **Ojo con las letras.** En Dourmashkin 23.5, $\gamma$ es el ritmo con que oscila y $\alpha=b/2m$, lo que se apaga. En Feynman, $\gamma$ es $b/m$; en los exámenes del MIT, $\Gamma$.

**2. Notes only.** The row "Partir una flecha en dos" has a duplicated phrase: "Con Kleppner: Con complejos".

**Held.** 45 %, Q ≈ 2,040, 0.003 s, 8.2 s, 3.7 s, and the alternative 6.3 s. The drawing in the statement is enough for point 4 without complex numbers. Appendix 24A gives θ²/16 step by step.

## Phase 11

**1. Our second question is false as written.** It says that the body moves "justo lo mismo que el suelo". At √2 ω₀ only the *amplitude* is equal. The body lags by 164° for Γ = 0.1 ω₀ and by 39° for Γ = 2 ω₀. Whoever tries to prove x = s fails, and is right. Proposed text:

> Mostrá que hay un ritmo en que la carrocería se mueve **tanto** como el suelo, sea como sea el amortiguador. Tanto, no al mismo tiempo: ¿va atrasada?

**2. The warning on the solution misleads.**
- It says "mirá el gráfico de la propia solución". The lower graph is labelled A/(s₀ω₀²) and starts at 1, so it *confirms* the wrong limit.
- The upper label, A/(Γs₀), is wrong too.
- The error in (c) starts earlier, in equation (25).

> En el caso B falla el máximo, desde la ecuación (25), y el límite muy lento, en (d). Los gráficos tienen bien la forma, pero no los rótulos verticales: en los dos va $A/s_0$. Controlá con las unidades.

**3. A correct answer that would be marked wrong.** With Γ² ≥ 2ω₀², case B has no peak, and the solution does not say so. Add to «Qué va ahí»:

> Si $\Gamma^2\ge2\omega_0^2$ no hay pico: la amplitud es máxima muy lento.

**4. "Por qué el movimiento tarda en instalarse".** The main reading has only *índice* (King 3.5), and Dourmashkin 23.5 is there only "si te trabás". Add to row 70:

> Lo que queda del comienzo se apaga como en la lectura 67; cuando se fue, queda sólo el ritmo del empuje.

**Held.** Equations, amplitudes and limits; the addresses; pages 2 to 4. The statement is complete.

## Phase 12

**1. Reading 75 skips the method.** It asks for "3.1 y 3.3.1 a 3.3.3". The condition that gives the frequencies, (3.68) to (3.73), is in the 2½ pages of 3.3 *before* 3.3.1, and 3.3.3 begins from (3.73). The 13 pages already count them. Proposed text:

> **Georgi** 3.1 y 3.3, desde el comienzo hasta 3.3.3.

**2. Section 3.2 is not optional for this student.** The list of assumed mathematics has no matrices, and no earlier reading teaches them. Both 3.3 and 4.1 are written with them. The phase is then 72 pages, not 62, about 1½ hours more at the plan's own rate. Proposed text:

> La 3.2 enseña a multiplicar matrices y qué es un determinante, en 10 páginas. **Leela, salvo que ya lo sepas:** la 3.3 y la 4.1 están escritas así.

If it stays optional, give the other route in the plan:

> Con dos ecuaciones: poné $x_1=A\cos\omega t$ y $x_2=B\cos\omega t$, despejá $B/A$ de cada una e igualá.

**Held.** A: ω² = k/m with (1, 1), and 4k/m with (1, −2). B: T/2mL and 5T/2mL. √5 never returns. Both solutions are right, with one slip of label: in B, equation (11) is for m₂, not "m₁". Pages 4 to 6, and 2 and 3, are right.

## Phase 13

**1. B asks for a pulse, and the reading does waves.** Georgi 9.1.2 and 9.1.3 work only with $e^{ikx}$. The problem wants the form of the reflected pulse for any f₁. No opened text gives that step, and S25 does not list it. Add to "Lo que los enunciados no te dan":

> En B, la lectura da cuánto vuelve y cuánto pasa para ondas $e^{ikx}$. Esos dos números no dependen de $k$: valen para un pulso de cualquier forma. Lo que vuelve viaja al revés, así que su dibujo queda como en un espejo.

**2. Georgi 6.1 starts from chapter 5, which is optional.** Its first line uses (5.8), and 6.2.1 takes the modes from (5.33). S25 calls it self-sufficient. Add to row 82:

> La (6.1) es tu ecuación del problema 12 B, para una cuenta cualquiera de una fila separada por $a$. Los modos (5.33) son $\sin(n\pi x/\ell)$, los de King 6.1.

**3. The solution of B uses *t* for two things.** Add to the warning:

> En la de B, $t$ es el tiempo y también lo que pasa: en (45) a (47) es lo segundo.

**Held.** The warning on the height is right: summing the modes gives av₀/2v. Coefficients; 1/3 and 4/3; both drawings; pages 12 to 14 and 5 to 7. The formula given for the drawing of A is necessary and enough.

## Phase 14

**1. The rate of the beat is not taught where S25 says.** S25 cites Georgi 10.2.1, but beats are not mentioned there. It gives a product of cosines with *half* the difference. From that, and from 4.1.1, a careful student answers one beat every 6 seconds instead of 3. King 8.1 is only *índice*, and Feynman 48 is optional. Add to the data of the statement:

> Dos sonidos de frecuencias casi iguales, $f$ y $f'$, se oyen como uno solo que crece y baja $\lvert f-f'\rvert$ veces por segundo. Eso es un latido.

**2. "Decir qué velocidad usás para saber cuándo llega un golpe".** The only opened source is Georgi 10.2, offered "si te trabás". In row 86, write:

> Leé también **Georgi** 10.2, 4 páginas: es la cuenta del punto 4.

**Held.** 523.54 Hz; 0.34 and 0.8 beats per second; 523.93 Hz; a quarter of the length and 27 %; 325 and 402 m/s; mode 17; the whole table of energies. A student will need hints 1 and 2, and they are enough.

## Kleppner, phases 4 to 9, by its card

It reaches the same problems, but the plan lost the pages that support it. The notes say that some readings send the reader to Dourmashkin ("con el apoyo de D 14.6 que dice su lectura"). **No Kleppner row says so.** The opening table promises "unas pocas páginas de Dourmashkin" and never says which.

| Phase | Same? | Text to add in the Kleppner column |
|---|---|---|
| 4 | Yes | Nothing |
| 5 | With the page | Row 31: «Si el dibujo de la energía te queda corto: **Dourmashkin** 14.6, 7 páginas». Problem 5 B depends on it |
| 6 | Yes | Row 36: «Con números: **Dourmashkin** 11.4, 6 páginas» |
| 7 | With the page | Row 41: «Ejes paralelos, paso a paso: **Dourmashkin** 16A, 3 páginas». Row 43: «Potencia de un torque: **Dourmashkin** 17.5, 4 páginas» |
| 8 | Yes, better on tides | Nothing: the statement gives the power |
| 9 | With the pages | Row 58: «Para dibujar señales: **Tong** 7.1.2 y 7.2.2. Para el trabajo y la energía: **Tong** 7.4.5» |

Row 58 also asks for Kleppner 14.3 to 14.6 and skips 14.2, *Vector Transformations*, just before the four-vectors of 14.5. Only the index is known. Ask for 14.2 too.

## "Lo que tenés que saber"

Every point of phases 8 to 14 has a reading. The weak ones are:
- phase 11, third point;
- phase 14, second and third points;
- phase 8, third point ("de a poco"). S25 cites Dourmashkin example 25.4, which is a jump between two orbits. What teaches it is problem 5 A.

## Steps and time

| Phase | Pages, main | Steps, about | Plan, hours for the problem |
|---|---|---|---|
| 8 | 38 | 22 | 4 to 6 |
| 9 | 63 | 18 | 5 to 7 |
| 10 | 88 | 16 | 4 to 6 |
| 11 | 40 | 14 | 3 to 4 |
| 12 | 62, really 72 | 14 | 3 to 4 |
| 13 | 70 | 18 | 3 to 5 |
| 14 | 82 | 20 | 5 to 7 |

The hours are in proportion to the steps, and phase 13 is the tightest. I cannot say whether they are true for a person.

## Where I knew too much

- **Seen before solving:** the card of Georgi shows the coefficients 1/3 and 4/3 of problem 13 B and the two corrections of problem 11. My answers there are not independent.
- **Probably beyond a student without hints:** the balance of ship plus light (9.4), the second root (8.4), and trying the sine in the stiff string (14.1).
- My other answers were fixed in a file before I opened the solutions.

## What I could not check

- The inside of King 2 to 8, Simmons, Apostol, Feynman and Kleppner: only their cards, plus Kleppner's published list of examples.
- Caltech's site refused three pages (error 403). I did not look for another way.
- Dourmashkin: I opened 23.5, 24A, and chapter 25 up to the start of example 25.4. The wrong phase in 23.6.1 I took from the card.
- McDonald's PDF exists, but I did not read it.
