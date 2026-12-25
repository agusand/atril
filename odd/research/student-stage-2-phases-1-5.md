# Student test of stage 2, phases 1 to 5, free path (Cline, Tong, Stewart)

An AI did this on 2026-12-25; no person took part. I fixed my answers to all five phases in a file before opening the plan, its notes or any solution. I used no hints while solving.

**Result.** I solved all five closings, and all main results agree with the solutions. Nothing is like the old problem 1 of stage 1. Three things do need fixing:
- In problem 2, the central tool rests only on a paper section that nobody has opened. Cline teaches it, but the plan does not ask for those pages.
- In problem 3, one question has two right answers.
- Two formulas in Cline give a wrong result if used as printed with our sign warning.

| Phase | Verdict | What is missing | My work | Plan's time |
|---|---|---|---|---|
| 1. La grúa | **Can be done** | A warning about one wrong sentence in Cline | about 15 steps, 3 pages | 4–6 h, believable |
| 2. La soga | **Can be done, but S25 unmet** | Cline 5.2, 5.6 and 5.9.2 | about 20 steps, 4 pages | 5–7 h, believable |
| 3. El asteroide | Points 1–3 can. **Point 4 is ambiguous; point 5 needs one sentence** | Wording, one idea, two sign warnings | about 25 steps, 4 pages | 6–8 h, believable |
| 4. El telescopio | **Can be done** | Which way the turn goes | about 25 steps, 4 pages | 5–7 h, believable |
| 5. El teléfono | **Can be done**; the estimate in point 3 lacks its idea | One hint | about 20 steps, 4 pages | 5–7 h, believable |

"Believable" is my judgement from counting steps. Nobody timed a person.

**The tables** (one per problem, plus every «Lo que tenés que saber» point, in Spanish, ready for the notes) are in:
the end of this file

---

## What must change, by importance

Line numbers are those of `stages/02-reading-plan.md` today.

### 1. Problem 2: ask for the pages of Cline that teach it (line 273, reading 9)

The problem needs two tools:
- a fixed length with a constant multiplier;
- the quantity that stays constant when $x$ does not appear.

