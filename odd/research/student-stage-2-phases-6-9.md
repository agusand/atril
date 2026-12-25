# Stage 2 tried by a reader: phases 6 to 9 (free way)

**All four closings can be done. Phases 6, 8 and 9 need a change first; phase 7 needs only small ones.** I fixed my answers before opening the solutions, and the main results agree in all four.

| Phase | Verdict | Main change |
|---|---|---|
| 6 The skyscraper | Can be done with this change | No reading writes the answer of two driven, damped masses. Georgi 3.5 does |
| 7 The mirage | Can be done | Simmons § 6 must not be skipped. One line in point 3 |
| 8 The beam | Can be done with this change | Nothing teaches what repeating a matrix does, and «Lo que tenés que saber» promises it |
| 9 The ice cube | Can be done with this change | Our 2π warning is wrong for half of reading 64. Stewart 4.6, which was removed, has it right |

## What must change, by importance

### 1. Phase 9: the 2π warning
The plan says "Cline y Tong dividen el área por 2π". Cline does so only up to the end of the oscillator (15.117). The rest of 15.5.1, which is reading 64, uses the undivided J.
- Cline then writes ∂H/∂J = 2πω (15.141). The correct value is ω/2π. Whoever trusts our warning is wrong by 2π; whoever trusts Cline's formula, by (2π)².
- "Stewart, encima, la llama ω" is false. In Stewart 4.6, ω is the *angle* and the frequency is ν (4.174 to 4.179).

> **Ojo con un $2\pi$.** Con el área dividida por $2\pi$, la derivada da $\omega$. Sin dividir, da las vueltas por segundo, $\nu$. Tong divide. Stewart no, y llama $\omega$ al ángulo, no a la frecuencia. Cline divide en el oscilador y después deja de hacerlo: donde escribe $\partial H/\partial J=2\pi\omega$, va $\omega/2\pi$.

The same sentence is in `content/programs/physics-mathematics/activities/action-angle-with-one-frequency.yaml:21`. The notes of stage 2 give it as "Confirmado" (row «8, el 2π»), as the reason for removing Stewart 4.6.

### 2. Phase 9: bring back Stewart 4.6
It finds the frequency from graphs of J against E, which is point 3. It also says that the motion repeats only if ν₁/ν₂ is rational, which is point 4. Column «Sin Goldstein»:

> **63.** Cline 15.5.1, hasta el final del oscilador; **Tong** 4.5.3; después, **Stewart** 4.6, hasta el péndulo, págs. 83 a 86.
>
> **64.** **Stewart** 4.6, de «Multiple Variables» a «Kepler Problem Example», págs. 87 y 88; después, **Tong** 4.5.2.

Cline's «el resto» goes out. In «Qué buscar», lectura 64, replace "Ni Cline ni Tong lo dicen ahí" with:

> Stewart lo dice en una línea, con dos resortes.

### 3. Phase 8: repeating a step
"Decidir si repetir muchas veces un mismo paso lineal mantiene todo acotado" has no reading. Apostol 4 gives eigenvalues, but nothing says what they do to Mⁿ, nor what the complex ones mean. Only hint 3 and the solution do. Add to «Qué buscar», after lectura 55:

> **Repetir un paso.** Si aplicás $n$ veces una matriz de dos por dos, cada autovector queda multiplicado por $\lambda^n$. El producto de los dos autovalores es el determinante. Cuando vale 1 hay dos casos. Si son $e^{\pm i\phi}$, la matriz es un giro visto en otros ejes, y nada crece. Si son reales y distintos, uno pasa de 1 en tamaño y casi todo crece. Un resorte mirado cada medio segundo es del primer caso; un péndulo parado de cabeza, del segundo.

This leaves the student the trace, the limit d = 2f and the two directions.

### 4. Phase 6: two driven, damped masses
- Cline 10.1 separates the modes and stops without writing the amplitudes. Cline 14.11 has our equations, but says that in general "the solutions must be obtained numerically".
- Stage 1 did one driven oscillator, and two that were not driven.
- **Georgi 3.5** (free, pages 82 to 86) puts a vector of complex amplitudes in the matrix equation, for any linear damping (3.131 to 3.133). It works out an example with equal damping and follows the power.

Add to row 46, «Sin Goldstein»:

> Después, **Georgi** 3.5, 5 páginas: dos osciladores con rozamiento y una fuerza que se repite. Salteá de la (3.135) a la (3.139). Usa $e^{-i\omega t}$; con el otro signo da lo mismo.

The notes avoided naming complex amplitudes because that is hint 2. S25 weighs more: a need has to be taught.

### 5. Phase 7: do not skip Simmons § 6
Row 53 lets the student skip both readings if they can derive refraction. Points 2 and 3 need the *many layers*, and § 6 deduces them: sin α / v stays constant through all of them.

> Feynman, sí, si podés deducir la ley de la refracción buscando el camino más rápido. El § 6, no: las capas de aire son las del problema.

- **Point 3.** No opened reading says that light which cannot go on comes back. Add at the end of the point:

> Donde la luz no puede seguir, vuelve como en un espejo.

- **Notes.** They say that the publisher's preview of Simmons does not reach § 6. It does, and I read the pages on refraction. So the problem does not depend on Feynman 26.

### 6. Misprints in Cline that a student will meet

