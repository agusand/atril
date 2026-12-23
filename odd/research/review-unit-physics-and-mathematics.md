# Review of the model unit: physics and mathematics

## Verdict: sound after corrections

Theorem, proofs and final results hold. Two errors must be fixed before this unit is copied as a model: the rolling disc (H1) and why Noether's identity must hold off solutions (H2).

Paths are relative to `content/programs/physics-mathematics/`.

## High

**H1. The flagship non-holonomic example does not show what is claimed.** `evaluations/unit-oral.yaml`, `constraint-inside-the-action`: "la propuesta agrega un término que sólo se anula si el vínculo es integrable". `activities/goldstein-constraints.yaml`: "con los demás, no".

Take a vertical disc rolling freely on a horizontal plane:
- The constraints are ẋ = Rθ̇cosφ and ẏ = Rθ̇senφ.
- With μ = −m(ẋ, ẏ), the real motion satisfies **all** the variational equations, and the extra term vanishes although the constraints are not integrable.
- The variational problem still has other, spurious solutions, and its equations are different.

A good student could refute the examiner. Cronström and Raita, as described in the record, prove a difference "in general" for one constraint. That does not support the "sólo". On an inclined plane, a disc that rolls and turns does break the method: the φ equation needs (P + mg′t)senφ − Q cosφ = 0 for all t.

Oral, replace the clause:
> y dice que la propuesta agrega un término que en general no se puede absorber en el multiplicador si el vínculo no es integrable. Las ecuaciones son distintas aunque algún movimiento particular cumpla las dos: el disco vertical que rueda libre en un plano horizontal es uno de esos casos, y aun así el problema variacional admite además soluciones que no son movimientos. En un plano inclinado, el disco que rueda y gira ya no las cumple.

Oral prompt: replace "un disco que rueda sin deslizar en un plano" with
> un disco vertical que rueda sin deslizar en un plano inclinado y puede girar

Activity:
> **Con vínculos integrables los dos caminos dan los mismos movimientos; con los demás, en general no.** Puede haber coincidencias particulares.

**H2. Noether §1 gives the wrong reason for "para todos".** `activities/noether-theorem.yaml`: "Si (1) valiera sólo sobre las soluciones, no diría nada".

In (1), F_s depends only on (q, t), and no accelerations appear. If L is regular, a solution passes through every (q, q̇, t). So (1) on all solutions is equivalent to (1) everywhere. The arbitrary transformation gives d(p·ξ)/dt, and p·ξ depends on q̇, so it is not of form (1). The triviality needs **both** relaxations: on solutions, and with velocities in F.

> La frase «para todos» y la condición de que $F_s$ no dependa de $\dot q$ trabajan juntas. Si pidiéramos la igualdad sólo sobre las soluciones y además dejáramos que $F_s$ dependiera de $\dot q$, no diría nada: sobre las soluciones, una transformación cualquiera cambia $L$, a primer orden, en $\frac{d}{dt}(p\cdot\xi)$. Hacé esa cuenta; usa sólo la ecuación de Euler. La «cantidad conservada» sería $p\cdot\xi - p\cdot\xi = 0$.

The same error, mirrored, is in `exercises/symmetries-with-a-catch.yaml`: "Admitir una $G$ que depende de las velocidades. Así cualquier transformación pasaría la prueba". Off solutions, G(q, q̇, t) would produce a q̈ term that nothing cancels, so allowing it gains nothing.

> Admitir una $G$ que depende de las velocidades y comprobar la igualdad sólo sobre las soluciones. Así cualquier transformación pasaría la prueba.

Oral `noether-hypotheses`, frequent mistake:
> Comprobar la invariancia sólo sobre las soluciones, con una derivada total de una función que depende de $\dot q$.

## Medium

**M1. Wrong sign in a sentence about signs.** `goldstein-constraints.yaml`: "no el producto $-\lambda\,\partial f/\partial q_k$. … la fuerza sale con su signo".

From ∫(L + λf), Euler gives ṗ − L_q = **+**λ∂f/∂q. The hemisphere confirms it: with f = r − a and λ = Mg(3cosθ − 2), the outward normal is +λ. I had no copy of the book, so check the sign printed in (2.23). If it is a minus, that is another inconsistency to report.

> Cambiar ese signo cambia $\lambda$, pero no la fuerza. Si se parte de $\int (L + \lambda f)\,dt$, la fuerza es $+\lambda\,\partial f/\partial q_k$; con $L - \lambda f$ sería $-\lambda\,\partial f/\partial q_k$. En los dos casos sale con su sentido. Comprobalo en la semiesfera: $\lambda = Mg(3\cos\theta - 2)$ es positiva cuando la superficie empuja hacia afuera.

