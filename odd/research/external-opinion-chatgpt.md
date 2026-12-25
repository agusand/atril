# Second opinion: ChatGPT Deep Research

Brought by the developer on 2026-12-25, in answer to a prompt of ours. Kept as it came, except for the marks of its citations, whose addresses did not come with the text. Nothing in it is checked here; see `external-opinion-chatgpt-check.md`.

---

# Una carrera de Física autodidacta, exigente y sostenible

## Qué tomé como evidencia y qué no

La recomendación que sigue está construida con dos capas distintas. Para decidir **qué contenidos forman realmente un grado de Física y en qué orden aparecen**, comparé planes y catálogos oficiales de seis instituciones: Instituto Balseiro, UBA, MIT, Cambridge, Berkeley y Caltech. Para decidir **qué leer y qué problemas resolver**, usé preferentemente páginas docentes oficiales, MIT OpenCourseWare y apuntes legalmente accesibles de Cambridge. No estoy extrapolando contenidos de un capítulo a partir de su título cuando doy una referencia precisa: las referencias precisas de capítulos y problemas que aparecen abajo son las que pude comprobar en índices, calendarios docentes, PDFs o páginas HTML efectivamente accesibles.

Hay una limitación importante con tus propios libros: no indicaste las ediciones de Apostol, Marsden–Tromba, Simmons, Zill–Shanahan, King, Halliday–Resnick–Krane, Alonso–Finn ni Zemansky. **No voy a asignar números de capítulo a esos ejemplares sin verificar la edición**, porque ésa es precisamente una de las maneras en que se fabrican referencias falsas. Sí los ubico por tema en el plan. En particular, MIT usa explícitamente material de *Heat and Thermodynamics* de Zemansky & Dittman en 8.044, pero eso no basta para asegurar que la numeración coincida con tu Zemansky.

Con *The Feynman Lectures on Physics, vol. I* la situación es mejor. Consulté el índice oficial de Caltech y, además, texto de los capítulos 10, 23, 47 y 50. Para los demás capítulos que recomiendo abajo —por ejemplo 8–9, 18–21, 24–25, 48–49 y 51— mi verificación es **sólo de índice oficial y subtítulos**, no afirmo haberlos leído en esta investigación. El sitio oficial de Caltech permite consultar legalmente el volumen.

También distinguí cuidadosamente plan vigente de material docente antiguo. El plan nuevo de Física de la UBA comenzó a aplicarse en el primer cuatrimestre de 2026; MIT OCW, en cambio, conserva cursos extraordinariamente útiles como 8.012 de 2008 y 8.09 de 2014. Los uso como **fuentes de problemas y secuencias**, no como prueba de cuál es el plan MIT de 2026.

En los PDFs de MIT que uso para referencias de problemas abrí el documento y lo inspeccioné visualmente; por ejemplo, los Problem Sets 1–6 de 8.012 y los primeros de 8.03. El PDF normativo del Balseiro fue accesible como texto extraído, pero el visor no logró renderizarlo durante esta investigación; por eso las afirmaciones sobre la estructura vigente del Balseiro están además contrastadas con la página HTML oficial de la institución.

## Qué enseñan realmente seis carreras publicadas

Las seis carreras convergen bastante más de lo que sus nombres de materias sugieren. El patrón común es: cálculo y álgebra lineal → mecánica/ondas/electromagnetismo introductorio → mecánica analítica/electrodinámica/termodinámica → cuántica y estadística → laboratorios y física moderna → especialización. La relatividad general y la teoría cuántica de campos suelen aparecer al final del grado o, con mayor frecuencia, en cursos de nivel graduate/Part III.

