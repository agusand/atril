# Stage 3 tried by a reader: phases 1 to 5 (free way)

An AI did this on 2026-12-25; no person took part. I wrote my answers to all five phases in a scratch file before opening the plan, its notes or the MIT solution. I used no hints.

**Result.** All five closings can be done, and all my main results agree with the solutions. Nothing is like the old problem 1 of stage 1. Four things need fixing:
- **Phase 5:** both physics texts state as general a rule that fails in the problem.
- **Phase 4:** the formula that points 4 and 5 need is printed only for the opposite case, and as if it always held.
- **Phase 3:** the step from the slope to the height of the fringe is given nowhere, not even in the hints.
- **Phase 1:** reading 1 asks for a section that leans on readings 2 and 4.

| Phase | Verdict | What is missing | My work | Plan's time |
|---|---|---|---|---|
| 1. El planímetro | **Can be done** | Order of OpenStax 6.5; one wrong sign where point 5 is taught | about 15 steps | 4–6 h, believable |
| 2. La nube | **Can be done** | A factor 2 in Tong 2.1.4; one integral is not shown | about 20 steps | 5–7 h, believable |
| 3. La foto | Can be done. **Point 3 lacks one step** | The step to the integral; "sin contar la constante" | about 25 steps | 5–7 h, believable |
| 4. El corazón | Points 1–3 can. **Points 4 and 5 rest only on hint 3** | The expansion for a source inside | about 25 steps | 6–8 h, believable; point 4 is the hardest of the five |
| 5. La esfera y la sal | **Can be done** | A warning about both texts; one careful answer is not foreseen | about 25 steps | 5–7 h, believable |

"Believable" is my judgement from counting steps. Nobody timed a person.

---

## What must change, by importance

Line numbers are those of `stages/03-reading-plan.md` today.

### 1. Phase 5: two sentences that problem A contradicts (after line 900)

- **Tong 7.1.2, page 177:** "all we have to do is replace ε₀ with ε everywhere". This is false when ε changes from place to place, which is the whole of problem A.
- **8.02, (5.5.7) to (5.5.12):** the field of the dipoles is −**P**/ε₀, the total is E₀/κₑ, and the effect is "always to decrease" the field. That holds for a flat slab. In A the field at the pole is 1.5 E₀, and κₑ is 1 there.

The phase promises «cuándo no alcanza con cambiar una constante», and the readings say the opposite. The notes admit that only the problem supports that point.

> **Ojo con dos frases.** Tong 7.1.2 dice que alcanza con cambiar $\varepsilon_0$ por $\varepsilon$ en todos lados: vale si la constante es la misma en todo el espacio donde hay campo. Y en 8.02, de (5.5.7) a (5.5.12), el campo dentro del aislante es $E_0/\kappa_e$: vale para una lámina plana que llena el condensador. En una esfera, no. Lo que vale siempre es $\nabla\cdot\mathbf D=\rho_{\text{libre}}$ y $\nabla\times\mathbf E=0$.

### 2. Phase 4: the source inside the sphere (after line 704)

Skinner 3.3.4 expands a source **outside** (r < 1), but says that (3.51) holds "at general locations r". For r > 1 the sum diverges. The heart is the other case. Only hint 3 says so, yet the notes mark this need as «trabajado».

> **Lectura 25, 3.3.4.** (3.51) dice que vale en cualquier lugar, y no: la suma sirve sólo para $r<1$, más cerca del centro que la carga. ¿Qué suma sirve del otro lado? Sacá $1/r$ de factor común y repetí la cuenta. En el problema, la fuente está adentro.

This leaves the student the derivative with respect to b and the repair at the skin.

### 3. Phase 3, point 3: from the slope to the height (hint 2, line 569)

Hint 2 finds where the fringe is. Nothing says how to reach the integral that the statement gives. The solution covers the step with an arrow (line 607), and the notes do not list it. Add to the hint:

> Para saber cuánto sube, integrá esa derivada desde el borde hasta la raya. Con $m$ muy grande la raya está pegada al borde, y ahí $\sin t\approx t$. Llamá $u=2mt$: aparece la integral del enunciado.

And in the solution, after the formula of line 607:

> El paso de la flecha: con $u=2mt$, el ángulo $t$ llega sólo hasta $\pi/2m$, y ahí $\sin t$ y $t$ casi no se distinguen.

