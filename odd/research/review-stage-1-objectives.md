# Review of what one must know on finishing stage 1

By an AI agent that wrote none of the points, 2026-12-24. It is not a review by a human expert.

Of 245 points, 212 are right as they stand: 166 of 191 in the readings and 46 of 54 in the phases. 33 need a change: nine are false or incomplete as written, two phase points give away an answer, and the rest are matters of precision or placement.

I had no book open. "Sure" and "fairly sure" below are how well I remember each chapter.

## To correct, in order of importance

File names are in `activities/`; phases are in `program.yaml`.

| # | Where, point | What is wrong | Replacement |
|---|---|---|---|
| 1 | `newtons-laws` 1 | False. The force *now* is not enough; you need the law that gives it at every later position. | Explicar por qué alcanza con saber la ley de la fuerza, y la posición y la velocidad de ahora, para calcular todo el movimiento que sigue. |
| 2 | `newtons-laws` 2 | Asks "por qué" of a law. Feynman 7 says nobody has found the reason for inertia (sure). | Decir por qué se frena algo que empujaste sobre una mesa, si seguir en movimiento no pide ninguna fuerza. |
| 3 | `damped-oscillator` 1 | "Volver sin pasarse" is false. With strong damping and enough initial speed it crosses once: $\ddot x+3\dot x+2x=0$, $x(0)=1$, $v(0)=-5$ gives $x(0{,}5)=-0{,}35$. The friction must also be proportional to velocity. | Decir si un sistema con rozamiento proporcional a la velocidad va a oscilar o no, y qué dos ritmos hay que comparar. |
| 4 | `general-solution-of-linear-equations` 2 | Missing condition. $x$ and $x^2$ solve $x^2y''-2xy'+2y=0$, and their wronskian $x^2$ vanishes only at 0. | Explicar por qué el wronskiano de dos soluciones de $y''+Py'+Qy=0$, con $P$ y $Q$ continuas, se anula en todos los puntos o en ninguno. |
| 5 | Same, 1 | Needs the same condition. | Explicar por qué dos soluciones independientes alcanzan para escribir todas las de $y''+Py'+Qy=0$, con $P$ y $Q$ continuas. |
| 6 | `travelling-waves` 3 | False: a shape moving at any other speed does not satisfy the equation. | Mostrar que cualquier forma que avanza sin deformarse cumple la ecuación si va a la velocidad justa, y decir qué fija esa velocidad en una cuerda. |
| 7 | `zeros-of-solutions` 2 | It can be decided only if one $q$ is larger throughout. | Si $q_1>q_2$ en todos lados, decir qué hay entre dos ceros seguidos de una solución de $u''+q_2u=0$, y por qué. |
| 8 | Same, 1 | The two solutions must be of the same equation. | Explicar por qué los ceros de dos soluciones independientes de una misma ecuación se alternan, sin resolverla. |
| 9 | `modes` 2 | Too absolute: in a square drum, mode (2,2) has exactly twice the lowest frequency. | Decir por qué los ritmos de un parche rectangular no son, en general, múltiplos del más grave. |
| 10 | `conics-and-planetary-motion` 2 | A focus and the eccentricity do not define a conic; the directrix is missing. | Definir las cónicas con un foco, una recta y la excentricidad, y decir cómo se sabe si una órbita se cierra o se escapa. |
| 11 | Phase 8, 5 | Gives away question 5 of the clock: constant errors do not matter, varying ones do. | Decidir, entre varios efectos que cambian la marcha de un reloj, cuál hay que cuidar más, y defenderlo. |
| 12 | Phase 9, 3 | Gives away the answer about the mechanic: it depends on speed, and on comfort or grip. | Decidir si conviene más o menos amortiguación, y defenderlo con números. |
| 13 | Phase 4, 1 | Promises too much. Conservation alone does not fix the end; the problem has to supply the turn of 90°. | Decir qué se sabe del final de un encuentro sin saber qué pasó en el medio, y qué dato falta para saberlo todo. |
| 14 | `partial-derivatives` 1 | Wrong place. Apostol 4.22 has no potentials (fairly sure); it is in Feynman 14, the next reading. | Decir, en el mapa de alturas de una montaña, qué pendiente mide cada derivada parcial, y por qué una puede subir y la otra bajar. |
| 15 | `probability` 3 | One cannot decide that something is "puro azar". The typical size of the deviation is also missing. | Estimar cuánto se aparta de la mitad, sólo por azar, la cantidad de caras en $N$ tiradas, y decidir si hay motivo para sospechar de la moneda. |
| 16 | `special-relativity` 3 | "Obligó" is too strong: Lorentz kept the ether by adding contraction. Contraction itself is not in the list, and the phase problem uses it. | Contar qué esperaba ver el experimento de Michelson y Morley, y cómo el acortamiento de lo que se mueve explica que no lo viera. |
| 17 | `transients` 3 | Misleading: nothing changes in the final motion. | Decir qué parte del movimiento depende de cómo empezó y qué parte no. |
| 18 | Phase 2, 2 | "Nunca" is false: that error can shrink by correcting it. | Separar, en una medición, el error que se achica al medir más del que sigue igual por más que midas. |
| 19 | `symmetry-in-physical-laws` 4 | The honest answer depends on antimatter. The chapter predates the discovery of CP violation (1964), so its ending is out of date. | Decir con qué experimento le explicarías a alguien muy lejano cuál es su mano derecha, y por qué importa si está hecho de la misma materia que vos. |
| 20 | `induction-and-sums` 3 | Cancelling terms are, I believe, in the exercises (I 4.7), which are not assigned (fairly sure). | Leer una sumatoria, correr su índice y pasarla a una suma con puntos suspensivos, y al revés. |
| 21 | `limits-and-continuity` 2 | Both limits must exist. | Demostrar que, si dos funciones tienen límite, el de la suma es la suma de los límites, repartiendo el margen entre las dos. |
| 22 | `fundamental-theorem-of-calculus` 1 | Needs continuity. | Explicar por qué, si la función es continua, hallar un área y hallar una pendiente se deshacen una a la otra, con un dibujo y con la demostración. |
| 23 | `planetary-orbits-from-the-oscillator` 2 | Only orbits that do not escape. | Explicar por qué, con una atracción como $1/r^2$, una órbita que no escapa se cierra, comparando el ritmo de acercarse y alejarse con el de girar. |
| 24 | `particular-solution-and-resonance` 1 | "Lineal" is missing. | Explicar por qué toda solución de una ecuación lineal es una particular más una de la ecuación sin empuje. |
| 25 | `systems-of-differential-equations` 1 | Constant coefficients are missing. | Explicar por qué, si los coeficientes son constantes, buscar soluciones de la forma $e^{mt}$ convierte el sistema en un problema de álgebra. |
| 26 | `work-and-potential-energy` 3 | The shell must be uniform. | Decir cuánto atrae una cáscara esférica pareja a algo que está afuera y a algo que está adentro, y dónde se usa que la fuerza va como $1/r^2$. |
| 27 | `first-order-equations` 3 | The sign differs between growth and decay. | Decir qué hay que suponer para que una población crezca con la ecuación del decaimiento radiactivo, cambiada de signo, y cuándo deja de valer. |
| 28 | `standing-waves` 2 | The two waves must be equal. | Mostrar que una onda estacionaria es la suma de dos ondas iguales que viajan en sentidos opuestos, y decir qué pasa en un nodo. |
| 29 | `springs-pendulums-and-circuits` 1 | The equilibrium must be stable. | Explicar por qué sistemas tan distintos oscilan igual cerca de un equilibrio estable, y cuándo dejan de hacerlo. |
| 30 | Phase 5, 4 | Tells that the air can be ignored. | Decidir con un número si una fuerza se puede ignorar. |
| 31 | Phase 5, 5 | Tells that the answer is a combination. | Encontrar de qué depende un resultado, y de qué no, antes de poner los números. |
| 32 | Phase 10, 4 | Vague without the problem in front. | Prever qué hace la suma de dos movimientos, si sabés cómo se mueve cada parte. |
| 33 | Phase 11, 3 | True, but no point covers question 4 (phase or group velocity). | Explicar un mismo efecto de una cuerda con modos y con ondas que viajan, y decir qué velocidad usás para saber cuándo llega un golpe. |