| Institución | Secuencia publicada relevante | Qué tomaría de ella para tu plan |
|---|---|---|
| **Instituto Balseiro** | Después del ciclo inicial cursado fuera del Instituto, aparecen Matemática I, Mecánica, Cómputo y Física Experimental I; luego Matemática II, Electromagnetismo, Termodinámica y Experimental II; después Mecánica Cuántica y Mecánica Estadística, con laboratorios y electivas avanzadas. El programa descriptivo de Electromagnetismo llega a radiación, medios, ondas y formulación covariante; Cuántica incluye espín, momento angular, átomo de hidrógeno y aproximaciones; Estadística incluye ensambles, MB/FD/BE y transiciones de fase. | No separar “matemática” durante años de la física: aprenderla justo antes de usarla. Introducir mecánica analítica relativamente pronto y sostener trabajo experimental/computacional. |
| **UBA** | El plan vigente desde 2026 organiza Física 1–4 junto con Análisis 1–3 y Matemática Aplicada 1–2; luego Mecánica Clásica, Electrodinámica, Mecánica Cuántica y Mecánica Estadística, más laboratorios y electivas. La trayectoria sugerida ubica Mecánica Clásica antes de Electrodinámica, y Cuántica/Estadística después. | Es probablemente el modelo argentino más útil para ordenar tu secuencia completa. |
| **MIT** | El catálogo actual conserva una cadena desde física introductoria hacia 8.03 Waves, cursos avanzados de E&M y Quantum; 8.012 es la versión rigurosa de mecánica inicial y 8.09 una segunda mecánica analítica. MIT 8.962 exige ya E&M, EDO, álgebra lineal, acción/Lagrangianos y Green functions; 8.323 QFT presupone mecánica cuántica graduate. | Excelente fuente para el criterio de dificultad y, sobre todo, para problemas de nivel real con soluciones o material docente verificable. |
| **Cambridge** | En Part IA aparecen mecánica, ondas, campos, relatividad y física cuántica temprana; Part IB formaliza QM, E&M, termodinámica, óptica y mecánica analítica. Part III ofrece después cursos separados de QFT, Advanced QFT, Standard Model y General Relativity. | Confirma que ondas y relatividad especial conviene introducir antes de la teoría avanzada, y que QFT/GR pertenecen al extremo final del itinerario. |
| **Berkeley** | El upper division requerido incluye Physics 105 Analytic Mechanics, 110A Electromagnetism/Optics, 137A/B Quantum Mechanics, 112 Thermal/Statistical Physics y laboratorios. Physics 89 cubre complejo, álgebra lineal, EDO, Fourier, PDE y tensores; 105 incluye Lagrange/Hamilton, fuerzas centrales, cuerpos rígidos y modos normales. | Muy buena plantilla de la matemática mínima previa a las materias teóricas superiores. |
| **Caltech** | El programa requiere la serie avanzada Ph 106; el catálogo describe Ph 106a como mecánica de Lagrange/Hamilton, pequeñas oscilaciones, fuerzas centrales y cuerpo rígido; 106b pasa a electro/magnetostática; 106c a electrodinámica, ondas, radiación y relatividad especial. La cuántica avanzada aparece como Ph 125abc. | Es el modelo más claro de una sola columna vertebral teórica: mecánica analítica → E&M → electrodinámica/relatividad → cuántica avanzada. |

De estos seis programas sale una conclusión importante para tu caso: **una formación “completa en física” no puede ser exclusivamente lectura teórica**. Balseiro, UBA, MIT, Cambridge, Berkeley y Caltech incorporan laboratorio o trabajo experimental sustancial. Estudiando solo no podés reproducir un laboratorio universitario, pero sí deberías hacer, cada tanto, una medición real con análisis de incertidumbres, ajuste de datos y comparación entre modelo y experimento. Como programás, conviene además usar computación para los pocos casos donde aporta física —integración de órbitas, modos normales, PDE, Monte Carlo, diagonalización cuántica— y no convertir el itinerario en un curso de programación.

## La columna vertebral y las pocas compras que haría

No intentaría imitar cuatrimestres. Con unas horas semanales y un horizonte de años, conviene trabajar por **capas de dominio**: no pasar a la siguiente capa porque terminó una fecha, sino cuando puedas resolver uno o dos problemas que obliguen a combinar casi todo lo anterior.

La secuencia global que propondría es ésta:

