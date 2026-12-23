# Draft: split of the academic content into outcomes

Draft for backlog story 34. Nothing here is in the backlog yet: it needs the developer's explicit approval, after the model unit (story 33) shows whether the size of an outcome is right.

## Adjustments of the parent to the report below

The report did not see that the backlog already has a phase for the first stage and one for the final review. Reusing all of them, only two phases are new:

| Backlog phase | Becomes | Display order |
| --- | --- | --- |
| 7 Contenido 1: investigación y mapa completo | unchanged | 11 |
| 8 Contenido 2: primera etapa completa | F1 Volver a la física | 12 |
| 9 Contenido 3 (provisional) | F2 Del caos a la cuántica | 13 |
| 10 Contenido 4 (provisional) | F3 Luz, espaciotiempo y simetría | 14 |
| 11 Contenido 5 (provisional) | F4 Rigor y materia | 15 |
| 12 Contenido 6 (provisional) | F5 Geometría y cosmos | 16 |
| new | F6 Campos cuánticos y Modelo Estándar | 17 |
| 13 Contenido 7: carrera completa revisada | F7 Hacia las fronteras y revisión final | 18 |
| new | F8 Ramas e hilos | 19 |

- Stories 35 to 38 are cancelled as absorbed by E01a and E01b. Story 39 depends on E01a, E01b, 3 and 5. Story 40 depends on every trunk and destination outcome.
- The unit standard gains a short note, "qué experimento lo sostiene", so that finished stages need no second visit.

## Report

**Recommendation.** Use one outcome per stage, or per natural half of a stage, each joining readings, exercises, evaluations and independent review. Group them into phases that follow the route: 55 outcomes in 8 phases.

### 1. Outcome shape

**One outcome per stage or half, not one per kind of work.**
- The content format links exercises and evaluations to reading activities, so readings alone are not something finished to study.
- Separate kinds, as in stories 35–38, postpone usefulness until the last one closes, and review arrives too late to correct early work.
- L2 point 7 makes exercises and evaluations part of content construction.
- A stage can exist as planned, without `steps`, and be filled later under the same id (`packages/academic-content/README.md`, "Planned stages").

Halves follow boundaries in the stage tables. I judged size by the number of blocks and chapters, not by measurement. The model unit should calibrate it, and any outcome that proves too big should be split again.

### 2. Phases

| Phase | Stages | What the learner ends with | Priority |
|---|---|---|---|
| F1 **Volver a la física** | E01–E03 | Mechanics through Maxwell | alta |
| F2 **Del caos a la cuántica** | E04–E06 | Chaos, statistical mechanics, first quantum pass | alta |
| F3 **Luz, espaciotiempo y simetría** | E07–E10 | A complete education if they stop at E10 (decision 8) | media |
| F4 **Rigor y materia** | E11–E14 | Modern analysis, matter, renormalization group | media |
| F5 **Geometría y cosmos** | E15–E16 | Manifolds and advanced gravity | media |
| F6 **Campos cuánticos y Modelo Estándar** | E17–E20 | End of the trunk | media |
| F7 **Hacia las fronteras** | D1–D7 | Destinations and the whole-program review | baja |
| F8 **Ramas e hilos** | R1–R7, H1–H3 | Optional depth; can wait | baja |

### 3. Outcomes

**Standard second sentence of every success criterion** (append it when pasting; O00 and story 40 do not take it):

> Incluye pocos ejercicios con pistas y solución razonada verificada, una guía de evaluación oral y una revisión académica independiente con sus correcciones aplicadas, y lo no comprobado figura como tal.

**Prerequisites.** O00 needs story 33 approved (brief S5). Every other outcome needs story 33 and O00, and nothing else, except where noted. The learner's prerequisites between stages are written into the content; they do not block building it.

**Parallelism.** Different stages can be built in parallel. Build the two halves of one stage in sequence, because they share concepts and book files. The shared catalogue (works and concepts) is the one collision point between parallel writers.

#### F1 (alta)

