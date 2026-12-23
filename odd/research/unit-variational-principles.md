> **Correction, 2026-12-23.** Finding 3 below is wrong. It checked arXiv:0810.3611, another paper by the same authors. The one the map cites, arXiv:0711.3997, does say on its first page that the use of the principle for non-holonomic systems "was later retracted", citing the errata site and Flannery. Checked by the writer of the unit and by the parent. The archived errata contain a correction and do not use that word.

## Report T1: unit E02, blocks 3–4

Tags: **[V]** verified in text I opened; **[I]** my inference or calculation; **[J]** judgement; **[U]** unverified.

**Caveat on sources:** the book text was read in unofficial scans hosted on university servers. Use them only to check facts, not as reading links for the learner.

- GP = https://www.math.toronto.edu/khesin/biblio/GoldsteinPooleSafkoClassicalMechanics.pdf
- GF = http://users.uoa.gr/~pjioannou/mech2/READING/Gelfand_Fomin_Calculus_of_Variations.pdf
- TOC = https://www.pearson.de/media/muster/toc/toc_9781292038933.pdf (official publisher)
- E6 = https://web.archive.org/web/2015/http://astro.physics.sc.edu/goldstein/6-on.html
- E1 = https://web.archive.org/web/2015/http://astro.physics.sc.edu/goldstein/1-2-3To6.html

### Three findings that change the plan
1. **§2.4 was rewritten between printings**, and the rewrite still has a flawed derivation (part 3). The archived errata text, listed as unread in `open-questions.md`, is now read.
2. **Noether's theorem is not in the unit's reading.** Goldstein ch. 2 points to §13.7, and Gelfand–Fomin treats it in §20 (ch. 4). [V] [J] The unit must supply it (part 7) or add GF §20 as optional. Chapter 3 is not needed.
3. I found no statement in Cronström–Raita that Goldstein's authors retracted (searched "retract": no match), although `01-05.md` attributes that to them. A retraction statement appears in a Physics StackExchange answer by Qmechanic (seen as a search snippet only; the page returns 403). [V]

### 1–2. Sections and coverage

**Goldstein, ch. 1, "Survey of the Elementary Principles"** (TOC, GP; start pages in the US pagination shown by GP) [V]

| § | Title | p. | Covers (from GP text or headings) |
|---|---|---|---|
|1.1|Mechanics of a Particle|1|Momentum, angular momentum, work, energy theorems|
|1.2|Mechanics of a System of Particles|5|The same theorems for systems|
|1.3|Constraints|12|Holonomic and nonholonomic; rolling disk as nonintegrable example|
|1.4|D'Alembert's Principle and Lagrange's Equations|16|Virtual displacements, virtual work, Lagrange's equations|
|1.5|Velocity-Dependent Potentials and the Dissipation Function|21|Generalized potential, Lorentz force, dissipation function|
|1.6|Simple Applications of the Lagrangian Formulation|24|Worked applications|

Derivations p. 29, Exercises p. 31.

**Ch. 2, "Variational Principles and Lagrange's Equations"** [V]

| § | Title | p. | Covers (GP text) |
|---|---|---|---|
|2.1|Hamilton's Principle|34|Monogenic systems; action has a **stationary** value, fixed t₁, t₂|
|2.2|Some Techniques of the Calculus of Variations|36|Euler–Lagrange; shortest path, minimum surface of revolution, brachistochrone|
|2.3|Derivation of Lagrange's Equations from Hamilton's Principle|44|Several variables; needs holonomic constraints|
|2.4|Extending Hamilton's Principle to Systems with Constraints|45|Multipliers; "semiholonomic"; hemisphere and hoop examples|
|2.5|Advantages of a Variational Principle Formulation|51|Coordinate invariance, non-mechanical systems (circuits), pointer to fields|
|2.6|Conservation Theorems and Symmetry Properties|55|Conjugate momentum, cyclic coordinates, linear and angular momentum|
|2.7|Energy Function and the Conservation of Energy|61|h, dh/dt = −∂L/∂t, when h = T+V, dissipation|

Derivations and Exercises p. 64; ch. 3 starts p. 70. The Pearson 2014 edition has different page numbers.

**Gelfand–Fomin, ch. 1, "Elements of the Theory"** (contents and text, GF) [V]