| Etapa | Texto principal | Qué ya tenés / qué comprar | Orden verificable y problemas |
|---|---|---|---|
| Cálculo, álgebra y EDO inicial | **Apostol I–II**, más Simmons; incorporar álgebra lineal sistemática | Ya tenés Apostol y Simmons. Para álgebra lineal usar Strang/MIT 18.06, sin necesidad inmediata de comprar. | MIT 18.06 publica lecturas de Strang y problem sets; es suficiente para fijar matriz, espacio vectorial, autovalores, diagonalización y formas cuadráticas antes de normal modes/QM. |
| Mecánica newtoniana rigurosa | **Kleppner & Kolenkow, *An Introduction to Mechanics*** | Compra opcional. Para seguir *exactamente* MIT 8.012, las referencias de abajo corresponden a la edición McGraw-Hill **1973**, ISBN 9780070350489. No he verificado la correspondencia numérica con la 2.ª ed. | MIT 8.012 usa explícitamente K&K como texto principal y publica la secuencia Ch. 1, 2, 3–4, 5–6, 7–8, 9 y 11 con problem sets. |
| Oscilaciones y ondas | **Howard Georgi, *The Physics of Waves* (1992)** | **No compraría otro libro**: MIT ofrece legalmente el texto con permiso del autor. King queda como segundo texto impreso. | MIT 8.03 organiza oscilador → amortiguamiento → forzado → modos normales → continuo → ondas viajeras → sonido/EM → dispersión → Fourier → 2D/3D → polarización/interferencia/difracción. |
| Mecánica analítica | **Goldstein, Poole & Safko, *Classical Mechanics*, 3.ª ed.** | **Compra recomendable**, pero sólo cuando llegues acá. | UBA lo declara texto de su curso; MIT 8.09 publica secciones exactas y problem sets. |
| Electromagnetismo | **Griffiths, *Introduction to Electrodynamics*, 3.ª ed.** como libro de trabajo; Tong como apoyo gratuito | **Compra recomendable**; Halliday/Alonso sirven como primera pasada, no como texto final. | MIT 8.07 exige Griffiths 3.ª ed. y publica la secuencia: electrostática → conductores/imágenes/separación → multipolos → magnetostática/materia → ondas → potenciales retardados → radiación. Tong ofrece además cuatro bloques gratuitos: electrostática, magnetostática, electrodinámica, E&M relativista, con problem sheets. |
| Termodinámica y estadística | **Zemansky que ya tenés** para termo + **Tong, Statistical Physics** para estadística | No compraría otro todavía. | Tong organiza fundamentos estadísticos → gases clásicos → gases cuánticos → termodinámica clásica → transiciones de fase, con example sheets. MIT 8.044 también asigna Zemansky & Dittman junto con Blundell. |
| Mecánica cuántica | **Shankar, *Principles of Quantum Mechanics*, 2.ª ed.**, si comprás uno; Tong/MIT para guía | Ésta sería mi tercera o cuarta compra importante. | MIT 8.05 combina Shankar 2.ª ed. con Griffiths 2.ª y publica secciones exactas; MIT 8.06 continúa con aproximaciones, scattering y estructura avanzada. Tong ofrece gratis una secuencia completa de 1D → formalismo → 3D, y material ulterior. |
| Matemática avanzada | Marsden–Tromba, Zill–Shanahan + Fourier/PDE/distribuciones cuando hagan falta | Ya tenés la mayor parte. | MIT 18.04 da una secuencia verificable de Cauchy, Laurent, residuos y conformes; 18.155 cubre Fourier, distribuciones, ecuaciones elípticas/hiperbólicas/parabólicas y soluciones fundamentales. |
| Relatividad general | **David Tong, General Relativity** primero; Carroll después si querés un libro físico | **No compraría Carroll de entrada**; MIT 8.962 lo usa, pero Tong es legal y suficiente para la primera vuelta. | Tong: geodésicas → geometría diferencial/curvatura → relatividad → ecuaciones de Einstein y aplicaciones; MIT 8.962 usa Carroll 2019 como texto obligatorio y publica problem sets. |
| Teoría cuántica de campos | **David Tong, QFT** como texto principal inicial; MIT 8.323 como segundo itinerario | No compraría Peskin & Schroeder hasta saber que querés una segunda pasada. | Tong publica notas y cuatro hojas de problemas; MIT 8.323 sigue campo clásico/Noether → escalar libre → propagadores → path integral → perturbación/Feynman → Dirac → Maxwell → QED → renormalización. |

Esto deja las compras realmente justificadas en **tres o cuatro**: K&K si conseguís la edición adecuada o querés el libro físico; Goldstein 3.ª; Griffiths E&M 3.ª; Shankar 2.ª. Carroll y Peskin & Schroeder pueden esperar. Georgi, Tong y gran parte del material MIT tienen acceso legal gratuito.

## Mecánica, oscilaciones y ondas: la secuencia detallada

### Mecánica: usaría Kleppner–Kolenkow como principal

Para tu perfil elegiría **Kleppner & Kolenkow antes que Feynman I, Halliday o Alonso–Finn como columna vertebral de mecánica**. La razón no es que sea “más avanzado” en abstracto, sino que MIT 8.012 lo usa como texto de una versión intensiva de mecánica para alumnos con buen nivel matemático y lo acompaña con problemas que fuerzan a modelar, no sólo sustituir números. MIT describe 8.012 como preparación especialmente buena para Waves y la mecánica avanzada posterior.

Hay que ser extremadamente preciso con la edición: los números de problemas que siguen están comprobados contra **Kleppner & Kolenkow, *An Introduction to Mechanics*, McGraw-Hill, 1973**, que es la edición indicada por MIT 8.012. Existe una edición posterior, pero **no verifiqué que conserve la numeración**, de modo que no trasladaría estos números a ella.

El recorrido que haría es:

| Después de leer | Qué consolidar | Problema real exigente |
|---|---|---|
| **K&K Ch. 1–2**, según la lectura oficial de 8.012 | Cinemática vectorial, leyes de Newton, formulación de fuerzas y restricciones | MIT 8.012 **Problem Set 2, Problem 11, “Bridge Building”**. En la misma hoja aparecen además K&K 2.1, 2.3, 2.5, 2.7, 2.9, 2.11, 2.12, 2.15, 2.17 y 2.24. No haría todos: elegiría 2.17 o 2.24 más Bridge Building. |
| **K&K Ch. 3–4** | Momento, choques/sistemas de partículas, energía y potencial | MIT 8.012 **PS4, Problem 9, “Super-Astro-Blaster”**; como problema del libro, K&K **3.20** es uno de los asignados oficialmente en esa hoja. |
| **K&K Ch. 4**, segunda pasada | Energía como herramienta estructural, no sólo conservación mecánica | MIT 8.012 **PS5, Problem 10, “Solar Energy”**; el mismo set asigna K&K 4.4, 4.5, 4.7, 4.8, 4.9, 4.10, 4.13, 4.20 y 4.28. Elegiría **4.28 + Solar Energy**. |
| **K&K Ch. 5–6** según MIT | Oscilaciones/rotación en la secuencia del curso | MIT 8.012 **PS6**, problema elaborado del **cilindro colgante**, más K&K **6.6**. La hoja oficial asigna 5.4, 5.7, 6.1, 6.2, 6.4 y 6.6. |
| **K&K Ch. 7–8** | Cuerpo rígido y marcos acelerados/rotantes | Aquí seguiría los PS posteriores de 8.012 como unidad completa; no doy un número interno porque no inspeccioné sus PDFs con el mismo nivel de detalle y prefiero una referencia menos granular antes que inventar una. El calendario oficial ubica esos capítulos en este punto. |
| **K&K Ch. 9** | Fuerza central y problema de Kepler | El calendario de 8.012 sitúa explícitamente Ch. 9 en el bloque de central force/Kepler. Usaría el problem set correspondiente completo como examen integrador; nuevamente, no afirmo un número interno que no verifiqué. |
| **K&K Ch. 11** | Relatividad especial en lenguaje mecánico | MIT 8.012 lo coloca al final del curso. Después de esto ya podés leer con mucho más provecho los capítulos relativistas de Feynman. |

Para alguien que prefiere **pocos problemas grandes**, la clave es justamente no resolver veinte ejercicios por capítulo. Yo usaría los problem sets de MIT como banco de evaluación y escogería uno o dos problemas que requieran una página o más de razonamiento. Los PS1–PS6 contienen además problemas creados por el curso, no solamente ejercicios del libro, y por eso son mejores como “examen de dominio” que una lista mecánica.

### Qué papel le daría a Feynman I

**Feynman I no sería el texto principal de mecánica.** Lo usaría como segunda voz conceptual, inmediatamente después de haber hecho la formulación más disciplinada en K&K. Su extraordinaria virtud para este itinerario es obligarte a volver sobre una teoría que ya sabés calcular y preguntarte qué significa; su desventaja como columna vertebral autodidacta es que no está construido como un curso graduado de resolución de problemas. Esa elección es una recomendación pedagógica mía, apoyada por el hecho de que los cursos MIT que sí estructuran el entrenamiento mecánico usan K&K/Goldstein y problem sets explícitos.

El orden que le daría es preciso:

| Momento del curso principal | Feynman I |
|---|---|
| Después de K&K 1–2 | **Ch. 8 “Motion”, Ch. 9 “Newton’s Laws of Dynamics” y Ch. 10 “Conservation of Momentum”**. De 8 y 9 verifiqué sólo índice/subsecciones; del 10 consulté directamente el texto oficial. |
| Después del bloque de momento/energía | **Ch. 4 “Conservation of Energy”** y nueva lectura de Ch. 10. Para Ch. 4 mi verificación es sólo del índice oficial. |
| Después de rotación/cuerpo rígido | **Ch. 18–20**: rotación en dos dimensiones, centro de masa/momento de inercia, rotación espacial y giroscopio. Verificación: índice oficial, no lectura completa durante esta investigación. |
| Antes y durante ondas | **Ch. 21–25**: oscilador armónico, álgebra/complex numbers, resonancia, transitorios y sistemas lineales. Consulté directamente Ch. 23; los demás sólo el índice. |
| Después del bloque relativista de K&K | **Ch. 16–17**, energía/momento relativistas y espacio-tiempo. Verificación: índice oficial. |
| Durante ondas continuas | **Ch. 47–51**. Consulté directamente 47, sobre sonido/ecuación de ondas, y 50, sobre armónicos/modos/Fourier; 48, 49 y 51 están verificados sólo por índice. |

Eso aprovecha a Feynman de la mejor manera: **después de tener algo contra lo cual discutir con él**.

### Oscilaciones y ondas: Georgi como principal; King como acompañante

No compraría otro libro de ondas. Adoptaría **Howard Georgi, *The Physics of Waves*, Benjamin Cummings, 1992**, porque MIT 8.03 lo usa como texto requerido y lo ofrece legalmente desde el curso con autorización. King, que ya tenés, quedaría al lado como segundo tratamiento en papel; no asigno números de capítulo de King porque no pude verificar tu edición.