**M2. Integrating factor: the conclusion is right, the reason is missing.** Same file: "Si hace falta un factor integrante… la conclusión es la misma". The bracket does **not** vanish there. On the constraint its contraction with q̇ equals −(ġ/g)a_k.

> Si hace falta un factor integrante, $a_k = g\,\partial\Phi/\partial q_k$, el paréntesis no se anula, pero sobre el vínculo su suma con $\dot q_j$ vale $-(\dot g/g)\,a_k$. Es proporcional a $a_k$ y se absorbe en el multiplicador.

**M3. Skate, point 5 omits a datum that changes the answer.** `exercises/two-equations-for-a-skate.yaml`. The maximum descent is (g′/2ω₀²)(1 + |sen φ₀|)², up to four times the stated value.

> …y soltás el patín en el origen, sin velocidad, con el filo apuntando hacia abajo por la pendiente ($\varphi = 0$) y girando con $\omega_0$.

**M4. Skate, limiting case.** "En ese caso los dos métodos sí coinciden, con $\mu = 0$". With ω₀ = 0 the variational problem still has one solution per μ(0). With μ(0) = 3 the skate starts turning by itself.

> Si $\omega_0 = 0$, la recta cumple también las ecuaciones variacionales, con $\mu = 0$. Pero siguen existiendo las otras soluciones, con $\mu(0) \neq 0$, en las que el patín empieza a girar solo.

**M5. "El argumento se corta ahí" is too strong.** Noether §2, non-holonomic constraint. If ξ is an allowed displacement (a·ξ = 0), the force drops out and I is conserved. The skate does this with φ → φ + s.

> Si hay un vínculo no holónomo, del lado derecho aparece $\lambda\,a\cdot\xi$. La cantidad se conserva si $\xi$ es un desplazamiento permitido, $a\cdot\xi = 0$; si no, el argumento no alcanza.

**M6. Derivative constraints: a hypothesis is missing.** `activities/several-functions-and-constraints.yaml`: "Como teorema sobre extremos es correcto". `goldstein-constraints.yaml` repeats "es un teorema correcto". With velocity constraints there can be *abnormal* minimisers, which do not satisfy the equations of F + λg. This is from my own knowledge, not checked against a source here.

> Como enunciado sobre extremos es correcto si se excluyen ciertas curvas excepcionales, llamadas anormales; el libro lo enuncia sin demostrarlo y sin esa salvedad.

(Check that the book really has no such caveat.)

**M7. δS formula: times not specified.** Oral `why-fixed-ends`: "si se mueven también los extremos". If the times also move, −h δt appears.

> Sobre un movimiento real, si se mueven también las posiciones extremas pero no los tiempos, el cambio de la acción a primer orden es…

## Low

- **Noether §1**: "existe $F_s(q,t)$, de clase $C^2$". Joint regularity is needed to differentiate in s. → "de clase $C^2$ en $(s, q, t)$". Also "familia continua" → "familia diferenciable" (§2, oral, catalogue).
- **Noether §4**: "sale $h$". What comes out is −h. → "sale $-h$, y por lo tanto se conserva $h$". Add after (3): "para todos los $q$, $\dot q$, $t$".
- **Noether §5**, "Qué no cubre: el cambio de sistema inercial". True only for the usual form. By allowing y′, τ = −2x/ẋ² and ξ = t − 2x/ẋ (ẋ ≠ 0) make it strict and give the same constant. → "el cambio de sistema inercial en su forma habitual".
- **`symmetries-and-energy.yaml`**: "Vale incluso con fuerzas magnéticas". → "Lo que se conserva entonces es el momento conjugado, que incluye el término $qA$, y no la suma de los $m\mathbf v$."
- **Retention, `name-the-compared-paths`**: "*Oscilador:* movimientos con…" → "historias posibles con…". The compared paths are not motions.
- **Brachistochrone, point 5**: non-convexity in ψ alone proves nothing, because the first integrand is not convex in (y, y′) either. Add: "Que no sea convexa en esta variable no alcanza como prueba; la prueba es el punto 4: si lo fuera en alguna, el arco largo sería un mínimo."

## Certainty and records

- `goldstein-constraints.yaml`: one `verified` status covers items its own note lists as "Sin verificar" (Flannery, Lewis–Murray). Split them. The rule for non-linear constraints has no supporting source; the research marks it unverified.
- `noether-theorem.yaml` is `verified` and `solutions-verified` while its note says "Falta una revisión independiente". Update it after the corrections.
- **Judgement stated as fact:** "uno predice algo que ningún patín hace" (→ "algo muy distinto de lo que esperamos de un patín"), "El patín real recorre" (→ "El patín ideal recorre") and "una fuerza que ningún contacto produce" (→ "que un contacto ideal no produce").
- The hoop range "−7,1 a 13,1 J" and the skate's "1,27" give no initial data or variation, so they cannot be reproduced.

## Hints