| § | Title | p. | Covers |
|---|---|---|---|
|1|Functionals. Some Simple Variational Problems|1|Shortest curve, brachistochrone, isoperimetric|
|2|Function Spaces|4|Normed spaces of continuous and differentiable functions|
|3|The Variation of a Functional. A Necessary Condition for an Extremum|8|Fundamental lemmas 1–4, differential, δJ = 0|
|4|The Simplest Variational Problem. Euler's Equation|14|Weak extremum, fixed ends; necessary condition only|
|5|The Case of Several Variables|22|Multiple integrals; minimal surfaces|
|6|A Simple Variable End Point Problem|25|Natural boundary conditions|
|7|The Variational Derivative|27|Definition as a limit|
|8|Invariance of Euler's Equation|29|Change of variables|

Problems p. 31 (22 problems).

**Ch. 2, "Further Generalizations"** [V]

| § | Title | p. | Covers |
|---|---|---|---|
|9|The Fixed End Point Problem for n Unknown Functions|34|Euler system; geodesics (cylinder helices)|
|10|Variational Problems in Parametric Form|38|Degree-1 homogeneity|
|11|Functionals Depending on Higher-Order Derivatives|40|Higher-order Euler equation|
|12|Variational Problems with Subsidiary Conditions|42|Isoperimetric and finite (pointwise) constraints, multipliers|

Problems p. 50 (22); ch. 3 starts p. 54.

### 3. Goldstein §2.4

**What the revised text says** (GP pp. 46–48) [V]
- "In general, nonholonomic constraints cannot be expressed by a variational principle", with "semiholonomic" f_α(q, q̇, t) = 0 as an exception.
- It writes δ∫(L + Σμ_α f_α)dt = 0 (eq. 2.26) and obtains d/dt ∂L/∂q̇ − ∂L/∂q = Q_k = −Σμ_α ∂f_α/∂q̇_k (eq. 2.27).

**What is wrong** [I, standard Euler–Lagrange]. Making ∫(L + μf) stationary actually gives

d/dt ∂L/∂q̇ − ∂L/∂q = μ(∂f/∂q − d/dt ∂f/∂q̇) − μ̇ ∂f/∂q̇.

This is the **vakonomic** equation, not (2.27). The equations (2.27) are d'Alembert–Lagrange; (2.26) does not imply them.

**The errata agree on the principle** [V, E1, p. 46]. "Should we set the time integral of the variation of the Lagrangian equal to zero or … the variation of the time integral…? These are equivalent for holonomic constraints but give different results for nonholonomic constraints … the former is the correct choice." E1 also revises eq. 2.25 to Q_k = Σλ ∂f/∂q̇_k and says the variation must be taken before the integral. E6 p. 47 adds a footnote citing Flannery.

