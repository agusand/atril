# Review of the model unit: sources, teaching and fitness as a standard

**Verdict: ready after corrections.** It does not need redesign. The content is strong and honest, but the oral guide, a few "verified" records and the on-screen load should be fixed before the unit is copied.

## Findings

### Errors (should fix)

1. **The oral exam reuses a solved system.** In `symmetries-and-energy.yaml`, the bead on a rotating wire is both "Antes de leer" and "Al cerrar el libro". `unit-oral.yaml` then asks it again as `bead-on-a-turning-wire`, typed `transfer`. The examiner cannot tell memory from understanding. Change the oral system, for example to a pendulum whose pivot rotates.

2. **The oral guide assumes optional or unread material**, although it says to ask first:
   - "¿Por qué en la braquistócrona sí podemos decir «mínimo»?" is proved only in an optional exercise.
   - "Cambiar de escala un sistema planetario… ¿Qué se conserva?" is solved only in `symmetries-with-a-catch`.
   - "conoce los ejemplos del oscilador y de la esfera": the sphere case is worked only in the optional brachistochrone exercise (also used in `unit-retention`, `name-the-compared-paths`). Gelfand–Fomin §12 does not teach it as far as the unit shows.
   - Mark these follow-ups "sólo si hizo el ejercicio".

3. **Goldstein chapter 1 is assumed but is no step of the route.** `hamilton-principle` says "En Goldstein 1 llegaste…", the program note says "Va después de Goldstein 1", and the guide lists Goldstein 1 as read. A learner following the eight steps never opens it. State at the start: "Esta unidad supone Goldstein 1 (1.3 y 1.4). Si no lo leíste hace poco, empezá por ahí."

4. **The cited part of Cronström–Raita does not contain the proof.** `goldstein-constraints.yaml` declares part `s2` and says "Prueba además que las soluciones difieren en general". The proof is in **§3** of arXiv:0810.3611, and it requires N ≥ 3. The verification notes in `several-functions-and-constraints` and the source locators ("sección 2, ecuaciones (3) a (22)") have the same gap. Add §3 and "con tres o más coordenadas".

5. **The Noether source does not have "las mismas hipótesis".** matfiz Definition 3.12 requires a C³ family; the unit requires C². Write "con hipótesis de regularidad algo más débiles (C² en lugar de C³)" and let the other reviewer confirm C² suffices.

6. **`verification: *read` stamps "verified" on claims its sources do not support.** Prerequisite relations are editorial judgements, yet they inherit the reading's sources. For example, `second-variation: deepened-later` cites §§1–3 while the claim is about chapter 5. `ch01-s3` in `goldstein-constraints` cites errata and Cronström. This would spread to every unit. Verify prerequisites separately, or mark them as judgement.

7. **A prequestion is answered on the same screen.** This is clearest in `goldstein-constraints` ("Qué falla" follows the question), and also in the oscillator paragraph of `hamilton-principle`.

### Judgement (recommended)

- **Too much on screen around Goldstein.** By raw word counts of the YAML, `goldstein-constraints` has about 860 words of instructions plus 500 of resource notes, for about six book pages. The Noether text is about 1,150 words. The first three readings (about 400–460 each) are the right size.
- In 2.4, put the erratas behind "según tu impresión" and show one list, not three blocks. Move the worked "Qué falla / Por qué" after the learner has tried the computation.
- **No stopping points in the Goldstein activities.** Gelfand–Fomin has them; add them.
- **No re-entry when Goldstein reopens.** The learning report suggests three questions and a notation recap, which this switch needs (y, x, F become q, t, L).
- **Repetition.** Each reading has a prequestion, 3–4 guiding questions, a closing task and 3 understanding criteria. The report suggests explaining key proof steps only. Cap guiding questions at three.
- **Exercises.** Four is defensible for a model unit (the brief says one to three as flexible guidance). Keep skate and symmetries, which are the best two, and the brachistochrone. The hoop is the weakest: it is a standard textbook system, and conservation versus energy already appears in the wire, the oral and retention. Make it "extra", or drop brachistochrone parts 4–5, which repeat the oscillator point.
- **Retention questions** follow the report well (four, without the book). Prequestions do too.
- **Oral levels** separate solid from superficial well, with concrete follow-ups and probes. Items 1 and 2 are the exceptions.

### Minor source points

- The Goldstein record says pages are those of the US edition, but the text checked was an Indian reprint. Say the US pagination was not independently checked.
- The errata for 6th and later printings also has a p. 67 exercise correction that the unit's list (7, 21, 26) does not mention.
- "La errata de la pág. 12": search summaries of Math StackExchange 3312094 place it in the Theorem 1 proof, where φ₁−φ₂ should be (ε₂−ε₁)‖h‖. The page returned 403, so check it against the book before adding it.
- Gray–Taylor: "La primera sección se lee…" points to the introduction. Section II (kinetic focus) is probably what was meant.
- No unofficial scan is linked in `content/`. `odd/research/unit-variational-principles.md` does list scan URLs, labelled as not for reading.

