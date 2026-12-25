# Review of stage 3, problems 1 to 9

By an AI agent that wrote none of them, 2026-12-25. It is not a review by a human expert.

I solved all nine from the statements alone and fixed my answers in a file before opening the plan. Your brief had already told me where the writer was unsure. I also saw one-line summaries of S16 and S24. I then checked the numbers with programs of my own, including both directions of the planimeter and the proton trajectories.

**No main result is wrong.** Two statements need correcting first. In 1, point 5 has two valid answers. In 7, the data contradict the real cable and an echo is missing.

| Problem | Verdict |
|---|---|
| 1 Planimeter | **Correct first** (point 5: direction) |
| 2 Cloud | Use it |
| 3 Photo | Use it; accept a second set of values in point 5 |
| 4 Heart | Fix the zero of potential (point 4) and "a mitad de camino" (point 5) |
| 5 Salt | Use it; two sentences are not true of the real thing |
| 6 Proton | Use it; the signs are right; point 3 omits half the prohibition |
| 7 Cable | **Correct first** (losses, third echo) |
| 8 Frog | Use it |
| 9 Telegram | Use it; "Para juzgar" is too strict in two places |

## What must change, in order of importance

**1. Problem 1, point 5: the direction is missing (line 121).** Only point 3 gives a direction.
- Anticlockwise gives 528 cm². Clockwise gives 1 558 + 1 030 = **2 589 cm²**, some 10 350 ha, which the arms can also reach. I simulated both, and the wheel reads −64.4 in each.
- "No entra" is also false for a roundish island of 528 cm². With the pin outside, a 26 cm disc centred 20 cm from it fits, and the formula works.
- **Statement:** «Otra isla, muy alargada, no entra con la chinche afuera. Clavás la chinche **adentro** y recorrés el borde, otra vez en sentido contrario al de las agujas; los dos brazos dan una vuelta entera.»
- **"Para juzgar" (line 205):** «Si la recorriste en el sentido de las agujas, te dio unos 2 590 cm²: la cuenta está bien, pero el enunciado pide el otro».

**2. Problem 7: "las pérdidas son chicas" is false for this cable (lines 1031, 1121, 1127).**
- From the statement's own diameters, current in the skin of the copper loses about 1.4 dB per 100 m at 10 MHz. A 10 ns pulse would come back from 184 m at about **45 %** before counting the leak, and about 40 % with it. It would also be stretched.
- Line 1121 says 4 % "puede ser lo que se pierde en 370 m de cobre". That is roughly the direct-current loss (2 %), and line 1092 has just said the current runs on the surface.
- **Statement:** «**Suponé** que las pérdidas son muy chicas».
- **"Los datos":** «En un cable real de estas medidas, un pulso tan corto volvería de la falla grande con menos de la mitad de su altura, y estirado».
- **Line 1121:** «La diferencia, un 4 %, cabe en las pérdidas chicas que supone el enunciado».

**3. Problem 7: a third echo is missing (line 1033).** The big echo bounces between the leak and the cut. It gives −0.94² × 0.06 ≈ **−5 % at 3.06 µs**, almost as large as the first echo. Someone careful will predict it and find it absent.
- **Statement:** «En la pantalla, que muestra los primeros 2,5 µs, aparecen dos ecos».

**4. Problem 4, point 4: "cuánto cambia" depends on a zero nobody fixed (lines 563, 576, 649).** With insulating skin, the potential has a free constant.
- The solution uses the average over the skin as zero and gets +63 % and −31 %. If zero is the skin halfway round, the results are **+82 % and −50 %**. Both are correct.
- **Statement, in the model:** «Contá el potencial desde su promedio sobre toda la piel: ése es el cero».

**5. Problem 9: a stronger battery (lines 1451, 1470).** The shape and the maximum do not change. But a receiver that reacts at a fixed current does react earlier. With ten times the voltage, it crosses the level of the old half-maximum at 0.35 s instead of 0.68 s. "Creer que con más voltaje llega antes" marks that reader wrong.
- **Line 1470:** «Creer que con más voltaje el máximo llega antes».
- **Add to "Para juzgar":** «Si dijiste que un aparato que reacciona a partir de cierta corriente se entera antes, es cierto. Pero la cola también crece, y los golpes se separan igual de mal».

**6. Problem 6, point 3: only one side of the inequality is used (line 942).** The −1 side also forbids. At the equator, for **every** h, there is a ball the proton never enters: x < (−h + √(h²+4))/2. So "siempre hay una zona prohibida" is a correct answer that the solution does not admit.
- **Add:** «El otro límite, $-1$, también prohíbe: para cualquier $h$ queda una bola a la que no se entra. Con $h=2$ llega hasta $x=\sqrt2-1$; apenas $h$ pasa de 2, el límite salta a $x=1$. Ese salto es la barrera».

This also prepares the √2−1 in point 5.

## Smaller corrections