> **Lectura 46.** En el ejemplo 14.11, la función de disipación lleva $(\dot q_2-\dot q_1)^2$, no $\dot q_2^2-\dot q_1^2$. Las dos ecuaciones de abajo están bien.
>
> **Lectura 61.** En el ejemplo 15.12 va $(\nabla S)^2$, el cuadrado de una derivada primera, y no $\nabla^2S$.
>
> **Lectura 62.** En el 15.15, en el paso intermedio, va $U(r)-E$ y no $U(r)+E$.

The second matters most: it turns the Hamilton–Jacobi equation into another equation.

### 7. Reading 48
Both its examples have H = T + U, but problem 7 needs the Legendre transformation of a square root. The six steps in order open section 8.5, which the row does not ask for. Two coordinates are in 8.4.1.

> **Cline** 8.2 y 8.3; 8.4.1; de 8.5, los seis pasos del comienzo y los ejemplos 8.2 y 8.3.

## Problems of real courses

I opened these statements and solutions. **None closes a phase better than ours**, so ours stay. Three go well beside them.

| Problem | After | What it gives | Errors in its solution |
|---|---|---|---|
| MIT 8.223 n.º 39, a string winding on a spool | (a) and (b), reading 48; (c), reading 55 | An H that is not the usual one, and the constant that makes a change canonical | None found |
| MIT 8.223 n.º 38 (b) and (c) | Reading 55 | An example of "decidir si un cambio es canónico"; Stewart 4.2 has none | None found |
| Ph205 set 5 n.º 3, a particle in a cone | Reading 43 | Practice for point 5 of problem 9, with a constant mass | None found |

Below the table of phase 8:

> **Para practicar, con solución publicada:** [MIT 8.223](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/download/), hoja 4, n.º 38 (b) y (c), y n.º 39. El corchete está escrito con el signo contrario al de Stewart.

**Left out:**
- **Ph205 set 8 n.º 1** is Cline's example 10.1 carried to the end. Georgi 3.5 teaches more. Its equation (30) has a slip in x₂,₀.
- **8.223 n.º 30 and 31** are the matrix of an oscillator, the subject of change 3. The solution gives eigenvalues only when they are real. Do not use it.
- **8.223 n.º 35 and 36** are Kepler in phase space, with a good drawing. In n.º 35, φ̇ needs sin² θ and has sin θ.

I found nothing on beams or action variables, nor on light that bends gradually. I read all the statements of 8.223 from n.º 11 on. Of Ph205 I saw only part of the statements of sets 5 to 12.

## "Lo que tenés que saber"

Of the 16 points, 13 have a reading that is enough. The others:
- **8.4, repeating a step:** none (change 3).
- **6.4, two masses with friction:** half (change 4).
- **8.1, is the change canonical:** the criterion, but no example (8.223 n.º 38).

Point 6.3, the mode of zero frequency, is taught in Cline 14.9, but the closing problem does not ask for it.

## What held

- **6:** 0.5 cm and ×50; 6.5 and 7.5 s; 7.14 s and 12.7 m; 5.0 cm; 13.3 and 15.4 cm. The wind gives exactly the power that the damper takes.
- **7:** 0.39°, 219 m, 45 °C, 0.36°, 8.43 mm, 28 ps. Raising the arc 2 cm saves 0.014 mm, as the solution says.
- **8:** d < 2 m; 4.27 and 4.03 mm; 4.4 and 1.4 m. The second device keeps the volume and still cannot exist.
- **9:** 0.570 s, 219.7°, 1.638, 17.6 cm. Energies 10 % above and below still give 0.570 s, so the graphs do not need fine differences.
- **Order and warnings:** Tong 4.1.5 before Cline 9.2; stop before Tong 4.2.2; the W of Tong. All correct.

## Where I probably used what a student would not have

- **6, point 3:** when a quotient does not depend on c, and that the worst of two cases is least when they are equal. Hint 3 covers the first; the second is only in the solution.
- **7, point 5:** comparing with a neighbouring path. Hint 3 is enough.
- **8, point 1:** that x′ is a momentum divided by something fixed. Hint 1 gives it, and point 5 suggests it.
- **9, point 3:** the turn as minus the derivative of the area. It follows from Stewart (4.162), but it takes a good eye.
- **9, point 3:** Tong's proof uses p = mq̇, and here the mass changes with r. The solution covers it.
- I used a program for the peaks of problem 6 and the areas of problem 9. By hand, point 4 of problem 6 is, I estimate, some twenty evaluations of a long formula. I cannot say whether 7 to 10 hours is true for a person.

## What I could not check

- **Feynman I, 26:** the site refused me (403). Two questions on Physics Stack Exchange quote it, on neighbouring paths and photons, but not on the mirage.
- **Apostol II 3 to 5 and Marsden–Tromba 3.1 to 3.3:** I found only section titles for Marsden–Tromba, and nothing new for Apostol. Neither has a card. Phases 6 and 8 rest on them for quadratic forms and eigenvalues, so their depth is not proved.
- **Simmons § 66 and 67:** *índice*. The other agent has them.
- **Goldstein:** not opened. Changes 2 and 4 are only for the free way.
- **Cline 4.5** (optional), **11.7 and 11.10:** not read. For those I relied on the plan.
