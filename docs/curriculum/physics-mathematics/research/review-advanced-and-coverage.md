**Verdict: ready after corrections.** The architecture holds. The errors are in chapter selections: several skip a chapter that a later block needs, and a few point at the wrong material. All are fixed by editing chapter lists.

Paths below are relative to `docs/curriculum/physics-mathematics/`.

## Findings, by severity

### Errors that break a prerequisite or teach the wrong thing

**1. E15 → E18 and D4: de Rham cohomology is never read.**
- `stages/11-15.md` reads Lee *Smooth Manifolds* 1–5 and 7–16, so ch. 17 is skipped. It is only suggested for Cannas "si te frena" (line 146).
- E18 reads Tu up to characteristic classes. The [publisher page](https://link.springer.com/book/10.1007/978-3-319-55084-8) says de Rham cohomology is required for the last third of the book.
- D4 reads Lee *Complex Manifolds* 7–9 (Chern class, Hodge theory). Hatcher's singular cohomology does not replace it.
- **Fix:** make *Smooth Manifolds* 17 mandatory in E15. Consider 18, the de Rham theorem.

**2. E15, E16 and D6: Riemannian submanifolds are skipped.**
- The map reads Lee *Riemannian* 2, 4–7 and 9. Ch. 8 (second fundamental form, Gauss equation, sectional curvature) appears nowhere, not even in R4, which reads 10–12.
- Lee's [preface](https://sites.math.washington.edu/~lee/Books/RM/front-matter.pdf) says ch. 8 gives sectional curvature, the quantitative reading of the curvature tensor. Ch. 9 is Gauss–Bonnet.
- Extrinsic curvature is also what Wald 10 (initial value problem) and the Hamiltonian formulation in Kiefer use. That last step is my judgement.
- **Fix:** add ch. 8 to E15.

**3. E15: the Cannas lecture numbers miss the moment map.**
- `stages/11-15.md` reads "1–4, 7–8 y 18–19" for "aplicación momento".
- In the [book](https://people.math.ethz.ch/~acannas/Papers/lsg.pdf), 18 is Hamiltonian vector fields and 19 is variational principles. Actions and Hamiltonian actions (moment maps) are 21–22; reduction follows.
- **Fix:** read 1–4, 7–8, 18 and 21–23.

**4. E15: the fundamental group is read without its first computation.**
- Lee *Topological Manifolds* 7 and 11 are read, but ch. 8, "The Circle" (lifting, π₁ of the circle, degree), is skipped ([contents](https://sites.math.washington.edu/~lee/Books/ITM/contents.pdf)).
- Without it there is no basic nontrivial example, and covering-space theory rests on it.
- **Fix:** add ch. 8. Check whether 11 also needs 9–10.

**5. Rigorous multivariable analysis is never taught.**
- E04 reads Pugh 2 and 4 only. Ch. 5 is "Multivariable Calculus" (derivatives, implicit and inverse functions, forms; [front matter](https://link.springer.com/content/pdf/bfm:978-3-319-17771-7/1)).
- `coverage.md` says "Lee para la versión rigurosa", but Lee assumes this material.
- The research report itself names it: "The successor for rigor and differential forms is Pugh ch. 5, then Lee ISM ch. 14–16" (`research/mathematics.md:43`). The map dropped it.
- **Fix:** add Pugh 5 before E15 and correct the coverage row.

**6. D4: the Freedman–Van Proeyen selection looks mistaken.**
- Per the [Cambridge contents](https://www.cambridge.org/core/books/supergravity/B7EEC3E37A39AB6E6625850857B96AA7), the selected ch. 13 is "Complex manifolds", which duplicates Lee in the same block.
- The skipped ch. 12 is "Survey of supergravities", which is what I would expect to need before BLT 16–18 on dualities (judgement).
- **Fix:** read 12, and make 13 optional.

**7. E19: Weinberg II skips ch. 16.**
- Ch. 16 is "External Field Methods". It builds the quantum effective action that the gauge renormalization and symmetry-breaking chapters use. The title is verified; the dependency is from my knowledge of the book.
- **Fix:** add 16. Consider 20 (operator product expansion), useful for D1 and QCD.

### Coverage gaps and thin items

**8. Burgess: the two most relevant chapters are left optional (judgement, on a verified fact).**
- `open-questions.md` says nothing after ch. 7 is mapped. The [preview](https://api.pageplace.de/preview/DT0400.9781108916462_A45556931/preview-9781108916462_A45556931.pdf) shows ch. 9 is the Standard Model as an EFT and ch. 10 is General Relativity as an EFT.
- D6 lists "gravedad como teoría efectiva" as a central concept.
- **Fix:** E19 reads 1–5, 7, 9 and 10.

**9. Quantum optics is only named (error).**
- `coverage.md` places it at E10 with Weinberg *Lectures* 11, labelled "Establecido". Ch. 11 is the quantum theory of radiation, not photon statistics or coherent states.
- The real treatment is Gerry–Knight in branch R2.
- **Fix:** list R2 as primary, or add a short Gerry–Knight block to E10.

**10. Magnetism and topological matter are outside the trunk (judgement).**
- Girvin–Yang 17 (magnetism), 12–14 (quantum Hall, Berry phase, topological insulators) and most of 18 sit in R1. Altland 5.2 covers some superfluidity.
- `coverage.md` has no magnetism row at all.
- The trunk does not secure Berry phase: Weinberg *Lectures* 6 is only sampled.
- These are core physics for a well-rounded theorist.
- **Fix:** add 12–13 and 17 to E14, and add a magnetism row. Superconductivity, nonequilibrium and soft matter are placed reasonably.

**11. Abstract algebra is thin (judgement).**
- The trunk reads Artin 2, 6 and 7 only. It has no finite-group representations, although Artin 10 is exactly that ([contents](https://www.cse.iitb.ac.in/~sohoni/CS782/ArtinAlgebra.pdf)).
- Crystallography and molecular spectra use them, and Hall covers Lie representations.
- Rings and fields exist only in R4. For a reader who wants mathematics for its own sake, algebra is the one area without a solid text in the trunk.
- **Fix:** add Artin 10 to E10, and ideally 11 (rings).

**12. R1 understates its prerequisites (error).**
- It requires only E14 but includes Altland 8–12. Part II has topological field theory, relativistic field theory with anomalies, and geometric and lattice gauge theory ([contents](https://assets.cambridge.org/97811084/94601/toc/9781108494601_toc.pdf)).
- **Fix:** require E15 for ch. 8 and E17–E18 for ch. 9–10.

**13. Smaller factual errors in coverage.**
- "Neutrinos… sin bloque propio" is wrong. Langacker 9 is "Neutrino Mass and Mixing", and E18 reads 7–9 ([publisher](https://www.taylorfrancis.com/books/oa-mono/10.1201/b22175/standard-model-beyond-paul-langacker)).
- E18 says solitons and instantons are left to Rubakov in R7. Weinberg II 23, "Extended Field Configurations", is read in E19.

### Load, redundancy and currency

**14. Load and duplication (judgement).**
- O'Neill 14 (causality) is read in E15, then Wald 8 (causality) in E16. Drop O'Neill, which the map already lists as a candidate (decision 8). This offsets the additions above.
- Altland 6 repeats the renormalization group of Kardar *Fields*, and Altland 5.3 overlaps Girvin 19–20. Mark both as review.
- Livi–Politi 1 repeats Kardar *Particles* 3.
- E16 stacks four heavy books. Maggiore 7 and 9 (data analysis, interferometers) could move to R6.

**15. Late stages will not stay current (judgement).**
- E16's only gravitational-wave text is Maggiore vol. 1 (2007). It predates the first direct detection, so no reading covers observed mergers, multimessenger events or horizon imaging.
- Baumann (2022) predates the recent dark-energy results.
- Only D7 and E18 have living sources. D7 covers particles and black holes, with nothing on gravitational-wave astronomy, cosmology, matter or quantum information.
- **Fix:** add one dated review to E16 and widen D7's defaults.

## Your eight questions, where not answered above

- **Order:** E11 before E15, E14 before E17, Lie roots before the Standard Model, complex geometry before compactification and CFT before strings are all sound.
- **Schwartz and Weinberg:** path integrals (Schwartz 14, Weinberg I 9) and anomalies (Schwartz 30, Weinberg II 22) are kept, as are solitons (finding 13).
  - Lattice gauge theory is not in the trunk, although confinement is a central concept of E18.
  - The axiomatic view appears only as far as Wald's algebraic approach. Name both as exclusions.
- **D3/D4 split:** it holds. BLT puts D-branes in 9.3 and 10.6, inside D3's range, which resolves that open question.
- **Quantum gravity from the trunk alone:** acceptable once finding 2 is fixed. Kiefer 9 (string theory) will be read without background if D1–D5 are skipped.
- **Epistemic labels:** broadly correct. Two nuances: "Formación de estructuras: Establecido" depends on unestablished initial conditions and dark matter, and the Higgs potential's shape is still unmeasured.
- **Branches missing from brief and map:** the clearest is magnetism (finding 10). Lattice field theory, asymptotic methods and integrability are already admitted gaps or exclusions.

## Chapter lists checked

| Book | Result | Source |
|---|---|---|
| Axler MIRA | 5–9 and 12 confirmed | [PDF](https://measure.axler.net/MIRA.pdf) |
| Hall, *Quantum Theory* | 6–10, 13–14 confirmed | [TOC](https://external.dandelon.com/download/attachments/dandelon/ids/DE004AFE3374F3C976995C1257C15003350FE.pdf) |
| Stein–Shakarchi; Strichartz | Numbering consistent (search summaries) | [Stein](https://cs.mcgill.ca/~akroit/math/analysis/Stein%20and%20Shakarchi%20Complex%20Analysis.pdf), [Strichartz](https://books.google.com/books/about/A_Guide_To_Distribution_Theory_And_Fouri.html?id=YfA7DQAAQBAJ) |
| Thorne–Blandford | 11–23 confirmed | [TOC](https://assets.press.princeton.edu/chapters/c10157.pdf) |
| Livi–Politi | 1–4 confirmed | [TOC](https://assets.cambridge.org/97813165/12302/toc/9781316512302_toc.pdf) |
| Girvin–Yang | 1–20 confirmed | [TOC](https://assets.cambridge.org/97811071/37394/toc/9781107137394_toc.pdf) |
| Povh | 2–5 confirmed; force and structure are **16–17**, so replace "bloques N" | [contents](https://www.phenix.bnl.gov/WWW/publish/elke/EIC/BOOKs/ParticlesAndNuclei.pdf), [Springer](https://link.springer.com/book/10.1007/978-3-662-46321-5) |
| Kardar *Fields*; Altland–Simons | Confirmed | [Kardar](https://assets.cambridge.org/97805218/73413/frontmatter/9780521873413_frontmatter.pdf), Altland above |
| Lee (four books) | Numbering correct; selections per findings 1, 2, 4 | [author](https://sites.math.washington.edu/~lee/Books/) |
| Kippenhahn | 37–39 confirmed, can be **A**; earlier parts can now be numbered | [PDF](http://repository.cinec.edu/bitstream/cinec20/1197/1/2012_Book_StellarStructureAndEvolution.pdf) |
| Maggiore | 3, 4, 6, 7, 9 titles match (search summary) | [OUP](https://academic.oup.com/book/41655) |
| Baumann | 1–5 and 7 confirmed | [front matter](https://assets.cambridge.org/97811088/38078/frontmatter/9781108838078_frontmatter.pdf) |
| Schwartz | I = 1–7, II = 8–14, III = 15–24, IV = 25–32, V = 33–36. The "not verified" note can go | [front matter](https://assets.cambridge.org/97811070/34730/frontmatter/9781107034730_frontmatter.pdf) |
| Hall, *Lie Groups* | 7 is semisimple algebras | [chapter](https://link.springer.com/chapter/10.1007/978-3-319-13467-3_7) |
| Langacker | 7 weak interactions, 8 electroweak, 9 neutrinos | above |
| Burgess | Part I = 1–6; 9 and 10 as in finding 8 | above |
| Wald, *QFT* | 1–7 is the whole book. **The publisher page exists**, so "no localizada" is wrong | [Chicago](https://press.uchicago.edu/ucp/books/book/chicago/Q/bo3684008.html) |
| Freedman–Van Proeyen | See finding 6 | above |
| Lee, *Complex Manifolds* | 1–4, 7–9 confirmed | [TOC](https://sites.math.washington.edu/~lee/Books/ICM/gsm-244-toc.pdf) |
| BLT | 4–10, 14, 16–18 consistent | [Springer](https://link.springer.com/book/10.1007/978-3-642-29497-6) |
| Ammon–Erdmenger | Confirmed | [front matter](https://assets.cambridge.org/97811070/10345/frontmatter/9781107010345_frontmatter.pdf) |
| Harlow | Correct document | [MIT](https://dspace.mit.edu/entities/publication/93eae46d-370f-401a-960c-6414d37863d4) |
| Kiefer | 1–10 is the whole book (search summary) | [OUP](https://academic.oup.com/book/60017) |

## Found sound

- Schwartz as the working pass and Weinberg for foundations.
- Measure theory and spectral theory placed after two physics passes through quantum mechanics.
- Renormalization group in statistical physics before quantum field theory.
- General relativity with Carroll before rigorous geometry.
- Strings as a destination rather than the spine.
- The other brief §30 rows point to chapters that do cover them, within the limits below.

## Not checked

- Chapter contents of Wald *General Relativity*, Hatcher, Tong, Rychkov, Ginsparg and Martin.
- Weinberg I and II chapter by chapter. Search confirmed II 16, 20, 22 and 23; the other titles rest on my memory.
- O'Neill 5 and Baumann 6 and 8 titles.
- Tu's internal section split.
- Whether Girvin 19–20 can be read without 15–18, and which chapters the D4 selections really need.
- E01–E10 beyond a skim.