## Sources

| Claim | Result | Opened |
|---|---|---|
| Goldstein titles 1.3–1.4, 2.1–2.7, 13.7 | Confirmed (page numbers not) | https://www.pearson.de/media/muster/toc/toc_9781292038933.pdf |
| Printing number, last revision is the 6th | Confirmed | https://web.archive.org/web/2015/http://astro.physics.sc.edu/goldstein/ |
| 6th+ errata: pp. 36, 41, 46–47, 50, 54, 63, exercises 7/21/26 | Confirmed | …/goldstein/6-on.html |
| Printings 1–5: pp. 40, 43, 45–47, 52, 57–59, exercises 10/16/23 | Confirmed, mostly by excerpt | …/goldstein/1-2-3To6.html, …/4-5To6.html |
| Gray–Taylor, 2007, never a true maximum | Confirmed | https://www.eftaylor.com/pub/Gray&TaylorAJP.pdf |
| 0810.3611: two derivations, linear homogeneous constraint | Confirmed; proof is in §3 | https://arxiv.org/pdf/0810.3611 |
| 0711.3997: "was later retracted" (a different paper) | Confirmed; `open-questions.md` words it correctly | https://arxiv.org/pdf/0711.3997 |
| Lewis–Murray, abstract | Confirmed | https://authors.library.caltech.edu/records/2pdbe-k1104 |
| matfiz 3.10, 3.13, 3.14, gauge remark, uniform gravity | Confirmed; C³ caveat above | https://matfiz.github.io/mechanika/en/lectures/3/ |
| Carlen Theorem 3.1; UCSD §7.3.3; Baez Galilean charge | Present; algebra not checked | URLs in the exercise files |
| Gelfand–Fomin titles, §§1–12, 20, 21 | **Not independently confirmed**: only search summaries of unofficial copies | none |

## Format requests

| Request | Needed now? |
|---|---|
| Hide the prequestion's answer | **Yes.** One optional "después de leer" field. Retrofitting it later is costly. |
| Body field for own text | No. `instructions` holds it; add it when a second unit has own text. |
| "Weeks later" | No. The title and description already say it. |
| Graded levels | No. The Sólida/Parcial/Superficial prose works. |

## The standard

**What is costly to repeat for about 55 outcomes:** errata collation per printing; original long exercises with five hints and numerically checked solutions; own theory texts; an eight-question oral guide; three criteria and several connections per activity.

**Every unit must have:**
1. Edition and sections with their verification state, and page or printing caveats.
2. Prerequisites that the route actually covers or names as assumed.
3. Per reading: one prequestion (answer not visible), up to three guiding questions, one closing task, a stopping point.
4. Essential and skippable parts, each with what is lost.
5. Known errata that affect understanding.
6. Delayed questions (2–4) with reference answers.
7. A short oral guide (4–5 questions) using only required material, with at least one unseen case.
8. "Verified" only where the cited source supports the claim; judgements labelled.
9. An independent academic check.

**Optional in a simpler unit:** exercises (0–1; up to three in key units), own theory text, historical or experimental notes, supplementary papers, connections, difficulty and understanding criteria.

Numerical checks should be kept in the repo or described as unreproducible. Their scripts were disposable, so "verified" currently rests on a note.

## Language

The voseo is natural and the tone warm without flattery. These are preferences, except the first:

| Actual | Reemplazo |
|---|---|
| «Un aro que rueda derecho por una pendiente, ¿de qué lado cae?» | «¿Y un aro que baja rodando derecho por una pendiente: en cuál de los dos casos lo ponés?» |
| «Es la única que esta unidad te pide saber de memoria, porque todo lo demás son variaciones suyas.» | «Si vas a retener una sola deducción, que sea esta: casi todo lo demás son variaciones suyas.» |
| «No la saltees: ubicar el error obliga a precisar qué es una variación…» | «Vale la pena: ubicar el error obliga a precisar qué es una variación…» |
| «También es el borde de lo que se puede decir con coordenadas» | «También marca hasta dónde se llega mirando coordenadas» |
| «una simetría que no deja quieto al lagrangiano» | «una simetría que cambia el lagrangiano» |
| «Que $I$ sea constante dice que $x = x_0 + (p/m)\,t$.» | «Que $I$ sea constante significa que $x = x_0 + (p/m)\,t$.» |
| «cómo suena una respuesta sólida» | «cómo es una respuesta sólida» |

## Not checked

- The physics and mathematics line by line.
- The books themselves: section contents, page numbers, footnotes and the claimed (2.30) sign slip.
- Flannery's full text and the Dover pagination.
- The numerical checks.
- I did not read the whole brief; I read §§11, 12, 28, 29, 33, 34, L2 and L3.