La progresión de 8.03 es particularmente buena para vos porque no empieza con “ondas” como fenómeno aislado: construye desde osciladores, damping, forcing y normal modes hasta sistemas continuos y Fourier. El calendario oficial sigue periodic motion → damped oscillator → driven oscillator/resonance → coupled oscillators/normal modes → symmetries/infinite systems → wave equation/standing waves/Fourier → traveling waves → sound → Maxwell waves → dispersion/group velocity → Fourier transform → ondas 2D/3D → polarización → interferencia → difracción.

Dos puntos de anclaje de capítulos están explícitamente documentados en el material de MIT: alrededor de la transición a sistemas infinitos se leen **Georgi Ch. 4 y Ch. 5 hasta §5.2**; para traveling waves se usa **Ch. 6 desde §6.2, Ch. 7 y Ch. 8 hasta §8.2**. No completo huecos de numeración que el calendario consultado no explicitó.

Los problemas que elegiría son pocos y duros:

| Después de | Problema verificable |
|---|---|
| Oscilador armónico y aproximación de pequeñas oscilaciones | MIT 8.03 **PS1, Problem 1.4**, pequeñas oscilaciones alrededor de posiciones de equilibrio, y **Problem 1.5**, péndulo exacto y aproximación de ángulo pequeño. |
| Amortiguamiento y forzado | MIT 8.03 **PS2, Problem 2.2**, oscilador cristalino forzado con amplitud/aislamiento/damping, o **Problem 2.4**, masa amortiguada y forzada. Son mucho mejores pruebas de comprensión que veinte cálculos de amplitud. |
| Dos grados de libertad y modos normales | MIT 8.03 **PS2, Problem 2.5**, sistema de dos masas y tres resortes. |
| Georgi Ch. 4 y Ch. 5 hasta §5.2 | Pasar al problem set del bloque de simetrías/sistemas infinitos de 8.03. La asociación de lectura está verificada; no doy un número interno del problema porque no inspeccioné ese PDF individual. |
| Georgi Ch. 6 §6.2–fin, Ch. 7, Ch. 8 hasta §8.2 | Entrar en el bloque traveling waves/sound y luego Maxwell waves del calendario 8.03. |

Después de esto, Feynman I 47–50 tiene mucho más valor: el capítulo 47 presenta directamente la ecuación de ondas en el contexto del sonido, y el 50 vuelve sobre armónicos, modos de cuerda y series de Fourier.

## Del electromagnetismo a cuántica y estadística

A partir de acá haría cada materia una sola vez “en serio”, en lugar de acumular textos introductorios.

**Mecánica analítica.** El principal sería *Classical Mechanics*, Goldstein–Poole–Safko, **3.ª ed.** La elección tiene una base especialmente sólida para un estudiante argentino: la cátedra de Mecánica Clásica de la UBA dice explícitamente que Goldstein será usado como texto del curso, mientras MIT 8.09 publica una secuencia detallada por secciones. MIT empieza con §§2.1–2.3, 2.6–2.7 y material del Ch. 8 para variacionales/simetrías; luego restricciones; cuerpo rígido en Chs. 4–5; pequeñas oscilaciones en Ch. 6 §§6.1–6.4; transformaciones canónicas en Ch. 9 §§9.1–9.7; Hamilton–Jacobi/action-angle en Ch. 10 §§10.1–10.6 y 10.8; perturbación en Ch. 12 §§12.1–12.3; sistemas continuos en §13.1.

Las guías de UBA son una alternativa excelente y en castellano: la secuencia publicada es coordenadas generalizadas/Lagrange → principios variacionales/simetrías → fuerzas centrales/scattering → pequeñas oscilaciones → cuerpo rígido → Hamilton/canónicas → Hamilton–Jacobi/action-angle → cinemática relativista. MIT 8.09 ofrece además PS2 de constraints/Lagrange multipliers, PS3 de rigid bodies/rotating frames, PS4 de symmetric top/oscillations, PS5–6 de canonical/HJ/action-angle y PS7–10 de perturbación, fluidos y caos.

**Electromagnetismo.** Haría primero una pasada rápida con Halliday–Resnick–Krane II o Alonso–Finn II para recuperar circuitos/campos, y después un curso completo con **Griffiths, *Introduction to Electrodynamics*, 3.ª ed. (1998)**, porque ésa es exactamente la edición requerida por MIT 8.07. No doy números de capítulos de Griffiths que no aparecen en la fuente de MIT que consulté; en cambio, sí está verificado el orden docente: vector analysis → electrostatics → conductors → images/separation → spherical coordinates/harmonics → multipoles → magnetic dipoles/matter → electromagnetic waves → potentials and fields → radiation. MIT publica diez problem sets.