**Correct treatment** [V] (https://arxiv.org/pdf/0810.3611, §2)
- Constraints Σa_iA(q) q̇_A = 0.
- Virtual displacements obey Σa_iA δq_A = 0, and constraint forces do no virtual work.
- Result: E_A(L) = Σλ_i a_iA.
- The constraints are imposed on the actual motion only, not on the varied paths.
- The paper proves that these solutions do not in general satisfy the multiplier variational equations. Its proof covers one autonomous, linear homogeneous constraint.

**Further sources**
- Flannery, *Am. J. Phys.* 73, 265 (2005), https://doi.org/10.1119/1.1830501. **Abstract only** (snippet); the DOI fetch returned 406.
- Lewis–Murray compare both methods with an experiment on a ball on a rotating table. With suitable friction terms the nonholonomic equations agree reasonably. [V, abstract only] https://authors.library.caltech.edu/records/2pdbe-k1104

**Safe to teach** [J]
- Holonomic constraints f(q,t) = 0, including moving ones: multipliers inside the action are correct.
- Integrable velocity constraints (they reduce to holonomic). The hoop on the incline, rθ̇ = ẋ, is holonomic (GP says so) and safe.
- Nonholonomic constraints linear or affine in velocities: use d'Alembert–Lagrange with δ-conditions Σa δq = 0, never δ∫(L + μf) = 0.
- Constraints nonlinear in velocities: leave out. They need an extra rule (Chetaev) [U, from memory].
- Inequality constraints: outside this formalism (GP says eq. 2.20 does not include them).

**Possible slip in the worked example** [I]. With L of eq. 2.28 and the sign of 2.27, eqs. 2.30 should read +∂V/∂x, +∂V/∂y, +∂V/∂z. The scan shows minus signs. Check against the learner's copy.

### 4. Prerequisites [J, from the content read]

| Sections | Mathematics | Mechanics |
|---|---|---|
|GF 1|one-variable calculus, integration by parts, Taylor to first order|none|
|GF 2–3|norms, continuity, linear functionals (learnable there)|none|
|GF 4|partial derivatives, chain rule, first-order ODEs|none|
|GF 5|double integrals, Green/divergence; optional here|none|
|GF 6–8|chain rule; Jacobians for §8|none|
|GF 9–11|multivariable Taylor, ODE systems; surface fundamental forms for geodesic examples; homogeneous functions (§10)|optics only as illustration|
|GF 12|Lagrange multipliers|none|
|G 1.1–1.2|vector calculus, line integrals, gradient|Newton's laws|
|G 1.3–1.6|partial derivatives, chain rule; curl for conservativity; vector potential (1.5)|virtual work; basic electromagnetism (1.5)|
|G 2.1–2.3|GF §§3, 4, 9|G 1.4|
|G 2.4|multipliers (GF §12)|G 1.3–1.4, rigid rolling, moment of inertia of a hoop|
|G 2.5–2.7|Euler's homogeneous function theorem (§2.7; GF ch. 2 Problem 6)|momentum, torque, T = T₀+T₁+T₂|

### 5. Errata
**Goldstein** (E6 for 6th and later printings; E1 for printings 1–3) [V]. Printed page numbers:
- **Ch. 1:** p. 20, delete −Q_j in the display above (1.52); pp. 23–24, missing particle subscripts in eqs. 1.67–1.69; p. 31, Derivation 9, remove 1/c; p. 32, Exercise 20, sign of the second term.
- **§2.2:** p. 36, eq. 2.3 assumes x is unidirectional; p. 40, the minimum-surface example should swap x and y (E1); p. 41, related figure note.
- **§2.4:** pp. 46–47, summation subscripts should be α; p. 47, hemisphere example: mass is M, z = −r cos θ with a sign change, one right-hand side divided by a (check in context); p. 50, addition to eq. 2.36.
- **§§2.6–2.7:** p. 54, e → E; p. 63, minus sign in the equation above (2.59).
- **Exercises:** p. 65, Exercise 7 reworded; p. 68, Exercise 21 spring constant; p. 69, Exercise 26 wording.

Tiersten's published error note concerns ch. 3 figures, outside the unit.

**Gelfand–Fomin:** I found no errata list. One reported typo, Theorem 1 of §3 (p. 12), is at https://math.stackexchange.com/questions/3312094/ [U, search summary only].

### 6. Exercise candidates
Goldstein numbers are from GP; E1/E6 show wording changes between printings. Exercises numbered above 24 exist but I did not read them.

**A. Wedge, two ways** (classical; Goldstein **Exercise 20**: particle on a movable wedge).
- Newton with normal force, then Lagrange with multiplier.
- Check: horizontal momentum is conserved; the constraint force does work on each body separately, with zero total.
- Limit M→∞ gives g sin α.
- Lagrangian solution: https://www.physast.uga.edu/sites/default/files/inline-files/Sol_Prelim_F21.pdf. The Newton side the writer must solve and match.

**B. Bead on a rotating hoop** (classical; Goldstein **Exercise 18**; Exercise 21 also contrasts two Jacobi integrals).
- h is conserved but is not E.
- A new equilibrium appears for ω² > g/a; limit ω→0.
- Solution: §7.3.3 of https://courses.physics.ucsd.edu/2010/Fall/physics110a/LECTURES/CH07.pdf

**C. Brachistochrone, then "is it a minimum?"** (public domain, 1696; GF §1; Goldstein **Derivation 1**).
- Euler equation and first integral give the cycloid. This is only an extremal.
- Global proof over piecewise C¹ curves: https://sites.math.rutgers.edu/~carlen/292S13/brach.pdf (Theorem 3.1).
- Contrast: sphere geodesics (**Derivation 4**). A great-circle arc longer than π is stationary but not minimizing: https://www.math.ru.nl/~burtscher/lecturenotes/2425RGnotes.pdf §4.3.2

**D. Symmetries with a catch** (compose).
- (i) Free particle under a Galilean boost: L changes by a total derivative; conserved pt − mx. https://math.ucr.edu/home/baez/classical/classical6.pdf
- (ii) Uniform gravity, z → z+s: I = p + mgt. Worked in https://matfiz.github.io/mechanika/en/lectures/3/
- (iii) Kepler scaling r → λr, t → λ^{3/2}t: it maps solutions to solutions, but S → λ^{1/2}S [I, direct calculation]. So there is no Noether charge; it gives T² ∝ a³.

[J] B, C and D are the strongest set. Other referenceable numbers: GF ch. 1 Problem 18; ch. 2 Problem 17 (hanging cord); Goldstein Exercises 9 (catenary) and 19 (symmetries of mass distributions).

### 7. Oral-exam subtleties
1. **Stationary or minimum?** Stationary. The action is a minimum for short enough paths (before the kinetic focus), can be a saddle for longer ones, and is never a true maximum; for the oscillator the change is at half a period. Gray–Taylor, https://www.eftaylor.com/pub/Gray&TaylorAJP.pdf. GF §21 says "minimizing", then its Remark 2 limits this to small intervals. [V]
2. **Euler's equation is sufficient?** No, only necessary. Sufficiency is GF chs. 5–6. [V]
3. **Why fixed ends?** To remove the boundary term. With free ends one gets F_y′ = 0 (GF §6); in general δS = p·δq at the ends (matfiz Prop. 3.10). With q̈ in L, both q and q̇ must be fixed (Goldstein Exercise 12). [V]
4. **Gauge freedom.** L + dF(q,t)/dt gives the same equations, but p shifts by ∂F/∂q (matfiz, §§3.3–3.4) [V]. The converse, "same equations imply L differs by a total derivative", is false [I: constant multiples already; L = ẋẏ and L = (ẋ²+ẏ²)/2 both give ẍ = ÿ = 0].
5. **h against E, and conservation.** h is conserved if ∂L/∂t = 0. h = T+V if the coordinate transformation has no explicit t and V has no velocity dependence. The two conditions are independent, and h depends on the choice of coordinates (GP §2.7). [V]
6. **Holonomic or not.** Holonomic means f(q,t) = 0. Rolling is not automatically nonholonomic: the hoop on the incline is holonomic, the disk rolling on a plane is not (GP §§1.3, 2.4). [V]
7. **Noether's exact hypotheses** (matfiz Def. 3.13, Thm. 3.14) [V]:
   - A smooth one-parameter family of point transformations h^s(q,t), with h⁰ = identity.
   - L(h^s, ḣ^s, t) = L + dF_s(q,t)/dt, identically in q, q̇, t.
   - Then, on solutions, I = p·ξ − ∂_sF_s|₀ is constant.
   - GF §20 is different [V]: it allows transformations of x, y, y′ but requires **strict** invariance of the functional, with no dF/dt term, on arbitrary intervals. So GF's version does not cover the boost directly.
8. **Symmetry of the equations or of the action?** See D(iii). [I]
9. **Is (L + μf) valid for constraints?** Holonomic yes, nonholonomic no (part 3).

### 8. Links forward
- **Path integral:** as ħ→0 the sum is dominated by stationary-phase paths, recovering the classical principle. https://ocw.mit.edu/courses/8-321-quantum-theory-i-fall-2017/e7c103b8e7ee71a613da948682f9a123_MIT8_321F17_lec10.pdf [V]
- **Field theory:** Goldstein §2.5 says a field Lagrangian and Hamilton's principle carry quantization over to quantum electrodynamics (cf. §§13.5–13.6). GP [V]
- **General relativity:** Carroll's notes, ch. 4, obtain Einstein's equations from the Hilbert action. https://www.astro.caltech.edu/~george/ay21/readings/carroll-gr-textbook.pdf (contents checked only) [V]

### Not verified
- Flannery's full text.
- Which printing the learner or the GP scan has. [I] The scan carries the rewritten §2.4 but not the later Flannery footnote.
- Pearson International page numbers for §2.4.
- Any Gelfand–Fomin errata.
- A Newtonian worked solution for exercise A.
- Chetaev's rule.