### 4. Phase 1: OpenStax 6.5 is read too early (lines 141 and 154)

Section 6.5 says "Recordemos que la forma de flujo del teorema de Green…", and uses «simplemente conectado», «campo sin fuente» and «parciales cruzados». They come in 6.3 and 6.4, which are reading 4. Theorems 6.14, 6.15, 6.17 and 6.18 cannot be followed in reading 1. Keep the order and add:

> **Lectura 1, OpenStax 6.5.** Cita cosas que llegan en la lectura 4: el teorema de Green, «simplemente conectado», «sin fuente». Ahora quedate con las dos definiciones, los ejemplos y la ruedita. Al terminar la 4, volvé a los teoremas 6.14 a 6.18: son una página.

### 5. The two angles change names (line 113)

OpenStax 6.6 calls θ the turn around the axis and φ the angle from it. Skinner, Tong and problems 4 and 5 do the reverse. In Tong, φ is also the potential. In problem 4, σ is conductivity, not surface charge. Add to «Las mismas cosas, con otras letras»:

> En una esfera, OpenStax llama $\theta$ a la vuelta alrededor del eje y $\varphi$ al ángulo desde el eje. En Skinner, en Tong y en los problemas es al revés: $\theta$ se mide desde el eje. Y $\sigma$ es carga por metro cuadrado en la fase 2, y qué tan bien conduce algo en el problema 4.

### 6. Misprints that a student will meet

> **Ojo en OpenStax.** En el ejemplo 6.47, el círculo de adentro va en el sentido de las agujas: es $y=-a\,\mathrm{sen}\,t$, no $a\,\mathrm{sen}\,t$. El resultado, $-2\pi$, está bien. En el 6.48, la última componente es $-yz^2$. En la 6.7, donde dice que Stokes en el plano es «la forma de flujo» de Green, es la de **circulación**.

> **Ojo en Tong, 2.1.4.** La lámina de espesor $2d$ tiene $\sigma=2\rho d$, no $\rho d$. Con lo que dice, el salto del campo te da la mitad.

> **Ojo en Skinner.** En (1.17), el exponente es $ik\theta$, no $in\theta$. En la página 18, la energía de la cuerda lleva la masa por metro, no la tensión.

- Example 6.47 matters most: it is the model for point 5 of problem 1.
- The Tong slab is already in his card. The plan does not repeat it.

### 7. Careful answers that would be marked wrong

- **Problem 3, points 2 and 3.** "Cosenos distintos de cero" can include the constant. Then "12" becomes 13, and m = 4 puts the fringe at 1.33 mm instead of 1. In both points:

  > cosenos distintos de cero, **sin contar la constante**

- **Problem 5 B, point 1.** The table also gives the radii in the liquid. Using 0.168 + 0.194 = 0.362 nm there gives 1.9 kT in water and 51 kT in oil, not 2.5 and 65. Add to «Para juzgar»:

  > Si en el punto 1 usaste para los líquidos la suma de los dos radios efectivos, 0,362 nm, te dio unas 2 veces $k_BT$ en agua y unas 50 en aceite: también está bien, y la conclusión es la misma.

### 8. Smaller

- **Problem 2, solution, point 4 (line 445).** The largest term, ⅗kQ²/a, appears without its integral. No reading does it for a sphere charged through its volume. Add:

  > Afuera da $\tfrac12kQ^2/a$, como en la cáscara. Adentro el campo es $kQr/a^3$, y suma $\tfrac1{10}kQ^2/a$.

- **Problem 4, solution, point 5 (line 836).** Point 5 asks what the electrode measures, but the 1.9 is left without units. Add: «Con el momento del enunciado en cada dipolo, son **0,38 mV**».
- **Reading 28 (line 890).** Solved problems 5.10.2 and 5.10.3 use capacitors in parallel and in series, from 8.02 5.3, which is not asked. No closing needs 5.10.2. Ask only for 5.10.3, and add:

  > Son dos condensadores uno detrás del otro: la carga es la misma y los voltajes se suman.