| Id | Objetivo | Criterio |
|---|---|---|
| O00 | Quiero ver mi carrera completa desde el principio. | Puedo recorrer todas las etapas, destinos, ramas e hilos, con propósito, libros, prerrequisitos y estado de elaboración. |
| E01a | Quiero retomar la mecánica y el cálculo desde donde estoy. | Puedo estudiar Feynman I (mecánica) y el repaso de Apostol I de principio a fin, con las prácticas para comprender leyendo. |
| E01b | Quiero entender oscilaciones y ondas con ecuaciones diferenciales. | Puedo estudiar Simmons y King de principio a fin. |
| E02a | Quiero reformular la mecánica con principios variacionales. | Puedo llegar de Newton a los modos normales y el cuerpo rígido, con su matemática y los diagnósticos opcionales. |
| E02b | Quiero entender la mecánica hamiltoniana. | Puedo llegar hasta Hamilton–Jacobi y acción-ángulo. |
| E03a | Quiero pensar con campos y potenciales. | Puedo estudiar teoremas integrales, electrostática y series de Fourier. |
| E03b | Quiero llegar a Maxwell y a las funciones de Green. | Puedo estudiar desde los medios hasta Maxwell, las distribuciones y la transformada de Fourier. |

#### F2 (alta)

| Id | Objetivo | Criterio |
|---|---|---|
| E04a | Quiero entender el orden y el caos. | Puedo estudiar dinámica no lineal, caos y perturbaciones. |
| E04b | Quiero demostrar lo que vi sobre sistemas dinámicos. | Puedo estudiar topología, espacios de funciones, existencia y unicidad. |
| E05a | Quiero entender la termodinámica y la probabilidad. | Puedo estudiar desde la teoría cinética intuitiva hasta las cadenas de Markov. |
| E05b | Quiero conectar lo microscópico con lo macroscópico y leer datos. | Puedo estudiar los ensambles clásicos y la inferencia estadística. |
| E06a | Quiero empezar la cuántica con su álgebra lineal. | Puedo estudiar el álgebra lineal abstracta y la cuántica hasta varias partículas. |
| E06b | Quiero entender espín, estadística cuántica y sus interpretaciones. | Puedo completar la primera pasada, distinguiendo resultado experimental de interpretación. |

#### F3 (media)

| Id | Objetivo | Criterio |
|---|---|---|
| E07a | Quiero dominar el electromagnetismo en medios y ondas. | Puedo estudiar funciones especiales, variable compleja y Zangwill 1–19. |
| E07b | Quiero seguir la luz hasta la coherencia. | Puedo estudiar óptica geométrica, polarización, difracción y coherencia. |
| E08a | Quiero entender la relatividad y la radiación. | Puedo estudiar la formulación covariante y de dónde sale la radiación. |
| E08b | Quiero unir campos clásicos y cuántica. | Puedo estudiar el principio variacional de campos y cerrar Shankar hasta Dirac. |
| E09 | Quiero entender la gravedad como geometría. | Puedo estudiar relatividad general y el universo observado. |
| E10a | Quiero entender las simetrías como matemática. | Puedo estudiar grupos, representaciones y grupos de Lie. |
| E10b | Quiero volver a la cuántica con más madurez. | Puedo estudiar simetrías, dispersión, átomos e información cuántica. |

#### F4 (media)

| Id | Objetivo | Criterio |
|---|---|---|
| E11a | Quiero construir la medida y los espacios de Hilbert. | Puedo estudiar variable compleja y análisis moderno con demostraciones. |
| E11b | Quiero entender la matemática rigurosa de la cuántica. | Puedo estudiar teoría espectral y distribuciones. |
| E12 | Quiero entender fluidos, plasmas e irreversibilidad. | Puedo estudiar los medios continuos y los procesos fuera del equilibrio. |
| E13 | Quiero conocer la materia real. | Puedo estudiar sólidos, moléculas y núcleos. |
| E14a | Quiero entender el grupo de renormalización. | Puedo estudiar transiciones, escala y universalidad. |
| E14b | Quiero entender los fenómenos colectivos con campos. | Puedo estudiar muchos cuerpos, magnetismo, topología y superconductividad. |