Two changes follow from these:
- **After 14:** `potential-energy-and-fields` 4 should become "Pasar de un potencial a la fuerza y volver, y explicar el signo menos y por qué el cero se puede elegir."
- **`springs-pendulums-and-circuits`:** points 1 and 2 are probably in King 1.2 and 1.3, which the file lets one skip (fairly sure). The skip note could say: "Si Feynman 21 te alcanzó y ya podés con los dos primeros puntos."

**Asks for a lot:** `conics-and-planetary-motion` 1, all three laws of Kepler with the book closed. It is true and it is the heart of the reading. A lighter option is "Contar los pasos que llevan de…".

## Readings that miss their main idea

- **`transients`** (Feynman 24, fairly sure): the chapter is about an oscillator that nobody pushes. The present points come more from Simmons 18 and King 3. Add: "Deducir con exponenciales complejas cómo se apaga un oscilador que nadie empuja, y de dónde salen los dos casos, con vaivén y sin él."
- **`standing-waves`** (King 6, fairly sure): the initial shape split into modes is missing, and the phase 11 problem uses it. Add: "Decir cómo se averigua, a partir de la forma inicial de la cuerda, cuánto hay de cada modo."
- **`probability`, `partial-derivatives` and `special-relativity`:** rows 14 to 16 fix them.

The other 53 have it.

## Phases

All eleven join their readings and mostly cover their problem. Clear giveaways are in phases 8 and 9, mild ones in phase 5. No phase 3 point covers the shortcut with Kepler (question 5 of the Moon). If you want it, change point 5 to "Decir en qué parte de una cuenta por pasos confiás, y comprobar el resultado por otro camino."

## What I could not check

- **Placement in the books:** all of it is from memory. I am sure of most of Feynman. I am less sure of the inside of King, Apostol I 4.6, whether Apostol 1.16–1.17 shows a function that is not integrable, and whether Apostol 9 discusses order.
- **Not run:** `check:content`, because no suites were allowed. The longer lines may need a look at the format.

## Verdict for S24

**Not met yet in the content of stage 1.** Every reading and phase has its list, of the right length and kind, with no percentages or locks. But rows 1 to 10 would teach something false or incomplete to a person who judges themselves by them, and rows 11 and 12 spoil two problems. With rows 1 to 20 and the two added lines I would call it met; rows 21 to 33 are improvements. Showing the points before and after reading, and their use by the tutor and the evaluation, belong to T15 and later, so I did not assess them.

I changed nothing in the repository and created no scratch directories.