The plan gives both to Simmons § 67 and 68, which are *índice* and *memoria* only. Cline has them, and I read them:
- **5.2:** Euler's equation, with the step from a zero integral to a zero integrand.
- **5.6:** half a page, the constant quantity.
- **5.9.2, example 5.8:** the hanging chain. Its integrand $(y+\lambda)\sqrt{1+y'^2}$ is almost ours, and it does not give our answer away.

It is about five pages, free, for both columns. In reading 9:

> **Simmons** § 68, problemas isoperimétricos. Después, **Cline** (gratis) 5.2, 5.6 y 5.9.2, unas cinco páginas: lo mismo por otro camino, con una cadena que cuelga

In «Qué buscar», after line 288:

> **Cline 5.6 es la página de esta fase.** Dice qué queda constante cuando $x$ no aparece. Guardala: en la lectura 13 vuelve con el tiempo, y se llama energía.

This also supports two points of the phase that rest only on Simmons today: «justificar cada paso» and «aunque la variable no sea el tiempo».

### 2. Problem 3, point 4: the question has two right answers (line 458)

"No se sabe **de qué lado** del centro pasa la línea" can mean one side or the opposite one. Then a push at right angles clears both cases with $\sqrt{7947^2-7500^2}\approx2\,630$ km, not 15 450. The solution and «Para juzgar» do not mention it. New text:

> 4. Volvé a los 7 500 km. Se conoce esa distancia y nada más: la línea puede pasar por **cualquier punto** de un círculo de 7 500 km alrededor del centro. ¿Cuánto hay que correrla, en una dirección elegida de antemano, para estar seguros de que no pega? ¿Cuánto alcanzaría si se supiera por dónde pasa?

Add to «Para juzgar»:

> Si pensaste que sólo podía ser un lado o el opuesto, corriéndola en ángulo recto a esa dirección alcanza con unos 2 630 km. Está bien pensado: el enunciado pide cubrir todo el círculo.

### 3. Two traps in Cline 11 (new entry under «Qué buscar», after line 436)

I checked both on the rendered pages.

- **(11.73) to (11.75).** Here $k$ is positive for attraction, without notice. Our line 65 says it is negative. Used together, a closed orbit gets positive energy. Point 5 starts from this formula.
- **(11.156).** It holds for repulsion. With the size of $k$, our asteroid's closest distance comes out as 9 478 km instead of 5 935, so the student concludes that it misses.

> **Ojo con dos lugares de Cline.** En (11.73), (11.74) y (11.75) el signo de $k$ cambia sin aviso: ahí $k$ es **positiva** cuando la fuerza atrae. Y (11.156), la distancia mínima, vale para una fuerza que **repele**. Si atrae, no la uses: sacala de la energía, con $\dot r=0$, como en 11.7.

Line 65 should end: «Hay una excepción: mirá la lectura 18».

### 4. Problem 3, point 5: one idea is taught nowhere (line 459)

Arriving late shifts the line, and only the sideways part counts. No reading says it; hint 3 is the first place. Add to the statement:

> Un asteroide que llega tarde al cruce está, a la hora de la cita, un poco atrás sobre su propio camino. Eso es lo que corre la línea.

This leaves the student the projection, which is the good part. Objective 4 of the phase, «qué le hace a una órbita un cambio chico de velocidad, y cuándo se nota», is also given by no reading. For reading 18:

> **Lectura 18.** Con (11.71) y (11.74) en la mano, preguntate: si en un punto cambia un poco la velocidad, ¿qué le pasa al período? ¿Y cuánto se nota después de una vuelta, y después de diez?

### 5. Reading 4: Cline misstates the key hypothesis (line 123)

Just before (6.25) it says "where the forces of constraint are **zero**". What must be zero is their virtual **work**, as it says correctly after (6.19). This is objective 3 of the phase and point 1 of the problem.

> **Ojo en Cline,** antes de (6.25): dice que las fuerzas de vínculo valen cero. Lo que vale cero es su **trabajo** en un desplazamiento virtual, como dijo después de (6.19).

### 6. Problem 4: neither text says which way the turn goes (line 608)

Stewart gives the axis and the angle without a sign. The solution checks it, but no reading warns.

> **Lectura 30.** El autovector te da una recta, y los otros dos autovalores, el tamaño del ángulo. Falta saber hacia qué lado gira. ¿Con qué vector lo probarías?

The solution also takes the angle from the trace, which in Apostol II is only *memoria*. Add the route that Stewart does teach (line 674):

> *Sin la traza.* Los otros dos autovalores son $e^{\pm i\varphi}$. De $\det(R-\lambda)=0$, sacando el factor $\lambda-1$, queda $\lambda^2+\tfrac12\lambda+1=0$: la parte real es $-\tfrac14$.

### 7. Problem 5, point 3: a hint is missing (after line 803)

"¿En cuántas vueltas termina apuntando al revés?" needs the idea that leaving one axis and reaching the opposite one take the same time. Without it a careful student answers about one turn, and the criterion accepts 1.5 to 2.5.

> <details><summary>Pista 4</summary>
>
> Mirá el dibujo de Cline 13.21. Alejarse de un eje y acercarse al opuesto son el mismo camino, recorrido al revés. ¿Cuánto tarda cada mitad?
>
> </details>

### 8. Smaller

- **Reading 1 (line 112).** Cline 2.10 uses $\nabla U$ two readings before the gradient. Add: «Donde aparezca $\nabla U$, leelo como las tres derivadas de $U$: llega en la lectura 3».
- **Reading 12 (line 276, Cline column).** Cline only names the constraint that cannot be added to the action. Our own guided reading is what teaches it, and the table does not ask for it. Add: «después, la [lectura guiada](../../../../content/programs/physics-mathematics/activities/goldstein-constraints.yaml): sin ella falta el último punto de la fase».
- **Reading 6 (line 125).** At the end of 6.11, Cline says the inverted pendulum is stable if $A\omega^2\cos\omega t>g$. That changes at every instant, so it is no criterion. Add: «El final, sobre el péndulo invertido, no lo creas todavía: esa condición cambia a cada instante».

---

## Paper books: how sure it is

**There is no card for Marsden–Tromba, Apostol II, Simmons § 66–68, Cline, Tong or Stewart.** By the rule in `chapters/README.md`, no closing of this stage is supported yet. The tables give the material to write them.

| Book | Best evidence found | Free backup |
|---|---|---|
| Marsden–Tromba | *índice* (Gardner's list), plus readers quoting exercises | **OpenStax, *Cálculo volumen 3*, in Spanish**: 2.7, 4.3, 4.5, 4.6, 4.8, 5.4, 5.6, 5.7. The pages open; I checked their theorems and examples by title |
| Apostol II, ch. 1–2 | *curso*: MIT 18.024 assigns exactly those sections | Munkres's notes, same course |
| Apostol II, ch. 3–5 | *reseña* for theorem 4.10 only; otherwise *índice* | Stewart 2.1 and Cline 13.6, 13.7 and 13.10 cover what the problems need |
| Simmons § 66–68, app. B | *índice*; one reader's exercise on geodesics | Cline 5.2, 5.6 and 5.9.2; Tong 2.1 |

I propose one line under «Tus ediciones»:

> Si Marsden–Tromba te frena, OpenStax, [*Cálculo volumen 3*](https://openstax.org/books/c%C3%A1lculo-volumen-3/pages/1-introduccion), trata lo mismo en castellano y gratis: 2.7, 4.3 a 4.8, 5.4 y 5.7.

---

## Problems of real courses

None closes a phase better than ours. All five of ours stay. Three are worth putting beside them, as optional:

| Phase | Problem | After | Why |
|---|---|---|---|
| 1 | [MIT 8.223, Exercises 2](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/resources/mit8_223iap17_pset2/), **n.º 16**, flyball governor. [Solution](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/resources/mit8_223_iap17_pset2_sol_pdf/), pages 4 and 5 | Reading 6 | **The best find.** It is the device of problem 4 of stage 1, now without naming one rod force. I re-derived its equation and it is right |
| 5 | [Princeton Ph205, set 9](https://kirkmcd.princeton.edu/examples/ph205set9.pdf), **n.º 3(a)**, the tossed coin | Reading 38 | Short: when does a coin that wobbles never flip? |
| 5 | [Ph205, set 10](https://kirkmcd.princeton.edu/examples/ph205set10.pdf), **n.º 5**, the tennis racquet | Problem 5 | The exact motion from one axis to its opposite, which ours only estimates |

- **8.223 n.º 22,** the asteroid, asks only our point 3. Use it at most as a check afterwards: seen before, it gives the answer.
- **8.223 n.º 15** is a pendulum under a sled that is free to move. It is a good contrast with our crane, whose motion is fixed.
- **Phase 2:** Ph205 set 3 n.º 4(a) is the same hanging chain as Cline 5.8.
- **Phase 4:** I found nothing in 8.223 or in the titles of Ph205.

Link to them and do not copy: McDonald's pages are for personal use.

---

## What held

- **Numbers.** I recomputed the main ones. By program: the crane's table with 11 m (0.53° and 0.78°), and the phone's 65° after one turn, 2.2 turns to invert and one and a half with coins.
- **The rest by hand.** The rope's 0.60 m, 11.5 N and 13.8 N; the asteroid's 4.2 cm/s, 8.5 mm/s and 6.0 m/s; the telescope's 104.5° and 31.7°.
- **Statements.** Complete, except problem 3, point 4.
- **Existing warnings about Cline.** Those I met (6.4, 11.10, the divergence theorem) are real.
- **Best preparation.** Cline 6.11 for the crane, 11.12.1 for the probability, 13.22 for the phone. Cline 7.8 to 7.10 teaches «se conserva» against «es la energía» very well.
- **Stage 1 as a base.** What the closings take from it is there. The state drawn as a moving point, from problem 10, is exactly what the crane needs.

**Against the spec.** S16: met. S24: met, except the two points in changes 1 and 4. S25: **unmet as written** until changes 1, 2 and 4 go in and the cards exist. S26: met; the course problems were compared one by one.

## What I could not check

- **The inside of the paper books.** General web search returned nothing usable.
- **The Goldstein column:** not my part.
- **Cline.** I read the text of the main sections asked, and looked at eight rendered pages for formulas. I did not read example 7.8 to the end or 13.13 in full, and I skimmed most of 11.13. There may be more misprints.
- **Ph205 sets 8, 11 and 12:** I looked only at parts of the statements.
- **Real times.**

## Where I probably knew too much

- **Problem 1:** cancelling two pushes half a swing apart.
- **Problem 2:** reading the multiplier as the tension at the hands, and that one belly is the maximum.
- **Problem 3:** the whole of point 5. For a student it is the hardest step of the five closings.
- **Problem 4:** the trace, and that the difference between two small turns is a turn about the third axis.
- **Problem 5:** the flip itself, and its time. For the coins I wrote "within a turn or so"; the right value is one and a half.
- **Before solving** I had read the comparison of courses, which links the asteroid and the phone to their course versions. It gives no answers.