#### F5 (media)

| Id | Objetivo | Criterio |
|---|---|---|
| E15a | Quiero entender variedades y formas. | Puedo estudiar topología y variedades diferenciables hasta de Rham. |
| E15b | Quiero entender curvatura y mecánica geométrica. | Puedo estudiar geometría riemanniana y simpléctica. |
| E16a | Quiero entender estrellas y ondas gravitacionales. | Puedo estudiar ambas, con lecturas actuales fechadas. |
| E16b | Quiero entender la historia del universo. | Puedo estudiar cosmología, distinguiendo lo establecido de la hipótesis. |
| E16c | Quiero entender los resultados globales de la relatividad. | Puedo estudiar causalidad, singularidades y agujeros negros. |

#### F6 (media)

| Id | Objetivo | Criterio |
|---|---|---|
| E17a | Quiero calcular con campos cuánticos. | Puedo estudiar desde los campos hasta la electrodinámica cuántica. |
| E17b | Quiero entender la renormalización. | Puedo estudiar Schwartz, parte III. |
| E18a | Quiero entender las teorías gauge. | Puedo estudiar raíces y pesos, Yang–Mills, Higgs y cromodinámica. |
| E18b | Quiero ver la geometría y la evidencia del Modelo Estándar. | Puedo estudiar fibrados, teoría electrodébil, neutrinos y qué está medido. |
| E19a | Quiero saber por qué la teoría de campos tiene esa forma. | Puedo estudiar la selección de Weinberg I. |
| E19b | Quiero entender simetrías y teorías efectivas. | Puedo estudiar Weinberg II y Burgess. |
| E20 | Quiero entender los campos en espacios curvos. | Puedo estudiar hasta Unruh y Hawking, con su estado de evidencia. |

#### F7 (baja)

| Id | Objetivo | Criterio |
|---|---|---|
| D1 | Quiero estudiar teorías conformes. | Puedo estudiar el destino completo. |
| D2 | Quiero entender la supersimetría. | Puedo estudiarla sabiendo que es una hipótesis. |
| D3 | Quiero estudiar cuerdas y D-branas. | Puedo estudiar el destino, con su anticipo optativo. |
| D4 | Quiero entender supergravedad y compactificación. | Puedo estudiar su matemática y su física, en ese orden. |
| D5 | Quiero entender la holografía. | Puedo estudiarla distinguiendo conjetura de modelo. |
| D6 | Quiero comparar enfoques de gravedad cuántica. | Puedo estudiarlos sin que ninguno figure como el correcto. |
| D7 | Quiero pasar de los libros a la literatura actual. | Puedo elegir un tema con su fuente fechada y sé cómo renovarla cada año. |

#### F8 (baja)

| Id | Objetivo | Criterio |
|---|---|---|
| R1 | Quiero seguir con la materia cuántica. | Puedo estudiar la rama, con requisitos por bloque. |
| R2 | Quiero óptica e información cuánticas. | Puedo estudiar la rama completa. |
| R3 | Quiero materia blanda y sistemas complejos. | Puedo estudiar la rama completa. |
| R4 | Quiero matemática por placer. | Puedo elegir cualquiera de sus libros por separado. |
| R5 | Quiero más electrodinámica y óptica. | Puedo estudiar la rama completa. |
| R6 | Quiero profundizar gravitación y cosmología. | Puedo estudiar la rama completa. |
| R7 | Quiero campos no perturbativos y fenomenología. | Puedo estudiar la rama completa. |
| H1 | Quiero simular lo que leo. | Puedo hacer actividades optativas de cálculo ligadas a E04, E05 y E14. |
| H2 | Quiero saber qué experimento sostiene cada idea. | Puedo estudiar medición e incertidumbre con un texto elegido y notas por etapa. |
| H3 | Quiero entender la historia y el estatus de las teorías. | Puedo seguir el hilo desde las etapas donde aparece. |