Como complemento legal, los apuntes de Tong tienen un índice completamente visible: **1 Electrostatics; 2 Magnetostatics; 3 Electrodynamics; 4 Electromagnetism and Relativity**, y tres problem sheets —Electric Fields, Magnetic Fields, Electromagnetic Waves and Relativity—. Eso además prepara exactamente la forma covariante que necesitarás en QFT.

**Termodinámica y mecánica estadística.** Conservaría Zemansky para termodinámica fenomenológica y pasaría luego a las notas de Tong como texto principal de statistical mechanics: **1 Fundamentals of Statistical Mechanics → 2 Classical Gases → 3 Quantum Gases → 4 Classical Thermodynamics → 5 Phase Transitions**. No es una deducción de títulos: las páginas HTML están disponibles y consulté contenido de cada bloque; por ejemplo el primero desarrolla la construcción estadística, el tercero gases cuánticos, y el quinto mean field/Ising/transiciones.

Para problemas integradores usaría sus Example Sheets. Por ejemplo, **Statistical Physics Example Sheet 2** contiene equilibrio de ionización, segundo coeficiente virial, gases en trampas cuadráticas y black-body radiation; **Example Sheet 3** incluye Bose condensation y gases fermiónicos. Son exactamente el tipo de problemas largos que encajan con tu preferencia.

**Mecánica cuántica.** Después de álgebra lineal, EDO, Fourier y una primera exposición a ondas, usaría Shankar 2.ª ed. como libro comprado y MIT/Tong para marcar el ritmo. MIT 8.04 comienza por conceptos básicos y estados estacionarios 1D, oscilador y tunneling, y después scattering, angular momentum, 3D central potentials e hidrógeno. MIT 8.05 ya asigna, por ejemplo, **Shankar §§5.2, 5.3, 5.6** junto con **Griffiths §§2.1, 2.2, 2.5, 2.6** en la primera semana; posteriormente usa Griffiths §7.1, Ch. 3, §3.5 y Shankar Ch. 9, entre otros.

Tong ofrece una ruta legal y más compacta que empieza **1 Introduction → 2 Quantum Particle in One Dimension → 3 Formalism of Quantum Mechanics → 4 Quantum Particle in Three Dimensions**; el índice detallado visible incluye operadores/Hilbert space, spectral decomposition, Fourier transform, tensor products, angular momentum, spherical harmonics e hidrógeno.

Una vez completada la primera cuántica, seguiría los problem sets de MIT 8.05 y 8.06 en vez de buscar otro manual introductorio. 8.06 lleva a perturbación, estructura fina, partículas idénticas y scattering, y utiliza una edición moderna de Griffiths & Schroeter junto con Shankar como referencia.

Para una formación realmente amplia añadiría luego, sin convertirlos en prerequisitos de QFT, una pasada por **estado sólido/condensed matter, física atómica y nuclear/partículas**. Esto no es adorno: Balseiro, UBA, Berkeley y Cambridge incluyen esas direcciones en el tramo superior o electivo de sus carreras.

## Matemática, relatividad general y teoría de campos

La matemática debería crecer junto con la física. No haría primero cinco años de matemática “por las dudas”.

**Cálculo y análisis vectorial.** Apostol I–II más Marsden–Tromba son suficientes como columna vertebral inicial. Como no sé qué edición poseés, no doy numeración de capítulos. El objetivo antes de E&M y mecánica analítica es dominar derivadas/integrales de varias variables, integrales de línea y superficie, cambio de variables, grad/div/curl y los teoremas integrales. El Balseiro exige precisamente cálculo diferencial e integral de una y varias variables, álgebra lineal, análisis vectorial, geometría analítica y probabilidad para el ingreso a su ciclo superior.

**Álgebra lineal.** No la dejaría implícita dentro del cálculo. MIT 18.06, con Strang, ofrece una secuencia y problem sets suficientes para trabajar sistemas lineales, subespacios, ortogonalidad, determinantes, autovalores/autovectores, diagonalización y matrices simétricas antes de normal modes y QM.

**EDO, Fourier y complejo.** Simmons cubre la parte de EDO; Zill–Shanahan puede ser tu texto de complejo, pero otra vez no asigno capítulos sin edición. Como lista de control, MIT 18.04 publica el orden complejo algebra/plane → analytic functions → Cauchy theorem/formula → harmonic functions → Taylor/Laurent → residues → definite integrals → conformal mapping, con nueve problem sets y soluciones.

**PDE y distribuciones.** No necesitás análisis funcional completo para comenzar E&M o QM. Sí conviene, antes de QFT/GR avanzada, aprender ecuaciones de Laplace, Poisson, wave y diffusion; separación de variables; Green functions; Fourier transform; delta/distribuciones. MIT 18.155 es una referencia excelente para ver hasta dónde puede llegar esta preparación: fundamental solutions de ecuaciones elípticas, hiperbólicas y parabólicas, characteristics, distributions, Fourier y homogeneous distributions. Es más de lo que necesitás al principio; usaría sólo las partes pertinentes.