- **Reading 16 (line 501).** Lebl 4.1.4 (Fredholm) and 4.1.5 serve nothing in the parts that the plan asks. Reading 24 already lets the student skip Fredholm. Add: «La 4.1.4 y la 4.1.5, sí».
- **Reading 12 (line 320).** The end of Tong 2.3.1 is about quantum theory. Add: «Pará en "A Quick Foray"».
- **Reading 26 (line 704).** The plan asks what changes when the origin moves, and nobody answers. Tong does not say. Add:

  > Si la carga total es cero, el dipolo no cambia. Si no, sí.

---

## «Lo que tenés que saber»

Of the 16 phase points, 13 have enough support in the readings. The others:

| Point | State |
|---|---|
| 2.3 and 4.4, what can be deduced from the border | Only the problem gives them, as the notes say. That is honest: they are the closing itself |
| 5.2, when changing a constant is not enough | The readings say the opposite (change 1) |

In reading 25, «desarrollar el potencial de una carga corrida del centro» is given only for the outside case (change 2).

**Does a reading tell an answer first?**
- **Phase 3.** Lebl 4.2.3 says that the overshoot stays and that "the region where the error is large does get smaller". That answers one phrase of point 3. The statement already admits the first half, and the work is still to be done.
- **OpenStax 6.4.** Its final project does tell points 2 and 3 of problem 1. The warning in the row is right and enough. No other section of chapter 6 names the planimeter.
- **Phases 2, 4 and 5.** I found none.

## Pages and hours

- **Pages.** Counts agree where I checked them in the PDFs: 8.02 for readings 7 to 10 and 28, Tong for 11 to 13 and 29, Lebl for 16 to 18.
- **Readings the closings do not use.** Readings 3 and 5 serve nothing in phase 1, and 22 and 24 nothing in problem 4. The plan says where 3 and 22 are used. Reading 5 is needed for Tong's proof, and reading 24 for Skinner. All stay.
- **Reading rhythm.** Four pages an hour in Tong and Skinner seems right to me. Skinner 3.3.1 may be slower.

---

## What held

- **Numbers, checked by program:**
  - **1:** I simulated the two arms with the pin inside another island. The fixed term is right to six figures.
  - **2:** 6 km and −25 C, 10 km and +30 C, from any pair of stations.
  - **3:** 213.8 and 213.4; 12 cosines; the errors 2.1, 48, 0.8 and 32; 194 with the soft cut.
  - **4:** 4.89, −2.08, 1.29 and 1.9.
- **By hand:** 183 and 2 110 ha; 1.9×10⁹ J; 57°; the whole of the sphere (its dipole is a quarter of the conductor's); 0.26, 2.8 and 2.1 eV.
- **The warnings I met are real:** Tong's 4πσ; Skinner (1.31), (1.35), page 38 and page 44; and the three about the MIT solution. The one about ℓ = 0 is needed: a student who keeps that term cannot get rid of it with the border alone.
- **The given data** (energy with the ground, ½**E·D**, the eight perpendicular vectors) are enough, and I used them as written.
- **Best preparation:** OpenStax example 6.47 for the hole, Tong 2.4.3 for the cloud, Tong 2.4.4 for the skin, 8.02 example 5.6 for the ion.

**Against the spec.** S16: met. S24: met, except point 5.2. S25: **unmet until changes 1 to 3 go in**; the rest of the notes' table held where I checked it. S26: I did not compare again with course problems.

## What I could not check

- **Rendered pages.** I had no tool to see them. I read extracted text, which loses some roots and signs, so I report only misprints that the text itself contradicts.
- **OpenStax examples.** I read 6.4 and 6.5 almost whole. Of 6.2, 6.3, 6.6, 6.7 and 6.8 I read mainly theorems and titles. I did not check the 135 pages.
- **Not read:** 8.02 chapter 2, and most of Lebl 4.7, 4.8 and 5.1.
- **Out of my part:** the optional problems, Feynman, and the paper books.
- **Real times.**

## Where I probably knew too much

- **1, point 4:** that the curl stays 1/ℓ. I used an identity that no reading gives. Hint 3 offers a fair way.
- **3, point 3:** the closed form of the sum, and that it becomes an integral.
- **4, points 4 and 5:** the expansion for an inside source, and the closed sums. For a student this is the hardest step of the five.
- **5 A:** I dropped the ℓ = 0 term at once, because I knew that it is a charge at the centre.
- **Before solving** I had read the cards of 8.02, OpenStax and Tong. They name what each closing lacks and give a few hints of method, but no numbers.