R4 and R6 are loose collections and may need splitting when built.

### 4. Destinations, branches and threads

- **D1–D7** follow the trunk. Their content can be built in parallel with anything, but the priority is low. D6 does not depend on D1–D5 for the learner.
- **R1–R7** can all wait.
- **H4** (the reading practices) goes in E01a and becomes part of the standard, so it cannot wait.
- **H1–H3** can wait. The "qué experimento estableció esto" note should be added to the unit standard now, or every stage will need revisiting.

### 5. Meaning of "stage 1"

**E01 alone**, delivered as E01a and E01b. It is the map's own stage, it is where the learner is now, and it is small enough to test the standard on real study. Reading it as E01–E03 would repeat the size problem L2 asked to fix; F1 already expresses that larger goal.

### 6. Existing items

| Item | Action |
|---|---|
| Phase: classical physics | Rename to F1 |
| Phase: quantum physics and matter | Rename to F2 |
| Phase: gravitation and universe | Rename to F3 |
| Phase: high energies and frontiers | Rename to F6 |
| F4, F5, F7, F8 | Create |
| Story 33 | Keep. If the model unit is analytical mechanics, E02a extends it |
| Stories 35, 36, 37, 38 | Cancel as superseded by E01a and E01b. Do not reuse their ids for a different meaning |
| Story 39 | Keep in F1. It depends on E01a, E01b and the platform, and never blocks content |
| Story 40 | Keep, move to the end of F7, depending on all content outcomes. F8 is reviewed to whatever extent it is built |

### 7. Coverage check

| Map item | Outcome |
|---|---|
| E01–E08, E10, E11, E14, E15, E17–E19 | Halves "a" and "b" above |
| E09, E12, E13, E20 | One outcome each |
| E16 | Three: a = blocks 1–2 with GWTC-5.0 and Nicholl; b = block 3 with *Cosmological Parameters*; c = block 4 |
| D1–D7 | One each |
| R1–R7 | One each |
| H1, H2, H3 | One each |
| H4 | E01a |

Every stage, destination, branch and thread therefore appears once. O00 lists them all as planned entries but builds none.

**Block cuts** (block numbers from the stage tables):

| Stage | a | b |
|---|---|---|
| E01 | 1–2 | 3–4 |
| E02 | 1–6 | 7–8 |
| E03 | 1–3 | 4–6 |
| E04 | 1–2 | 3–4 |
| E05 | 1–3 | 4–5 |
| E06 | 1–3 | 4–6 |
| E07 | 1–4 | 5–6 |
| E08 | 1–3 | 4–7 |
| E10 | 1–2 | 3–5 |
| E11 | 1–2 | 3–5 |
| E14 | 1 | 2–4 |
| E15 | 1–3 | 4–6 |
| E17 | 1–2 | 3 |
| E18 | 1–2 | 3–5 |
| E19 | 1 | 2–3 |

**Exclusions,** as recorded in `docs/curriculum/physics-mathematics/coverage.md`: lattice field theory, axiomatic QFT, quantum integrability and amplitudes, algebraic geometry, an astroparticle block, biophysics, geophysics, accelerators, medical physics and device engineering. Second-look and reference books travel with their stage and get no outcome of their own. I did not re-check the topic-by-topic coverage table against brief §30.

### Uncertainties

- **Backlog:** I did not read it. I relied on your summary, so check the wording of stories 33 and 35–40 and whether the backlog tool can rename phases, order them and cancel stories.
- **Model unit:** its topic is not chosen (tasks T1 and T2 are open), so it may overlap one of these outcomes.
- **Unchecked chapters:** many chapter numbers are unverified, and the developer's editions are unknown (`open-questions.md`). Outcomes should close with that declared, not wait for it.
- **H2:** no text on measurement errors has been researched.
- **Size:** E15a, E17a, D4, R1 and R6 are the likeliest to need another split.