**Cálculo variacional, tensores y geometría diferencial.** El puente ideal es mecánica analítica. Tong *Classical Dynamics* cubre Lagrangiano, least action, constraints, Noether, small oscillations, cuerpo rígido y luego Hamilton, Poisson brackets, canonical transformations, action-angle y Hamilton–Jacobi, con cuatro problem sheets legales. Esto es también una preparación directa para QFT.

### Relatividad general

No pondría GR antes de dominar relatividad especial, Lagrangianos, álgebra lineal y E&M. MIT 8.962 exige explícitamente EDO, álgebra lineal y electrodinámica y presupone familiaridad con Lagrangianos/action, Green functions y herramientas numéricas; usa **Sean Carroll, *Spacetime and Geometry*, Cambridge UP, edición 2019** como texto requerido.

Para vos empezaría, sin comprar nada, por **David Tong, General Relativity**. La secuencia observable en el material es geodesics → maquinaria geométrica/curvatura → relatividad general propiamente dicha → Einstein equations y aplicaciones. La sección 4, por ejemplo, desarrolla la Einstein–Hilbert action y llega a las ecuaciones de Einstein acopladas a materia; no estoy infiriendo eso de un encabezado, consulté la página.

Como examen tras la geometría inicial usaría **Tong, General Relativity, Example Sheet 1, Problems 2–4**: tensores como mapas lineales, Hessiano en un punto crítico y transformación del determinante de la métrica. Después del bloque de acción y ecuaciones de Einstein, **Example Sheet 3, Problem 2** pide derivar las ecuaciones de una teoría de Brans–Dicke a partir de la acción; es un excelente problema integrador porque combina variación, tensor energía-momento y geometría.

Carroll sería una **compra tardía opcional**, no necesaria para arrancar. Si la GR te atrapa, entonces sí: MIT 8.962 lo adopta como libro principal y sus problem sets dan una segunda pasada más extensa.

### Teoría clásica de campos y QFT

La preparación física mínima para QFT no es “haber visto cuántica alguna vez”. El propio curso de Tong comienza su documento de prerequisites recordando mecánica Lagrangiana/Hamiltoniana y Noether; MIT 8.323 presupone mecánica cuántica graduate.

El texto principal inicial que elegiría es **David Tong, *Lectures on Quantum Field Theory***. Está legalmente disponible, es un curso de nivel Part III/primer posgrado y publica tanto las notas como cuatro hojas de problemas. Su primer bloque es **1 Classical Field Theory** —Lagrangian field theory, Lorentz invariance, Noether, Hamiltonian field theory—; luego **2 Canonical Quantization**, con Klein–Gordon, campo escalar libre, vacuum, partículas, campo escalar complejo, causality y propagators; siguen interacción/scattering, Dirac y gauge fields en los bloques posteriores.

El orden de trabajo sería: **Tong §1 completo → Problem Sheet 1 “Classical Field Theory”; §2 → Problem Sheet 2 “Quantizing the Scalar Field”; bloque de Dirac → Problem Sheet 3; perturbación/scattering → Problem Sheet 4 “Scattering Amplitudes”**. Esas hojas existen y están enlazadas desde la página oficial de Cambridge; no doy números internos de preguntas porque en esta investigación no inspeccioné individualmente esos cuatro PDFs.

Como segunda estructura, MIT 8.323 ofrece una secuencia excelente y explícita: classical fields/locality → symmetries and Noether → canonical free scalar → complex scalar → propagators → interacting theory/S-matrix → path integral en QM y QFT → correlation functions → perturbation/Feynman diagrams → Dirac field → chiral/Majorana → discrete symmetries → fermion path integral → Maxwell quantization → QED → cross sections/decays → elementary QED → renormalization. Los problem sets se distribuyen a lo largo de ese calendario y la nota del curso depende enteramente del homework, lo que muestra cuánto peso da el curso a resolver problemas.

MIT 8.323 requiere **Peskin & Schroeder (1995)** y **Weinberg, vol. 1 (2005)**, pero yo **no los compraría al principio**. Primero terminaría Tong y los problem sets. Si después querés una segunda vuelta orientada a cálculo perturbativo, Peskin & Schroeder pasa a ser una compra razonable; Weinberg es mejor como una reconstrucción conceptual posterior que como primer libro. MIT también lista otras referencias modernas y legales/parcialmente accesibles, incluida la obra de Srednicki.