The order works, with these exceptions:
- **Brachistochrone:** hint 1 gives the parametrisation together with the first integral; split it. Hint 2 mixes points 1 and 3; split it. Hint 4 is nearly the whole proof, acceptable only as the last hint for point 3.
- **Skate:** hint 5 gives away φ = ω₀t. Better: "¿La gravedad ejerce torque respecto de la vertical del patín?"
- **Hoop and symmetries:** fine.

## Used before taught

- The examiner is told the learner "conoce los ejemplos del oscilador y de la esfera". The sphere, and why the brachistochrone is a minimum, appear only in an **optional** exercise. → "conoce el ejemplo del oscilador; el de la esfera y el mínimo de la braquistócrona, sólo si hizo ese ejercicio".
- The brachistochrone uses Cauchy–Schwarz and convexity without declaring them. Add them as recommended prerequisites.
- The skate's a·rot a = −1 test is never taught, and the curl is formally E03. Mark it: "Si conocés el rotor y el criterio de Frobenius (es un adelanto)".
- Kepler's third law before Goldstein 3 is acceptable: it comes from E01 and is declared. I found no other order problem.

## Checks (own scripts, pure Python, both exit 0)

| Check | Output |
|---|---|
| (3) against d/dt(p·ξ − hτ), arbitrary L, ξ, τ, on solutions | max. difference 6e-9 |
| Boost made strict with velocities | 1e-11 |
| Euler equation of μf against text | 1e-12 |
| Integrating factor: bracket / a_k | −0.28940 for all three k (not 0) |
| Hemisphere: ṗ_r − L_r; +λf_r; −λf_r | 6.2009; 6.2009; −6.2009 |
| Free disc: residual of variational equations on real motion | 3e-12 |
| Skate against circle | 9e-13 |
| Variational skate, φ(2) for μ(0) = −3, 0, 3 | −1.40, 5.15, 1.63 (real: 2.6) |
| ω₀ = 0, μ(0) = 3: φ(1) | 0.845 |
| Incline, max. descent / (g′/2ω₀²), φ₀ = 0, π/6, ±π/2 | 1, 2.25, 4; cycloid error 5e-13 |
| Hoop: h drift; work − ΔE | 1.3e-13; 2.4e-13 |
| Hoop frequencies, measured / formula | 5.51108 / 5.51101; 3.24039 / 3.24037 |
| Free hoop: difference × I, I = 10, 100, 1000 | 2.63, 2.73, 2.74 (so O(1/I)) |
| Brachistochrone T for (1;1), (1;0.3), (4;1) | 0.58319, 0.59448, 1.21211; straight line (1;1) 0.63888 |
| 300 competitors per case, with kinks | none faster |
| Tangent inequality, 200,000 points | never violated |
| Hessian of original integrand, y′ = 1, 2 | +0.25, −0.05 (not convex) |
| Sphere ε = 0.1, ℓ = 4, k = 1, 2 | −0.003825, +0.014598 |
| Kepler: scaled orbit; action ratio; 2⟨T⟩+⟨V⟩ | 1e-12; 1.581139; −5e-15 |
| d/dt(p·r − 3ht/2) − L/2 | 7e-10 |
| Boost, 4 particles, finite s | 6e-14 |
| Lift: ḣ; mgu | 9.702; 9.702 |
| Oscillator, τ = 1.5π/ω, k = 1, 2, 3 | matches formula |

## Derived again and found right

- Noether (2), its proof, (3), the conserved quantity and all three examples.
- The missing term, the defect δf, and the constraint table (assuming regular constraints).
- The oscillator action and the cycloid expansion.
- **Minimality proof:** complete for its declared class. The vertical tangent at the origin is handled correctly with ε → 0. The class excludes vertical segments, backtracking and curves that touch y = 0 again, and the text claims no more.
- Uniqueness of the cycloid, the rejection of y = 2r, and all hoop results including Ω = Ω_c.
- Uniform gravity (by hand), the bead on the wire with its exceptional cases, and the remaining oral and delayed answers.

Many follow-ups have no written answer, so I could only check that they are well posed.

## Spec items (mathematics and physics only)

- **S1:** met.
- **S2:** unmet until H1–H2 and M1–M7 are corrected.
- **S3:** partly met; the status splits above are pending. Bibliographic accuracy was not checked.
- **S4:** Spanish text and location met. I did not run the content validator.
- **S5:** the developer's decision.

## Not checked

No network or books: quotations, page numbers, errata, printing differences, Carlen, Baez, Gray–Taylor, Lecture 3, Cronström–Raita, Flannery and Lewis–Murray.

I made no repository changes. A safety guard blocked deleting my scratch, so these remain to be removed: `a.py` and `b.py` in `C:\Users\amand\AppData\Local\Temp\gpAMu1Dk\gaZZwBzb\tmp.no3kNJCf6S`.
