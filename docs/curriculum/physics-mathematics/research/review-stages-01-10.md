**Verdict: ready after corrections.** The spine (E01 → E02 → E03, two quantum passes, special relativity before general relativity) holds and I found no circular dependency. There are several real chapter-selection and ordering errors, mostly inside E01–E03 and E07.

Paths below are relative to `docs/curriculum/physics-mathematics/`. **[Error]** means checkable against a contents page or the map's own text. **[Judgement]** and **[Preference]** are mine.

## Findings, by severity

**1. [Error] E03 row 1, `stages/01-05.md:88`: the Marsden–Tromba integral block starts too late.**
- "Cap. 6–8" omits ch. 4 (4.3 vector fields, 4.4 divergence and curl) and ch. 5 (double and triple integrals). Ch. 6 is change of variables, which builds on ch. 5.
- E02 reads only the differential part, and Apostol II's multivariable chapters are excluded, so these topics are never reviewed.
- Goldstein ch. 5 (inertia tensor, E02) needs volume integrals before E03. This contradicts line 66 or thereabouts ("Cálculo de varias variables… se cubren dentro de la etapa, antes de usarse").
- Evidence: [chapter and section list](https://faculty.etsu.edu/gardnerr/Vector-Calculus/Marsden-Tromba-notes-G.htm), [ch. 1–8 titles](https://www.americanriver.com/mathematics/marsden_vector_calculus.html).
- Fix: in E03 read 4.3–4.4 and ch. 5–8. In E02, add ch. 5 and the change-of-variables part of ch. 6 before Goldstein 4.

**2. [Error] E02 rows 3 and 8: Gelfand–Fomin ch. 4 depends on the skipped ch. 3.**
- The Noether theorem (§20) is proved with formula (11) of §13, and Hamilton–Jacobi (§23) uses formula (12) of §13.
- §13 is in ch. 3, "The general variation of a functional".
- Evidence: [book text and contents](http://users.uoa.gr/~pjioannou/mech2/READING/Gelfand_Fomin_Calculus_of_Variations.pdf).
- Fix: add §13 (or all of ch. 3, which is short) before ch. 4. `research/mathematics.md:13` has the same omission.

**3. [Error] E01 row 3: Simmons loses systems and the phase plane.**
- The research plan was "ch. 1–4, 10, 11" (`research/mathematics.md:12`). The map has 1–4 only, and I found no decision explaining the cut.
- Ch. 4 is only the Sturm separation and comparison theorems (§24–25). It is not a general "qualitative properties" chapter.
- Ch. 10 is first-order systems and ch. 11 is phase plane and stability ([contents](https://api.pageplace.de/preview/DT0400.9781498702607_A28765081/preview-9781498702607_A28765081.pdf)).
- Linear systems are therefore never read in E01–E02, although Goldstein 8 and coupled modes use them.
- Fix: add ch. 10 in E01, with ch. 11 there or before Strogatz.

**4. [Error] E07: the stated reason for Zill's position is false.**
- `stages/06-10.md:44` says complex variables are reviewed "justo antes de los medios dispersivos".
- The table puts Zill first, then Olver 11–12 and Zangwill 2–13, and only then Zangwill 14–19 (dispersive matter is ch. 18).
- Fix: move Zill to sit between Zangwill 2–13 and 14–19, after checking that Olver 11–12 does not need it.

**5. [Error] E05 rows 2–3: two topic lists omit core material.**
- **Callen.** The listed topics correspond to ch. 2 and 5–10, which drops ch. 4 (reversible processes, maximum work, Carnot, engines) and ch. 3 (formal relations, sample systems). These are the second law in use. Fix: read ch. 1–9, with 10 optional. The "2–12 N" mark can become verified ([CERN contents](https://catalogue.library.cern/api/files/625ca820-58fa-4be3-bef4-88ec835238bf/1.%20Table%20of%20contents.pdf?download=)).
- **Blitzstein–Hwang.** The list omits ch. 4 (expectation) and ch. 5 (continuous variables), both needed for ensembles and Wasserman. Fix: ch. 2–5, 7, 10, 11, with ch. 1 to skim ([publisher listing](https://www.taylorfrancis.com/books/mono/10.1201/9780429428357/introduction-probability-second-edition-joseph-blitzstein-jessica-hwang)).

**6. [Judgement] E01→E02: direct entry to Goldstein is defensible, but the safety net is too thin.**
- Three diagnostic questions do not test noninertial frames, torque and angular momentum in 3D, systems of particles, energy and potential, or constraints.
- "Two of three fail" lets a single clear gap pass.
- `decisions.md` §1 words the trigger differently ("two of three… in several topics").
- A reader who does few problems gets no systematic Newtonian mechanics. Feynman is conceptual and King covers only oscillations.
- Fix: about six questions, each mapped to a Kleppner–Kolenkow chapter, where any single failure triggers that chapter. Add an exit check after Goldstein 3 and after ch. 6.
- The map says the edition and contents are not researched. They are: [2nd ed., Cambridge 2014, ISBN 9780521198110](https://assets.cambridge.org/97805211/98110/toc/9780521198110_toc.pdf), with 7 fixed-axis rotation, 8 rigid body, 9 noninertial systems, 10 central force.

**7. [Error, small] E02 row 5: the Apostol II numbering can be settled.**
- Ch. 1 linear spaces, 2 transformations and matrices, 3 determinants, 4 eigenvalues, 5 Euclidean spaces, 6–7 differential equations, 8 onwards multivariable ([contents](https://math-books.github.io/theory/\(Math%20Book\)%20Calculus%2C%20Volume%202%2C%202nd%20Edition%20\(Tom%20M.%20Apostol\)%20\(1969\).pdf)).
- The listed topics also skip ch. 1, which ch. 2 presupposes.
- Fix: "ch. 1 (skim), 2–5"; remove "numeración dudosa" here and in `open-questions.md`.
- `research/mathematics.md` says 2–6 and 7–8, which is shifted by one.

**8. [Error, now citable] E02: the Goldstein ch. 2 warning can be made firm.**
- The 3rd edition applies Hamilton's principle with multipliers to nonholonomic constraints (§2.4, pp. 46–48).
- M. R. Flannery, ["The enigma of nonholonomic constraints"](https://doi.org/10.1119/1.1830501), Am. J. Phys. 73, 265 (2005).
- [Cronström and Raita](https://arxiv.org/html/0711.3997) state that the authors later retracted this use, citing the errata site.
- The errata site returns 404 today. An [archived copy](https://web.archive.org/web/2015/http://astro.physics.sc.edu/goldstein/) exists; I saw only its index page, not the correction text.
- Fix: replace "El investigador recuerda…" with this, and say to treat the nonholonomic part of §2.4 as wrong.

**9. [Error, small] E03 row 3: Olver 1–4 does not give the theory behind all of Griffiths 3.**
- Griffiths §3.3.2 separates variables in spherical coordinates (Legendre). Olver covers that in §12.2, read in E07 ([Olver contents](https://www-users.cse.umn.edu/~olver/book_/pdetc.pdf), [Griffiths contents](https://assets.cambridge.org/97810093/97759/toc/9781009397759_toc.pdf)).
- Fix: say so, or bring §12.2 forward.

**10. [Judgement] E04: Teschl ch. 6 without ch. 3.**
- §6.5, stability of fixed points, very likely rests on linear systems and the matrix exponential (ch. 3). I infer this from section titles; I did not read §6.5.
- Fix: add §3.1–3.2.

**11. [Judgement] E02, E05 and E07: fragmentation.**
- **E02** has nine rows and repeated returns to Goldstein. Gelfand–Fomin 4 after Goldstein 8 largely repeats it. Fix: move it after Goldstein 9–10, or make it optional.
- **E05** treats thermodynamics three times (Feynman, Callen, Kardar 1) and probability twice (Blitzstein–Hwang, Kardar 2), then adds inference. Fix: move Wasserman to thread H2.
- **E07** stacks Zill, Olver, Zangwill twice, Feynman and Hecht 4–12. Interference and diffraction already appear in King 7. Olver 11.3 repeats Simmons 5 (series solutions, Bessel), and §12.7 repeats hydrogen. Fix: trim those and cut Hecht to selected chapters.
- E06 and E10 switch at natural boundaries and are fine.

**12. [Judgement] The pause between Shankar 17 and 18 is longer than it looks.**
- It spans all of E07 and most of E08, including all of Hecht. Time-dependent perturbation theory and scattering are central, so E06 is not quite a "primera pasada completa".
- Fix: rename it, or read ch. 18 §18.1–18.3 at the end of E06 and leave the electromagnetic sections for E08.

**13. [Preference] Smaller omissions.**
- Zangwill ch. 1 (index notation, Helmholtz theorem, generalized functions) is worth a skim.
- Artin ch. 10 (finite-group representations) is read nowhere in E10, and crystal symmetry will want it.
- Feynman II can be named now: ch. 15 (vector potential) and ch. 19 (least action).

## Chapter lists checked

| Book | Result | Source |
|---|---|---|
| Goldstein 1–13 | All correct; 1–5 can move from B to verified | [Pearson](https://www.pearson.de/media/muster/toc/toc_9781292038933.pdf) |
| King 1–8 | All correct; change "N, inferred" to verified | [Library of Congress](https://catdir.loc.gov/catdir/enhancements/fy0912/2009007660-t.html) |
| Simmons 1–5 | Numbers correct; ch. 4 description too broad (finding 3) | preview above |
| Apostol II | Finding 7 | scan above |
| Marsden–Tromba 1–8 | Numbers correct; selection wrong (finding 1) | above |
| Gelfand–Fomin 1–8 | Correct; ch. 8 is "Direct methods" | above |
| Griffiths 4, 6 | Verified: fields in matter, electric and magnetic | Cambridge above |
| Kleppner–Kolenkow | Now identified | Cambridge above |
| Olver 1–12 | Correct | author above |
| Shankar 1–21 | Splits 1–10, 11–17, 18–20 are sound | [ProofWiki](https://proofwiki.org/wiki/Book:R._Shankar/Principles_of_Quantum_Mechanics/Second_Edition) |
| Zangwill 1–24 | Correct | [Cambridge](https://assets.cambridge.org/97805218/96979/toc/9780521896979_toc.pdf) |
| Maoz | 1–5 and 7 confirmed (7 is galaxies) | [Princeton sample](https://pup-assets.imgix.net/onix/images/9780691164793/9780691164793.pdf?fm=pdf) |
| Zill 1–6 | Integration is 5, residues 6 (search listing and research report) | [catalogue](https://cdn2.hubspot.net/hubfs/2885881/Catalogs/2018/9781284157253_CTGX_18MathCat_WEB.pdf) |
| Teschl 1–13 | Numbers correct | [author](https://www.mat.univie.ac.at/~gerald/ftp/book-ode/ode.pdf) |

## Found sound

- Feynman I plus Goldstein 7, Zangwill 22 and Carroll 1 is enough special relativity for general relativity and Dirac.
- Zangwill before the relativity chapters is fine, since ch. 22 comes before 20, 21 and 23.
- Carroll before Lee, Hall after angular momentum, and Callen and Kardar 1–5 before quantum mechanics are all reasonable.
- Goldstein 7 and 13 in E08 cause no earlier gap that I found.
- Axler 1–7 and 9 is a coherent selection.
- The owned books are mostly well used, and leaving the general-physics texts as reference is right.

## Not checked

- **Feynman I, II and III.** Caltech returned 403, so I have only search listings.
- **Apostol I** chapter numbers. The map cites it by topic.
- **Chapter lists not rechecked:** Carroll, Hecht, Axler, Kardar, Strogatz, Pugh, Weinberg, Foot, Nielsen–Chuang, Norsen, Wasserman and Hall. Artin 6–7 rests on a search summary.
- **Olver's dependencies.** Whether 11–12 needs ch. 8 or 9 is unconfirmed. A search fragment suggests ch. 9 can be skipped, so I do not report it as a gap.
- **The learner's Spanish editions**, which may number chapters differently.