La transición de estadística a teoría de campos también merece una rama opcional: **Tong, Statistical Field Theory** introduce Ising, Landau mean field, universality, Landau–Ginzburg, path integral, correlation functions y renormalisation group, y está explícitamente pensado como curso de nivel Part III. Es una forma particularmente buena de entender por qué el lenguaje de campos y del grupo de renormalización aparece en lugares que no son partículas elementales.

El itinerario completo queda entonces conceptualmente cerrado: Newton/Lagrange/Hamilton → modos y campos clásicos → Maxwell y relatividad especial → cuántica → estadística → geometría/GR por un lado y cuantización de campos/QFT por el otro. Esa arquitectura no es una reconstrucción caprichosa: es la intersección visible entre Balseiro, UBA, MIT, Cambridge, Berkeley y Caltech, con los dos extremos avanzados verificados además en MIT 8.962/8.323 y Cambridge Part III.

## Programa recomendado, condensado y con criterio de salida

La siguiente tabla es la versión que aprobaría como “plan de carrera” para este caso. La columna “salida” importa más que un número de semanas: no pasaría de materia hasta poder resolver algo de ese nivel sin mirar una solución.

| Orden | Materia | Principal | Lectura/orden verificable | Guía de problemas / criterio de salida |
|---|---|---|---|---|
| A | Cálculo I–II | Apostol I–II | Tu edición; numeración no verificada | Problemas largos del propio Apostol + aplicaciones físicas |
| B | Álgebra lineal | Strang / MIT 18.06 | Secuencia MIT | Problem sets 18.06. |
| C | Mecánica I | K&K 1973 | Ch. 1–4, 5–6, 7–8, 9, 11 según MIT 8.012 | MIT 8.012 PS1–PS10; hitos exactos PS2 #11, PS4 #9, PS5 #10, PS6 cylinder. |
| D | Oscilaciones/ondas | Georgi 1992 | 8.03: oscillator → coupled modes → continuum → traveling waves → sound/EM → dispersion/Fourier → interference/diffraction | 8.03 PS1 #1.4/#1.5; PS2 #2.2/#2.4/#2.5. |
| E | Cálculo vectorial + EDO | Marsden–Tromba + Simmons | Tu edición; numeración no verificada | Resolver separaciones, eigenvalue ODE y Green-function básicos antes de E&M |
| F | Mecánica analítica | Goldstein 3.ª | §§2.1–2.3, 2.6–2.7 → Chs. 4–6 → Ch. 9 → Ch. 10 → Ch. 12 → §13.1 según MIT 8.09 | Guías UBA + MIT 8.09 PS2–PS10. |
| G | Electromagnetismo | Griffiths 3.ª + Tong | Orden MIT 8.07; Tong 1–4 | MIT 8.07 PS1–10 + Tong sheets 1–3. |
| H | Termodinámica/estadística | Zemansky + Tong | Tong 1 → 2 → 3 → 4 → 5 | Tong Example Sheets 1–3; usar Sheet 2/3 como integradores. |
| I | Complejo/Fourier/PDE | Zill–Shanahan + MIT 18.04/18.155 | Cauchy → Laurent/residuos → conformes; luego Fourier/distribuciones/PDE | MIT 18.04 PS1–9; 18.155 selectivo. |
| J | Cuántica I–II | Shankar 2.ª + Tong/MIT | 1D → formalismo/Hilbert → oscillator → angular momentum/3D/hydrogen → perturbation/scattering | MIT 8.05/8.06 problem sets. |
| K | Física moderna amplia | Cursos/electivas: solid state, atomic, nuclear/particles | Después de QM/Stat | Una materia de cada familia basta para amplitud de grado. |
| L | Relatividad general | Tong; Carroll 2019 opcional | geodesics → differential geometry/curvature → Einstein equations/applications | Tong Sheet 1 #2–4; Sheet 3 #2; luego MIT 8.962 psets. |
| M | Teoría clásica de campos | Tong QFT §1 | Lagrangian fields → Lorentz → Noether → Hamiltonian fields | Tong QFT Sheet 1. |
| N | QFT | Tong → MIT 8.323 | scalar → propagators → path integral → interactions → Dirac → gauge/Maxwell → QED → renormalization | Tong Sheets 2–4 + MIT 8.323 homework. |

Si tuviera que reducir todo el informe a una decisión editorial, sería ésta: **Kleppner–Kolenkow para aprender a hacer mecánica; Georgi para aprender a pensar ondas; Feynman I para volver a pensar lo que ya sabés calcular; Goldstein para convertir mecánica en estructura; Griffiths para E&M; Shankar para cuántica; Tong para el puente hacia estadística, GR y QFT.** Con eso, tus Apostol, Marsden–Tromba, Simmons, Zill–Shanahan, Halliday/Alonso y Zemansky dejan de ser una colección heterogénea y pasan a ocupar lugares concretos dentro de una carrera comparable, en contenidos y orden, con las seis carreras publicadas que servían de referencia.