- **Problem 5, line 728:** «un poco mayor» is false for sodium: from memory, about 0.10 nm in the crystal against 0.168. Say «es mayor que el que tiene en el cristal, sobre todo el del sodio».
- **Problem 5, line 814:** «En la práctica, ninguno» holds for the model, not for a membrane. Measured leakage, from memory, corresponds to 30–35 $k_BT$, not 77. Add: «Una membrana real deja pasar algo más, sobre todo por huecos con agua que se abren al azar».
- **Problem 4, line 577:** say «contra un punto **de la piel** a mitad de camino». The centre is also halfway, and the potential there is enormous.
- **Problem 4, line 678:** add the most likely mistake: «Multiplicar por 3 el potencial a 15 cm, que da 5,3: el 3 vale sólo con la fuente en el centro».
- **Problem 3, line 511:** someone who reuses the coefficients of point 2 gets 57.8, 39.4, 40.7, 88.7, 161.3, 209.3, 210.6 and 192.2. Add: «Si usaste los coeficientes del punto 2, te dio hasta 2 niveles distinto: está bien».
- **Problem 7, line 1142:** a change of cable type at 62 m, to about 42 Ω, gives **one** inverted echo, not two. It predicts nearly 100 % for the second, so the leak fits better. Accept it with that reason.
- **Problem 9, line 1468:** accept from **2 s**. The valley already shows there, at 92 %.
- **Problem 6, line 882:** at 1 GeV/$c$ the speed is 0.73 $c$. «Casi a la velocidad de la luz» is too strong; say «a velocidades cercanas a la de la luz».
- **Problem 4, line 686:** this need not stay open. By symmetry and Ampère, the field outside is zero.
- **Problem 2, line 339:** also accept "how the charge is spread inside each sphere".

## Your specific questions

- **4, points 4 and 5:** right. I get 4.889 and −2.080; 1.286 at the ends, −0.612 halfway, and a difference of 1.898. The invisible source is valid, and so is the shell of dipoles.
- **5, the model:** right. Net cost is 0.26 eV in water and 2.8 eV in oil, and 1.97 eV to enter the membrane. The 0.18 eV bound is sound. "No puede decir ni siquiera el signo" is the best sentence in the problem.
- **6, the signs in point 5:** right. Followed backwards, the west route opens between 10 and 10.3 GeV/$c$, the east between 57 and 59, and the vertical between 14.7 and 14.9.
- **2, the energy:** right: 3.375 − 0.234 − 1.266 = **1.87 GJ**. The ½ belongs in the ground term and not in the third one.

## Is it true of the real thing?

I looked these up on Wikipedia only:
- **Confirmed:** Clay's 1927 voyage from Java, the 98 words in 16 hours, the cable dead after three weeks, Berry and Geim 1997, water at −9.05×10⁻⁶, Martín García at 1.84 km², Jupiter at 4.17 G, and the 45 T magnet.
- **Lightning:** an average flash is given as 15 C and 1 GJ, so 25 C and 1.9 GJ are reasonable.
- **1858 cable:** Whitehouse's high voltage is true, but some argue the cable would have failed anyway. The text does not claim a cause, so leave it. Line 1439 rightly says diffusion explains about one hour, not sixteen.

## Hints, lists, times and safety

- **Hints:** none gives a result away. Hint 2 of problem 6 is the most generous.
- **"Lo que tenés que saber" and "Qué buscar":** no point gives an answer.
- **Feasibility:** I found no impossible question. The riskiest is 4, point 4, which needs $1/|\mathbf r-b\hat{\mathbf z}|$ expanded in $P_\ell$. If the readings do not give that expansion, write it in hint 3.
- **Times:** plausible. Problems 4 and 6 are the most likely to run over.
- **Safety:** nothing dangerous is invited; 2, 4, 7 and 8 carry the right warnings.

## Solved and found right

- **1:** 45.8 cm², 183 ha.
- **2:** −25 C at 6.0 km, +30 C at 10.0 km. Every pair of stations agrees within 0.3 %.
- **3:** 81 %, 12 cosines, 213.8 and 213.4, and the eight values. The 194 in "Para ir más lejos" is right too.
- **4:** 0.20 and 0.60 mV, 0.50 mV, 57°, 2.1×10⁻⁵ A·m.
- **6:** 14.8, 5.1 and 0.93 GeV/$c$; 48°; 0.954 $c$.
- **7:** 105 pF/m, 0.239 µH/m, 48 Ω, 184 and 62 m, 373 Ω, 5 m of pavement.
- **8:** 14.35 T at 3.8 cm; 2.1 and 5.9 cm; stable up to 16.6 T. The iron proof is complete.
- **9:** 9.3 s, 1.55 s, 0.68 to 4.62 s, the valley table, and the 16 % and 4 % of "Para ir más lejos".

## Could not check

- The books: I opened none, so what each reading really contains is unconfirmed.
- The heart's moment, the body's conductivity, the ion radii and the membrane leakage: I only have my memory. The values given look typical.
- Whether some planimeters were made of wood (line 111).
- The real times with a person.

## S16 and S24 on stage 3

- **S16: not met yet**, because of 1 and 7. With items 1 to 4 corrected, it is met as far as an AI review can say.
- **S24: met for what I was asked**: the lists are concrete and give nothing away. I did not test each reading's own list.

I changed nothing in the repository, and the plan did not change while I reviewed it. I worked on a copy of the uncommitted version. This is a text document, so there are no regression tests to hand over.
