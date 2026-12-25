# Notas del plan de lectura de la etapa 2

Para quien mantiene el plan. Quien estudia no necesita leer esto: [su documento es el plan](02-reading-plan.md).

## Estado

- **Escrito por una IA.** Otra IA recorrió el orden como quien estudia: [informe](../../../../odd/research/review-order-stages-2-3.md). Este plan ya tiene sus correcciones, y nadie leyó el resultado. Ninguna persona experta lo revisó.
- **Los nueve problemas están escritos,** el 25 de diciembre de 2026, con la forma de los de la etapa 1. La misma IA que los escribió controló las cuentas por dos caminos. Otra, que no los escribió, los resolvió a partir de los enunciados: [informe](../../../../odd/research/review-stage-2-problems.md). No encontró errores en los resultados principales; pidió corregir el 3 y el 5 antes de usarlos. **Las correcciones no las leyó nadie más.** [Qué falta leer](#los-problemas).
- **Dos IA hicieron de estudiantes** por el camino gratis y resolvieron los nueve, con sólo lo que enseñan las lecturas. [Qué necesita cada uno y quién lo enseña](#la-prueba-de-los-cierres), y [qué se cambió](#qué-se-hizo-con-los-dos-estudiantes). Lo corregido no lo leyó nadie más.
- **«Lo que tenés que saber al terminar»** (S24) parte de la propuesta del informe, con las reglas de [`content/README.md`](../../../../content/README.md#what-one-must-know-at-the-end). Otra IA los leyó: [qué se corrigió](#qué-se-hizo-con-la-revisión-del-contenido).
- **El orden es criterio propio.** Se armó con los índices, lo que ya decía E02 y conocimiento general. Los libros en papel no se releyeron; los tres gratuitos se abrieron en lo que se cita abajo.

## Qué se hizo con la revisión

La numeración pasó de 61 lecturas a 65. La 1 a la 21 no cambiaron de número.

| Fila | Qué se hizo |
|---|---|
| 2, partes y sustitución | Van en la etapa 1, lectura 22, antes de Simmons. Los números 5.6, 5.7 y 5.9 se vieron en el índice de Wiley |
| 3, matrices | Marsden–Tromba 1.5 se sumó a la lectura 2. Que las matrices estén en 1.5 es de memoria: el índice sólo dice «espacio euclídeo de $n$ dimensiones», y 1.3 trata las de dos y tres |
| 4, Tong 2.2 y 2.3 | Confirmado. Ya no se usan. Cline 6.3 deduce todo desde d'Alembert; los multiplicadores, en 6.5.3, esperan a la lectura 12 |
| 5, orden de la fase 8 | Resuelto de otra manera: Tong 4.4 salió. Stewart 4.2 define los corchetes y demuestra la condición simpléctica sin nada previo, así que el orden es el mismo con libro y sin él |
| 6, lo que se daba por perdido | Cline trae el virial (2.11), el vector (11.8.4), dos masas forzadas con rozamiento (ejemplo 10.1) y la acción abreviada (9.2.3). Apostol I, 14.20 no hizo falta |
| 7, Goldstein 1.5 | Sólo la disipación. La parte magnética pasa a la lectura 42 de la etapa 3 |
| 8, el $2\pi$ | **Estaba mal, y se corrigió después.** Se había sacado Stewart 4.6 porque Cline 15.5 y Tong 4.5 dividen los dos por $2\pi$. Cline lo hace sólo hasta el final del oscilador; después no, y se equivoca en (15.141). Stewart 4.6 volvió, y el aviso de la fase 9 es otro |
| 9, los nombres | Confirmado en Tong 4.7. Avisos en las lecturas 51 y 60 |
| 16, Tong 3.5.3 y 3.1.2 | Salieron los dos. Los giros van con Stewart 2.1 y el apéndice D de Cline |
| 17, capítulos enteros | Apostol II, 1, 2 y 5, y Marsden–Tromba 5 se partieron. Los capítulos 3 y 4 de Apostol quedaron enteros, por tema: son más cortos |
| 18, Marsden–Tromba 3.4 | El aviso pasó al plan |

**Lo que se corrigió de la propuesta de puntos.** Una matriz ortogonal con determinante −1 no siempre es un reflejo: dice «un giro con espejo». Las frecuencias piden las dos energías, no sólo la potencial. El rayo de luz conserva algo si el medio cambia en una sola dirección. Lo que no aparece en la integral también da algo conservado cuando la variable no es el tiempo, que es el caso de la soga.

## Qué se hizo con la revisión del contenido

Otra IA leyó los puntos de cada lectura y de cada fase, ya en `content/`, con Cline, Tong y Stewart abiertos: [informe](../../../../odd/research/review-stage-2-content.md). Pidió catorce correcciones. Quien escribió el plan abrió otra vez los tres textos, las confirmó y las hizo. **Lo corregido no lo leyó nadie más.** Estas cambian el plan:

| Lectura | Qué dice o calla el texto gratuito | Qué se hizo |
|---|---|---|
| 11 | Cline 6.4: la acción es mínima, y el principio da las ecuaciones con cualquier vínculo | Aviso |
| 12 | Cline 6.5.3 suma a la acción sólo vínculos holónomos | Aviso. Los otros los explica la sesión de `content/` |
| 13 | Faltaba Cline 7.4, la rotación y el momento angular | Entró |
| 16 | Cline usa el teorema de la divergencia, de la etapa 3 | Aviso, con el recipiente esférico |
| 17 | Cline 11.10 pide un entero para que la órbita se cierre. Se contradice con 11.7 | Aviso |
| 46 | Cline 14.11 manda a la computadora si los modos no se separan | Aviso |
| 50 | Cline 9.2.2 no dice que posiciones y momentos se varían por separado, ni qué queda fijo | Va primero Tong 4.1.5, que dice las dos cosas |
| 59 | «Hasta 4.2.1» no decía si la 4.2.1 entra | Entra. Se para antes de 4.2.2 |
| 64 | Ni Cline 15.5.1 ni Tong 4.5.2 dicen cuándo se repite el movimiento | Aviso, y otro punto 4 de la fase 9. Desde la prueba de los cierres va Stewart 4.6, que sí lo dice |
| 65 | Tong 4.5.4: sólo $1/r$ da órbitas cerradas | Aviso: falta el resorte |

**En qué se apartó del informe.** Tres avisos regalaban parte de un problema. En el 17, el ejemplo de tres vaivenes en dos vueltas está en el problema 9: ahora son cinco en tres. En el 65 no se dice el cociente 2 del resorte, que también es del 9. En el 46 no se nombraban las amplitudes complejas, que son la pista 2 del problema 6. Eso ya no vale: lo que un cierre necesita se enseña antes, y ahora las enseña Georgi 3.5.

**Feynman I, 26.** No se pudo abrir: el sitio rechaza la descarga. Es seguro que el título dice «tiempo mínimo» y que el rayo del espejismo es sólo estacionario, por la cuenta del problema 7. Si el capítulo cuenta el espejismo como el camino más rápido, y si después lo corrige, nadie lo comprobó: el plan no lo dice.

## Con qué libros se lee

Regla del 24 de diciembre de 2026 (S20): primero los libros propios. Uno que falta entra sólo si ninguno propio da lo que la etapa necesita, y el plan dice cómo seguir sin él. La lista de los trece está en `odd/brief.md`, L18.

| Libro que faltaba | Decisión | Razón |
|---|---|---|
| **Goldstein**, 3.ª ed. | (c) Se queda, y es el primero para comprar. Al lado hay un camino completo sin él | Ningún libro propio desarrolla la mecánica analítica: Simmons le dedica un apéndice. La persona prefiere conservarlo por su profundidad (pedido original, 29.6) y la [decisión 1](../decisions.md#1-entrada-a-la-mecánica) lo mantiene. Se usa en 44 lecturas acá y vuelve en E04 y E08 |
| **Gelfand–Fomin**, Dover | (a) Lo reemplaza Simmons, cap. 12: § 66–68 y apéndice B, con Cline 5.2, 5.6 y 5.9.2 al lado, que están abiertos. Queda «para ir más a fondo» | Goldstein sólo necesita la ecuación de Euler y las condiciones. El único tema de su capítulo 3 que usa la fase 9, el extremo que se mueve, está en Tong 4.7. El 4 era un repaso |

**Qué se pierde sin Gelfand–Fomin:** los lemas demostrados y las clases de curvas, los extremos libres, las condiciones que ligan derivadas (§ 12), las esquinas y la forma canónica general. La idea de distancia entre curvas reaparece demostrada en la etapa 4. E08 pide el capítulo 7: hay que revisarlo con la misma regla al escribir ese plan.

### El camino sin Goldstein

**Cline sirve de hilo.** Se bajó la 3.ª edición del sitio de la universidad y se recorrieron los capítulos 6 a 9 y 11 a 15, más 2.10, 2.11, 5.7, 10.4 y los apéndices A y D. Se leyó el texto por arriba, sin las fórmulas; no se rehicieron las cuentas. De 2.2 a 2.8, 4.5 y 11.13 se miraron sólo los títulos.

| Qué | Cómo está |
|---|---|
| 6, 7 y 8 | Siguen el orden del plan. 6.3 no necesita el cálculo de variaciones del capítulo 5, salvo la definición de vínculo, en 5.7.1 a 5.7.3 |
| 9.2.1 a 9.2.3 | Corre los extremos, llega a Hamilton–Jacobi y a la acción abreviada. Es corto. No dice qué se varía por separado: por eso va antes Tong 4.1.5 |
| 11 | Completo para la fase 3. Enuncia el teorema de las órbitas cerradas sin demostrarlo. No da la posición según la hora |
| 12 | Completo para la lectura 31. No tiene matrices ortogonales: están en el apéndice D, en cinco páginas |
| 13 y 14 | Completos para las fases 5 y 6. El ejemplo 14.11 son dos masas con amortiguadores, el caso del problema 6, pero no escribe la respuesta a un empuje: va Georgi 3.5 |
| 15.2 | Mezcla los corchetes con la cuántica y dice, de cantidades clásicas, que no se pueden medir a la vez. Por eso van Stewart y Tong |
| 15.3 a 15.5 | 15.3 y 15.4, completos para las fases 8 y 9. De 15.5.1 sirve hasta el final del oscilador: el resto tiene mal un $2\pi$, y va Stewart 4.6 |
| 15.7 | **No alcanza,** contra lo que proponía el informe: es una página, y dice que el libro no usa esa forma. El problema 8 la necesita: va Stewart 4.2 |

**Por qué dos columnas.** Antes, cada fase cerraba con un párrafo de reemplazos sueltos. Ahora las dos personas tienen el mismo número de lectura, y cada una lee una sola columna. «Qué buscar» habla de la lectura y no de un libro.

**Salieron** *Dynamics and Relativity*, de Tong, y Sussman–Wisdom: Cline cubre lo que daban acá.

**Lo que sigue faltando:** Goldstein 3.8, la posición según la hora. Se buscó en los tres textos y en *Dynamics and Relativity*. Ningún problema la pide.

Kleppner–Kolenkow, que E02 usa para el diagnóstico, es ahora uno de los dos caminos de la etapa 1. El diagnóstico del plan manda a Dourmashkin, que es gratis, o a Kleppner, 2.ª edición: 4.2 y 4.3, 8.2 y 10.3. Para la cuña que alguien empuja y el dibujo de la energía manda sólo a Dourmashkin, 8.10 y 14.6. Quedan Apostol I, 5.9, 14.16 y 14.17, y Feynman I, 20, como segunda mirada.

## Comprobado

| Qué | Dónde | Resultado |
|---|---|---|
| Goldstein, 3.ª ed., capítulos y secciones | [Índice en PDF de Pearson](https://www.pearson.de/media/muster/toc/toc_9781292038933.pdf), reedición de 2014 | Todas las secciones citadas |
| Gelfand–Fomin, § 1–12 | El [catálogo del repositorio](../../../../content/catalogue/works/gelfand-fomin-calculus-of-variations.yaml), que los da por verificados | Todos los citados, con sus títulos |
| Gelfand–Fomin, edición de Dover, capítulos | [Google Libros](https://books.google.com/books?vid=ISBN0486414485) y [ProofWiki](https://proofwiki.org/wiki/Book:I.M._Gelfand/Calculus_of_Variations) | Los ocho títulos. En Google, los capítulos 1, 2, 4 y 5 empiezan en las páginas 1, 34, 67 y 97, compatibles con las que da el catálogo para 1963 |
| Marsden–Tromba, 6.ª ed. inglesa (Freeman, 2012), secciones | [Página de R. Gardner, ETSU](https://faculty.etsu.edu/gardnerr/Vector-Calculus/Marsden-Tromba-notes-G.htm) | Todas las citadas. Es la lista de un profesor, no el índice del editor |
| Apostol II, capítulos 1 a 5 | [Ficha de una librería](https://libreriapensar.com/product/calculus-volumenes-i-y-ii-tom-apostol-editorial-reverte/) para la edición de Reverté | Números y títulos. Es una fuente indirecta |
| Apostol II, 2.ª ed. inglesa, capítulos 1 y 2 | [Lecturas de MIT 18.024](https://ocw.mit.edu/courses/18-024-multivariable-calculus-with-theory-spring-2011/pages/readings/) | Existen 1.1 a 1.8, 1.11, 1.12, 2.1 a 2.7, 2.10 y 2.11, con los temas que dice el plan. El curso no da secciones de los capítulos 3 a 5 |
| Simmons, 3.ª ed. inglesa, § 6 y cap. 12 | [Vista previa del editor](https://api.pageplace.de/preview/DT0400.9781498702607_A28765081/preview-9781498702607_A28765081.pdf) | Se leyó el § 6, sin los problemas: trae la refracción y las muchas capas. § 66–68 y apéndice B, sólo por sus títulos: la vista previa no llega |
| Kleppner–Kolenkow, 2.ª ed. | [Índice de Cambridge](https://assets.cambridge.org/97805211/98110/toc/9780521198110_toc.pdf) | Todas las secciones. Cierra el pendiente 3 de E02 |
| Cline, 3.ª ed. (2021, ISBN 978-0-9988372-3-9) | [Sitio de la Universidad de Rochester](http://classicalmechanics.lib.rochester.edu/) | Todas las secciones y los ejemplos citados. La licencia, en el mismo libro: CC BY-NC-SA 4.0 |
| Notas de Tong | [PDF del autor](https://davidtong.org/pdfs/teaching/classical-dynamics/clas.pdf) | Todas las secciones citadas. Se leyeron 4.1.5, 4.2, 4.2.1, 4.3, 4.3.1, 4.5.1 a 4.5.4 y las dos primeras páginas de 4.7: varían el punto y la hora de llegada, y llegan a la ecuación |
| Stewart, MIT 8.09 | [PDF completo](https://ocw.mit.edu/courses/8-09-classical-mechanics-iii-fall-2014/resources/mit8_09f14_full/) | Todas las secciones citadas. Se leyeron 2.1, 4.2 y 4.3, 4.6 hasta Kepler, y 4.5 por arriba |
| Georgi, 3.5 | [PDF del MIT](https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/ef731c1b91d77a6db003f6c27e300d25_MIT8_03SCF16_Textbook.pdf), hojas 95 a 99 | Se leyó entera |
| Problemas de MIT 8.223 y Princeton Ph205 | [8.223](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/download/), hojas 2 y 4; [Ph205](https://kirkmcd.princeton.edu/examples/), hojas 5, 9 y 10 | Enunciado y solución de los seis que se recomiendan. Se rehicieron las cuentas |
| OpenStax, *Cálculo volumen 3* | [Sitio](https://openstax.org/books/c%C3%A1lculo-volumen-3/pages/1-introduccion) | Títulos de las secciones. Los teoremas y los ejemplos, en su [ficha](../chapters/openstax-calculo-volumen-3.md) |
| Feynman I, 26 | [Wikipedia](https://en.wikipedia.org/wiki/The_Feynman_Lectures_on_Physics) | Número y título, por una fuente indirecta |
| Goldstein en castellano | [Google Libros](https://books.google.com/books?vid=ISBN9788429143065&hl=es) | Reverté, 1987. No muestra títulos de capítulos |

## Sin comprobar

- **Las secciones de Apostol II que el plan da por tema:** bases ortonormales y proyecciones, el producto de matrices y las inversas, y los capítulos 3 a 5. No se encontró un índice del editor. De memoria serían 1.14 y 1.15; 2.15 y 2.19; en el 5, las simétricas hasta 5.10 y las formas cuadráticas desde 5.12.
- **Que Goldstein no divida por $2\pi$** en 10.6 y llame característica a la misma función que Stewart: es de memoria.
- **Gelfand–Fomin, § de los capítulos 3 y 4.** No se encontró un índice por secciones del editor, del autor ni de una biblioteca. El plan cita los capítulos enteros y nombra los temas. El catálogo del repositorio trae sólo los § 20 (Noether) y 21.
- **Marsden–Tromba en castellano.** No se vio su índice. Si la edición propia no es la 6.ª, los números pueden cambiar.
- **Las ediciones propias** de Apostol II, Marsden–Tromba y Simmons. El cálculo de variaciones podría faltar en una edición vieja de Simmons.
- **Los números del Goldstein en castellano.** Por la fecha no puede ser la 3.ª edición. No se vio qué cambia.
- **De qué trata cada sección por dentro.** Las razones del orden, las pistas de «Qué buscar» y lo que se puede saltear salen de títulos y conocimiento general. La excepción son las lecturas 11 a 14, que siguen las indicaciones de la unidad. Conviene mirar con el libro abierto:
  - que Goldstein 4.3 use determinantes y 4.6, autovalores;
  - que Goldstein 4.6 se lea sin 4.5;
  - que Goldstein 8.5 y 8.6 se lean sin 8.4;
  - que Simmons § 67 muestre dónde se pasa de la integral al integrando, y que el § 68 use un multiplicador constante (Cline 5.2 y 5.9.2 lo dan, y están abiertos);
  - que el apéndice B de Simmons llegue a las ecuaciones de Lagrange;
  - que Goldstein 8.6 se siga con sólo Tong 4.7 antes;
  - que en Goldstein 1.5 la disipación se lea sola;
  - que Feynman I, 26 se lea sin 25 ni 27;
  - que Marsden–Tromba 3.4 se lea sin 3.1–3.3, salvo el criterio que el plan manda saltear.
- **Que los puntos de cada lectura salgan también de los libros en papel.** Se escribieron y se revisaron con Cline, Tong y Stewart abiertos; para los demás, de memoria.
- **Qué dice Feynman I, 26 del espejismo.**
- **El capítulo 20 de Feynman I, en el diagnóstico.** Es el único que queda, y va como segunda mirada.

## Los problemas

Los resultados principales salieron de una cuenta y de un programa que sigue el movimiento, el rayo o las matrices paso a paso. Los programas quedaron fuera del repositorio. Controlan las cuentas, no los planteos.

| Problema | Qué lecturas del enunciado se cerraron | Cuáles acepta la solución | Qué se corrigió después de la revisión y nadie más leyó |
|---|---|---|---|
| 1, la grúa | El carro sigue un programa: la carga no lo frena. Los 10 m van hasta el centro de la carga. El segundo freno sólo quita velocidad | Cualquier programa que cumpla las dos integrales; cualquier cantidad entera de vaivenes | La demostración de que 4,17 s es lo más corto posible. «Para ir más lejos», en grados y en centímetros |
| 2, la soga | Manos quietas sobre el eje, sin peso, no se estira. La forma exacta no se pide | Cualquier signo del multiplicador; el sistema que gira | Los 13,6 N y el ejemplo de la goma. El máximo del punto 5 está probado sólo para panza chica |
| 3, el asteroide | De qué lado pasa la línea; que el empujón es en el mismo cruce, en vueltas enteras; sin atmósfera | Conocer el lado; en los 30 días, empujar a lo largo o de costado a su movimiento; el 3 de la órbita circular, con su factor 2 | «De costado a la línea por la que llega», en el enunciado; los 11 m/s; los 39 años |
| 4, el telescopio | Los ejes son los del telescopio y se mueven con él. Los sentidos están dichos por adónde va la mira | La matriz traspuesta; el eje opuesto | La respuesta de «para ir más lejos»: con 180° el eje es una sola recta |
| 5, el teléfono | Qué es «una vuelta», qué es «error» y hacia dónde está el grado inicial | 123 o 130 por vuelta; seguir una sola componente; pasar a ángulo con la tangente; una media vuelta entre 1,5 y 2,5 vueltas | Los 80° y los 55° en el punto 3, y los 38° entre el giro y $\mathbf L$ en el 5. El informe da 37°; al rehacer la cuenta salen 37,8° sin espesor y 37,4° con él. «Para ir más lejos» es nueva: Cline 13.22 cuenta la respuesta de la anterior, el Explorer 1. La propuso otra IA y las dos la calcularon por separado, con el mismo resultado |
| 6, el rascacielos | El amortiguador ve la velocidad relativa; el rozamiento propio se ignora con la bola; qué quiere decir «conviene» | Coordenada absoluta o relativa; no caer justo en el pico | El amortiguador de 100 kN por m/s y lo que cambia con él: 5,03 cm, 2,6 kW y 4,4 cm. En «Qué buscar», la lectura 46 perdió una pregunta que regalaba el punto 5 |
| 7, el espejismo | Desde dónde se mide el ángulo; qué es «dónde empieza»; a qué altura termina el aire caliente | Dónde roza el rayo; el ángulo desde la vertical; el signo de $H$ | Por qué levantar el arco ahorra 0,013 mm, en el punto 5, y el agregado a la pista 3. Los grados por metro, con presión y sin ella. La frase sobre el título de Feynman |
| 8, el haz | Semiejes y no anchos; dónde entra el haz; que nadie acelera hasta el punto 5 | Empezar la repetición en otro lugar; el enfriamiento estocástico, que cuenta Tong 4.2.1 | Que se acepte el enfriamiento estocástico |
| 9, el cubito | Resbala, es un punto, y $R$ es del perfil, no del borde | Con $2\pi$ o sin él; áreas a mano con 4 % de error | El área $J$ cuando el tazón se cierra |

**De dónde salen los datos.** Los de la Tierra y el Sol están citados de memoria. El índice del aire, $0{,}079/T$, sale de tomar $2{,}7\times10^{-4}$ a 20 °C, de memoria. El edificio, la bola, el asteroide, el teléfono y el haz son inventados y verosímiles.

**Los tiempos** son estimación propia. Los dos estudiantes contaron pasos: a uno le parecieron creíbles y el otro no pudo decirlo del problema 6. Ninguna persona los probó.

**Qué vale la revisión.** Quien resolvió es otra IA, no una persona experta. Trabajó antes de abrir pistas y soluciones, pero ya conocía tres cosas por el encargo: el 6,7 del problema 3, el «123 o 130» del 5 y el «estacionario» del 7. En esos puntos confirma, pero no los encontró a ciegas.

**Qué enseña cada lectura** se siguió después, con los textos gratis abiertos: es la sección que sigue. Los libros en papel no los abrió nadie.

## La prueba de los cierres

Cada cosa que el problema necesita, quién la enseña **antes** en este plan, a qué profundidad y cómo se sabe. Es el camino gratis: el que recorrieron [dos IA que hicieron de estudiantes](#qué-se-hizo-con-los-dos-estudiantes). Las tablas salen de las suyas, [fases 1 a 5](../../../../odd/research/student-stage-2-tables-1-5.md) y [6 a 9](../../../../odd/research/student-stage-2-tables-6-9.md), con lo que se corrigió después.

- **Las palabras** son las de las [fichas de capítulos](../chapters/README.md): *abierto*, *curso*, *reseña*, *índice*, *memoria*. «Trabajado» quiere decir que lo deduce o trae ejemplos; «contado», que lo explica. «Lo da el enunciado», «la pista» o «el plan» quiere decir que ningún libro hace falta para eso.
- **Las letras.** MT es [Marsden–Tromba](../chapters/marsden-tromba-vector-calculus.md); A2, [Apostol II](../chapters/apostol-calculus-2.md); S, [Simmons](../chapters/simmons-differential-equations.md); D, [Dourmashkin](../chapters/dourmashkin-classical-mechanics.md); OS, [OpenStax, *Cálculo volumen 3*](../chapters/openstax-calculo-volumen-3.md). [Cline](../chapters/cline-variational-principles.md), [Tong](../chapters/tong-classical-dynamics.md), [Stewart](../chapters/stewart-8-09-notes.md) y [Georgi](../chapters/georgi-physics-of-waves.md) van con su nombre. E1 es la [etapa 1](01-reading-plan-notes.md#la-prueba-de-los-cierres).
- **Las fichas se escribieron a la vez que esta prueba,** por otra IA. Coinciden en lo que las dos miraron: las erratas, el $2\pi$ y los problemas de cursos.
- **Nadie abrió** Marsden–Tromba, Apostol II ni los § 66 a 68 de Simmons. Donde dice *curso* o *índice* consta que el tema está, no a qué profundidad. Al lado hay casi siempre un texto abierto; donde no, la línea lo dice, y están juntas en [lo que no se pudo cerrar](#lo-que-la-prueba-no-pudo-cerrar).
- **El camino con [Goldstein](../chapters/goldstein-classical-mechanics.md) no tiene esta prueba.** De 45 de sus 71 secciones consta que un curso las usa; de las otras 26, sólo el índice. En los archivos de la unidad de principios variacionales figura además que se abrieron 2.1 a 2.7. Los problemas y el plan dan lo mismo a los dos caminos, y las páginas de Cline de la fase 2 también son para los dos.

### Problema 1. La grúa que frena sin que la carga se hamaque

| Qué necesita | Quién lo enseña antes |
|---|---|
| Contar coordenadas: las del cuerpo menos los vínculos | Cline 5.7.2 y 6.5.2: contado, *abierto*. Los ejemplos 6.5 y 6.7: trabajado, *abierto* |
| Un soporte cuyo movimiento es un dato | Cline 6.11, ejemplo 6.20: trabajado, *abierto*, con un soporte vertical |
| Velocidad de la carga: la del carro más la del giro, y su cuadrado | Cline, ejemplos 6.7 y 6.20: trabajado, *abierto*. E1, D 11 |
| Regla de la cadena, derivadas parciales | MT 2.3 y 2.5: *curso* y *reseña*. OS 4.3 y 4.5: trabajado, *abierto*. E1, Apostol I 4.22: *índice* |
| Ecuación de Lagrange | Cline 6.3 y 6.6: trabajado, *abierto* |
| Qué se supone de la fuerza: trabajo virtual nulo, con el tiempo quieto | Cline 6.3.1: trabajado, *abierto*. En (6.25) lo dice mal: aviso |
| Al clavarse el carro, la carga conserva su velocidad | E1, D 10, impulso: trabajado, *abierto*. El cable vertical no la frena: solución |
| Hasta qué altura sube | E1, D 14: trabajado, *abierto* |
| $\sin\theta\approx\theta$, y cuánto cuesta | E1, D 24A: trabajado, *abierto* |
| Un oscilador con empuje constante se hamaca alrededor de otro punto | Pista 2. E1, S § 18 y King 3: *índice*. Se comprueba derivando |
| Cuando el freno aparece o desaparece, el ángulo y su velocidad no saltan | Lo da el enunciado |
| Con qué amplitud sigue, desde una posición y una velocidad | E1, King 1.2: trabajado, *abierto* |
| Dos toques que se cancelan, y sumar lo que deja cada instante de freno | Pista 3 y solución. E1, problema 10, el estado como punto que gira; S § 14, la suma: *reseña* |
| Quién se queda con la energía: un vínculo que se mueve sí trabaja | Lo pregunta el problema. Virtual contra real, Cline 6.3.1: contado, *abierto* |

### Problema 2. La forma de una soga de saltar

| Qué necesita | Quién lo enseña antes |
|---|---|
| Ecuación de Euler, con $x$ | Cline 5.2: trabajado, *abierto*. S § 67: *índice* |
| Largo de una curva, $\sqrt{1+y'^2}\,dx$ | Cline, ejemplo 5.8: trabajado, *abierto* |
| Largo fijo, con un multiplicador que es un número | Cline 5.9.2, ejemplos 5.8 y 5.9: trabajado, *abierto*. S § 68: *índice* |
| Del principio de Hamilton a una integral en $x$: si nada cambia con el tiempo, alcanza con comparar formas | Lo da el enunciado |
| Energía de algo continuo, sumada pedacito a pedacito | E1, D 16: trabajado, *abierto*. Con una cadena, Cline 5.8 |
| Lo que no cambia cuando $x$ no aparece | Cline 5.6: trabajado, *abierto*. Con el tiempo, 7.7 y 7.8 |
| Qué mide un multiplicador | Cline 6.5.3 y ejemplos 6.4, 6.12 y 6.16: trabajado, *abierto*. Que acá sea el tirón en las manos sale de las fuerzas |
| Fuerzas sobre un pedacito de soga | E1, D 8, el tambor: trabajado, *abierto* |
| $y''=-\kappa^2y$ con las puntas en cero | E1, Georgi 6.1 y 6.2.1: trabajado, *abierto* |
| Despreciar $y'^2$ en la curva y usarlo en el largo | Pista 3. E1, Apostol I 7.5: *curso* |
| La forma no depende del ritmo: dividir todo por $\mu\omega^2$ | E1, dimensiones, D 2.3: *abierto*. Es un hábito |
| Escribir cualquier forma como suma de modos | Pista 4. E1, Georgi 6.2: trabajado, *abierto* |
| Máximo, mínimo o ninguno | Tong 2.1: contado, *abierto*. Decidir cuál es no lo enseña ninguna lectura: la pista 4 y la solución |

### Problema 3. El asteroide que puede pegar

| Qué necesita | Quién lo enseña antes |
|---|---|
| Dos cuerpos, uno solo | Cline 11.2: trabajado, *abierto* |
| Plano, momento angular constante, potencial efectivo | Cline 11.3 y 11.4: trabajado, *abierto* |
| Con energía positiva no hay órbita cerrada | Cline 11.7: contado, *abierto* |
| Chocar antes de rebotar, porque la Tierra tiene tamaño | El plan, lectura 15, y el enunciado |
| Parámetro de impacto; lejos, $L=\mu ub$ | Cline 11.8.3 y 11.12.2: trabajado, *abierto* |
| Punto más cercano: $\dot r=0$ | Cline 11.7: contado, *abierto*. (11.156) no sirve si la fuerza atrae: aviso |
| Velocidad al tocar | E1, D 14 y 25: trabajado, *abierto* |
| Probabilidad como cociente de áreas | Cline 11.12.1: trabajado, *abierto* |
| Correr la línea sin saber por dónde pasa | Lo da el enunciado, que ahora dice todo el círculo |
| Los 35 km/s no cuentan el tirón de la Tierra | Lo da el enunciado |
| $GM_\odot=V_T^2\rho$ | E1, D 9 y 25: trabajado, *abierto*. Cline (11.75) |
| Energía y semieje | Cline (11.74): trabajado, *abierto*. Cambia el signo de $k$: aviso |
| Período y semieje | Cline (11.71): trabajado, *abierto* |
| Cambio chico: derivar una potencia | E1, Apostol I 4: *curso* |
| La órbita nueva vuelve a pasar por el lugar del empujón | El plan, lectura 18, y la pista 2 |
| Llegar a otra hora corre la línea | Lo da el enunciado. Qué parte sirve queda para quien resuelve; la pista 3 lo dice |
| En 30 días, el corrimiento es el cambio de velocidad por el tiempo | Lo da el enunciado |
| Triángulo de velocidades y teorema del coseno | E1, D 11 y 15.7: trabajado, *abierto* |

### Problema 4. El telescopio que cambia de blanco

| Qué necesita | Quién lo enseña antes |
|---|---|
| Las columnas dicen dónde terminan los ejes | Pista 1. A2 2.10: *curso* |
| $R^{\mathsf T}R=1$ y determinante $+1$ | Stewart 2.1 y Cline D.2.1 y D.2.4: trabajado, *abierto* |
| Seguir ejes que se mueven con el cuerpo | Stewart, figuras 2.3 a 2.5: contado, *abierto*. Pista 1 |
| El orden cambia el resultado | Cline D.2.2: trabajado, *abierto*, con dibujo |
| Hay un solo giro equivalente, y su eje no se mueve | Stewart 2.1: trabajado, *abierto* |
| El ángulo | Stewart 2.1: los otros autovalores son $e^{\pm i\varphi}$: trabajado, *abierto*. Con la traza, ninguna lectura: la solución da los dos caminos |
| Hacia qué lado es el giro | El plan, lectura 30, y la pista 4 |
| Girar un vector alrededor de un eje inclinado | Pista 4. Las dos partes, E1, Apostol I 12.9 y 13.9: *índice* |
| Ángulo entre dos direcciones | E1, D 13.8: trabajado, *abierto*. Apostol I 12.9: *índice* |
| Lo que gira dibuja un cono; ángulo mínimo con el Sol | Pista 3 |
| El giro más corto va alrededor de la perpendicular | Solución |
| Una dirección son dos números; una posición, tres | Stewart 2.1 y Cline D.2.1: contado, *abierto* |
| Velocidad y aceleración en un sistema que gira | Cline 12.3 a 12.5, 12.7 y 12.8: trabajado, *abierto* |
| Dos giros chicos en los dos órdenes | Cline D.2.3 los suma y tira el término que acá se pide: trabajado, *abierto*, con aviso. Por qué no cuentan los cuadrados: solución |

### Problema 5. El teléfono que da media vuelta de más

| Qué necesita | Quién lo enseña antes |
|---|---|
| Tensor como integral de volumen | Cline 13.4, ejemplo 13.1, un cubo: trabajado, *abierto* |
| Integral triple sobre una caja | Cline, ejemplo 13.1: trabajado, *abierto*. MT 5.5: *curso*. OS 5.4: trabajado, *abierto* |
| Por simetría, los productos dan cero | Cline, ejemplo 13.1, integrando: trabajado, *abierto* |
| Qué son los ejes principales | Cline 13.6 y 13.7: trabajado, *abierto* |
| Que siempre haya tres, perpendiculares | Perpendiculares, Cline 13.10.2: trabajado, *abierto*. Que existan siempre, A2 5: *índice*; Cline lo afirma y no lo prueba. El problema no lo necesita: los encuentra |
| Ecuaciones de Euler | Cline 13.17: trabajado, *abierto* |
| Estable o no, y a qué ritmo crece | Cline 13.22 y ejemplo 13.10, la raqueta: trabajado, *abierto* |
| Exponenciales reales, y arrancar con una componente en cero | Pistas 2 y 3. E1, S § 17: *reseña* |
| Juntar dos componentes en un ángulo, y ver dónde se rompe | Un hábito de la etapa 1. El criterio acepta varias lecturas |
| Alejarse de un eje y llegar al opuesto tarda lo mismo | Pista 4. La curva, Cline 13.21: contado, *abierto* |
| Masas puntuales en el tensor | Cline 13.4: trabajado, *abierto* |
| Ejes de una matriz de dos por dos | Cline 13.7: trabajado, *abierto* |
| $\mathbf L$ y $\boldsymbol\omega$ no apuntan igual | Cline 13.11, ejemplo 13.6: trabajado, *abierto* |
| Los dos relatos | Cline 13.17 y 13.21: trabajado, *abierto* |

### Problema 6. El rascacielos y la bola de acero

| Qué necesita | Quién lo enseña antes |
|---|---|
| Masa y período dan el resorte; toneladas y kN | E1, King 1: trabajado, *abierto* |
| Lo que cede ante una fuerza quieta, y por cuánto la multiplica el ritmo | E1, D 23.6: trabajado, *abierto* |
| Energía cinética de la bola con la velocidad del edificio | Problema 1. Cline 14.5: trabajado, *abierto* |
| Una bola colgada es un resorte $mg/\ell$ con ángulos chicos | Cline, ejemplo 14.5: trabajado, *abierto* |
| Fuerza de un amortiguador entre dos masas | Cline 10.4 y ejemplo 14.11: trabajado, *abierto*, con la errata avisada |
| El viento como fuerza generalizada | Cline, ejemplo 10.1: trabajado, *abierto*. Que con la coordenada relativa vaya en una sola ecuación: solución |
| Probar amplitudes complejas en las dos ecuaciones y despejar | Georgi 3.5: trabajado, *abierto*, con dos péndulos iguales. Da el método para cualquier rozamiento; el amortiguador entre dos masas distintas lo pone el problema |
| Dos ritmos propios desde un determinante | Cline 14.6.3 y ejemplo 14.2: trabajado, *abierto* |
| Módulo de un cociente de complejos | E1, D 23B: *abierto*. Apostol I 9: *índice* |
| Cuándo $(P+c^2Q)/(R+c^2S)$ no depende de $c$ | Pista 3. Es álgebra |
| El peor de dos casos es lo menos malo cuando son iguales | Pista 4 |
| Dónde buscar los picos | Pista 4. El criterio acepta no caer justo |
| Cuándo el rozamiento deja separar los modos | Cline 14.11: contado, *abierto* |
| Potencia media de una fuerza y de un amortiguador | Georgi 3.5.1: trabajado, *abierto*, con dos masas. E1, D 23.6 |

### Problema 7. El espejismo en la ruta

| Qué necesita | Quién lo enseña antes |
|---|---|
| Índice de refracción, luz a $c/n$, y que hace estacionario su tiempo | Lo da el enunciado |
| Lo que se ve en una dirección se sigue al revés, desde el ojo | Lo da el enunciado |
| El tiempo como $\int n\sqrt{1+y'^2}\,dx$ | Pista 1. El largo de una curva, Cline 5.8: trabajado, *abierto* |
| Lo que se conserva porque $x$ no aparece | Cline 5.6, 7.11 y 8.3: trabajado, *abierto* |
| Momento y función de Hamilton, escrita con $p$ | Cline 8.2 y los seis pasos de 8.5: trabajado, *abierto*. Todos sus ejemplos son $T+U$: aviso |
| $\sin\alpha/v$ constante a través de muchas capas | S § 6: trabajado, *abierto* |
| Pasar de ángulos con la vertical a ángulos con la ruta | Lo da el enunciado; aviso en la lectura 53 |
| $\cos\theta\approx1-\theta^2/2$, con la resta hecha antes | E1, Apostol I 7.5: *curso*. «Muchas cifras», en el enunciado |
| La luz que no puede seguir vuelve | Lo da el enunciado |
| Dibujo de fases y curva que separa | Cline, ejemplo 8.3: trabajado, *abierto*, con el péndulo |
| Reconocer la piedra que cae | Pista 3. E1, D 4.5: trabajado, *abierto* |
| Acción abreviada, $\int L=\int p\,dy-HD$ | Cline 9.2.3: trabajado, *abierto*. También se puede sumar el tiempo a lo largo del rayo |
| Decidir si un camino es mínimo comparándolo con uno vecino | Pista 3. Problema 2, punto 5 |

### Problema 8. El haz que no se deja apretar

| Qué necesita | Quién lo enseña antes |
|---|---|
| Matriz de una regla lineal, y el orden del producto | A2 2.10 y 2.11: *curso*. El orden, Cline D.2.2: trabajado, *abierto* |
| Determinante de un producto; factor de las áreas | Stewart (4.74): *abierto*. OS 5.7: trabajado, *abierto*. MT 6.2: *curso*. A2 3: *índice* |
| $x'$ es el momento dividido por algo fijo | Pista 1 |
| Lo que hace un sistema de Hamilton en un rato es canónico | Stewart 4.3: contado, *abierto* |
| Con una pareja, la condición simpléctica es $\det M=1$ | Stewart (4.62): *abierto*. El caso de dos por dos es multiplicar. Un cambio concreto, Tong 4.5.1: trabajado, *abierto* |
| El área se conserva; la forma, no | Tong 4.2 y 4.2.1: trabajado, *abierto* |
| Área de una elipse inclinada | Pista 2 y solución |
| Semiancho después de un tramo: amplitud de un seno más un coseno | E1, King 1.2: trabajado, *abierto*. Que sea eso: solución |
| Rechazar un aparato que conserva el volumen total | Pista 2. El criterio, Stewart 4.2: trabajado, *abierto*, y Tong 4.5.1 |
| Autovalores de una matriz | Stewart 2.1: trabajado, *abierto*. A2 4: *índice* |
| Qué hacen los autovalores al repetir | El plan, lectura 55 |
| Su suma es la de la diagonal | Pista 4 |
| Las dos direcciones | La segunda cambia $f$ de signo: lo da el enunciado |
| Qué rompe la conservación | Tong 4.2.1: contado, *abierto* |

### Problema 9. El cubito de hielo en el tazón

| Qué necesita | Quién lo enseña antes |
|---|---|
| La subida, metida en la energía cinética | Pista 1. Fase 1, Cline 6.8 |
| Función de Hamilton con dos coordenadas | Cline 8.4.1, Stewart (4.157) y Tong (4.146): trabajado, *abierto*. Con $1+r^2/R^2$ hay que rehacer la cuenta, con los seis pasos de 8.5 |
| Separar la ecuación de Hamilton–Jacobi | Cline 15.4.3 y ejemplo 15.15, y Stewart 4.5: trabajado, *abierto*, con las erratas avisadas |
| Los extremos dan $E$ y $l$ | Pista 2. Cline 11.7: contado, *abierto* |
| El período es la derivada del área | Tong 4.5.3 y Stewart 4.6: trabajado, *abierto* |
| Por qué no cuentan los extremos | Tong (4.142): trabajado, *abierto* |
| El giro es menos la derivada del área respecto de $l$ | Stewart (4.162): trabajado, *abierto*. Pista 3 |
| Derivar con áreas medidas, una a cada lado | Pista 3. Con gráficos, Stewart 4.6: contado, *abierto* |
| Contar cuadraditos; margen de una resta | E1, fases 2 y 3. Es un hábito |
| Cuándo se cierra | Stewart 4.6, con dos resortes: contado, *abierto*. Cline 11.7 |
| Un número medido no puede ser «fracción» | Lo pregunta el enunciado. Ningún libro |
| Vaivén chico alrededor de un círculo, con una masa que depende del lugar | Cline 14.6.1 y 14.6.2: trabajado, *abierto* |
| Las frecuencias iguales de Kepler | Tong 4.5.4: trabajado, *abierto* |

## La prueba de los puntos

Los de cada fase. Los de cada lectura los controló otra IA, con Cline, Tong y Stewart abiertos: [informe](../../../../odd/research/review-stage-2-content.md). Los que se agregaron después están al final.

| Fase | Punto | Quién lo da, por el camino gratis |
|---|---|---|
| 1 | Cuántas coordenadas | Cline 5.7.2 y 6.5.2: *abierto* |
| 1 | Ecuaciones sin las fuerzas que sostienen | Cline 6.3, 6.6 y 6.8: *abierto* |
| 1 | Qué suponer de esas fuerzas | Cline 6.3.1: *abierto*, con aviso |
| 1 | Un soporte que se mueve | Cline 6.11: *abierto*, un solo ejemplo |
| 2 | De la integral a la ecuación, justificando | Cline 5.2: *abierto*. S § 67: *índice* |
| 2 | Qué mide un multiplicador | Cline 6.5.3 y 6.8: *abierto*, para fuerzas |
| 2 | Qué se conserva si la variable no es el tiempo | Cline 5.6: *abierto* |
| 2 | Se conserva, y es la energía | Cline 7.8 a 7.10: *abierto*. Es lo mejor de la fase |
| 2 | Un vínculo que no se suma a la acción | La lectura guiada, que ahora la tabla pide. Cline sólo lo nombra |
| 3 | Reducir a una dimensión | Cline 11.2 a 11.4: *abierto* |
| 3 | Atrapado, choca o se escapa | Cline 11.7: *abierto*, y el plan |
| 3 | De la puntería a la distancia mínima | Cline 11.7 y 11.12: *abierto*, con aviso |
| 3 | Un cambio chico de velocidad, y cuándo se nota | El plan, lectura 18, con dos fórmulas de Cline 11.8.2. **Antes no lo daba nadie** |
| 4 | Giro, giro con espejo o deformación | Stewart 2.1 y Cline D.2.4: *abierto* |
| 4 | Eje y ángulo | Stewart 2.1: *abierto*. Hacia qué lado, el plan, lectura 30 |
| 4 | Cuándo importa el orden | Cline D.2.2 y D.2.3: *abierto* |
| 4 | Pasar velocidades | Cline 12.3: *abierto* |
| 5 | Tensor y ejes | Cline 13.4 a 13.8: *abierto* |
| 5 | $\mathbf L$ y el eje de giro | Cline 13.11: *abierto* |
| 5 | Estabilidad y crecimiento | Cline 13.22: *abierto* |
| 5 | Desde afuera y desde el cuerpo | Cline 13.20.1 y 13.21: *abierto* |
| 6 | De las energías a las frecuencias | Cline 14.6, ejemplos 14.2 y 14.5: *abierto* |
| 6 | Independencia de los modos | Cline 14.6.5 y 14.11: *abierto* |
| 6 | Un modo de frecuencia cero | Cline, ejemplo 14.9: *abierto*. El problema no lo pide |
| 6 | Dos masas, rozamiento y empuje | Georgi 3.5: *abierto*. **Antes no lo daba nadie hasta el final** |
| 7 | De velocidades a momentos | Cline 8.2, 8.3 y 8.5: *abierto* |
| 7 | Leer un dibujo de fases | Cline, ejemplo 8.3: *abierto*, un solo ejemplo |
| 7 | Correr el lugar o la hora de llegada | Tong 4.7: *abierto* |
| 7 | El rayo de luz | S § 6: *abierto* |
| 8 | Decidir si un cambio es canónico | El criterio, Stewart 4.2; un ejemplo, Tong 4.5.1: *abierto*. **Antes no había ejemplo** |
| 8 | Qué genera una cantidad | Stewart 4.3: *abierto* |
| 8 | La nube de estados | Tong 4.2 y 4.2.1: *abierto* |
| 8 | Repetir un paso lineal | El plan, lectura 55. **Antes no lo daba nadie** |
| 9 | La incógnita | Tong 4.7 y Cline 15.4: *abierto* |
| 9 | Decidir si se separa | Cline 15.4.3 y ejemplo 15.15: *abierto* |
| 9 | Una frecuencia desde áreas | Tong 4.5.3 y Stewart 4.6: *abierto* |
| 9 | Cuándo se cierra | Stewart 4.6: *abierto* |

**Puntos nuevos en `content/`,** uno en cada una de estas lecturas: la 18, el empujón chico; la 30, el sentido del giro; la 46, las amplitudes de dos masas; la 53, las capas de aire; la 55, repetir un paso. Ninguno se quitó.

## Lo que la prueba no pudo cerrar

| Qué | Cómo está | Qué se hizo |
|---|---|---|
| Marsden–Tromba, todo | *Curso*: la guía de sus autores usa las 17 secciones, en la 5.ª edición. *Reseña* de siete | OpenStax, en castellano, está al lado para casi todo. Ningún cierre depende sólo de él |
| Apostol II, 1 y 2 | *Curso*: MIT 18.024 pide esas secciones | Alcanza para lo que el curso nombra |
| Apostol II, 3 a 5 | *Índice* y *memoria*. Hay una *reseña* del teorema 4.10 | Los cierres se resuelven con Stewart 2.1 y Cline 13.6, 13.7 y 13.10. Los puntos de las lecturas 27, 29, 36 y 42 siguen sin prueba. Es el libro menos comprobado de la etapa |
| Taylor en varias variables y las formas cuadráticas, lecturas 41 y 42 | *Curso* la primera, *memoria* la segunda. OpenStax no trae ninguna de las dos | Los puntos de la fase salen de Cline 14.6 |
| Simmons § 66 a 68 y apéndice B | *Índice*; el multiplicador constante es de *memoria* | Cline 5.2, 5.6 y 5.9.2. Para el apéndice B, Tong 2.1 |
| Feynman I, 26 | El sitio rechaza la descarga | El problema 7 se apoya en Simmons § 6 |
| El camino con Goldstein | *Curso* o *índice*. En ninguna sección consta a qué profundidad, y 6.5, la que usa el problema 6, es sólo *índice* | Para 6.5, la columna ofrece Georgi 3.5. Lo demás espera a quien tenga el libro |
| Lo que sabría una persona | Los dos estudiantes eran IA y dijeron dónde sabían de más: el punto 5 del asteroide, la media vuelta del teléfono, el giro como derivada del área | Son los pasos para mirar con la persona |
| Las horas | Contadas por pasos. Nadie las midió | El punto 4 del rascacielos son unas veinte cuentas largas: la pista 4 dice dónde hacerlas |

## Qué se hizo con los dos estudiantes

El 25 de diciembre de 2026, dos IA fueron por el camino gratis y resolvieron los nueve problemas con sólo lo que el plan enseña: [fases 1 a 5](../../../../odd/research/student-stage-2-phases-1-5.md) y [6 a 9](../../../../odd/research/student-stage-2-phases-6-9.md). Los resultados principales coincidieron. Cada cambio que pidieron se controló en el texto antes de aplicarlo: las páginas de Cline, Stewart, Georgi, los dos cursos y Simmons § 6 se miraron otra vez. **Todos se confirmaron. Lo corregido no lo leyó nadie más.** Esto se hizo distinto:

| Punto | Qué se hizo, y por qué |
|---|---|
| Fase 2, dónde va Cline | 5.2 y 5.6 entran en la lectura 7, con la ecuación de Euler, y sólo 5.9.2 en la 9: es donde están los puntos que apoyan. Se sumó el ejemplo 5.9, la reina Dido: la lectura 9 promete la curva que encierra más área |
| Fase 3, el signo de $k$ | Empieza antes de lo que decía el informe, en (11.66) |
| Fase 3, llegar tarde | El enunciado dice «antes o más tarde». Hacia dónde cambia es parte de la respuesta |
| Fase 3, el lado | El enunciado pregunta por todo el círculo, y la respuesta de 2 630 km se acepta |
| Fase 4, hacia qué lado | El plan lo dice, en vez de sólo preguntarlo: ningún libro lo da |
| Fase 6, Goldstein | Georgi 3.5 se ofrece también a quien va con Goldstein, si le queda corto |
| Fase 8, un ejemplo de cambio canónico | Tong 4.5.1, dos páginas, que ya estaban al lado de lo que se lee. El problema de curso que proponía el informe queda como práctica |
| Fase 8, repetir un paso | Se agregó el borde entre los dos casos. La suma de los autovalores es una pista, no parte del texto |
| Fase 9, Stewart 4.6 | Va después de Tong, y hasta «Multiple Variables»: media página más, donde el oscilador muestra el $2\pi$ |
| Fase 9, el aviso del $2\pi$ | Dice además que Cline se equivoca en una parte que ya no se pide, para quien siga leyendo |

### Los pasos que parecían obvios

Como en la etapa 1, se recorrió cada solución renglón por renglón preguntando qué permite ese renglón. Aparecieron éstos, que ningún informe señaló:

| Problema | Qué se daba por obvio | Dónde quedó |
|---|---|---|
| 1 | Cuando el freno aparece o desaparece, el ángulo y su velocidad no saltan | Enunciado |
| 1 | El cable vertical no puede frenar a la carga | Solución |
| 1 | De dónde salen las dos integrales, y la cuenta de los 11 m con dos toques | Solución |
| 2 | Del principio de Hamilton, que suma en el tiempo, a una integral en $x$ | Enunciado |
| 2 | Escribir cualquier forma como suma de modos | Pista 4 |
| 3 | Los 35 km/s no cuentan el tirón de la Tierra | Enunciado |
| 3 | En 30 días el Sol casi no cambia el corrimiento: un 2 %, con un programa | Enunciado y solución |
| 4 | Por qué el giro más corto va alrededor de la perpendicular | Solución |
| 4 | Cómo se gira un vector alrededor de un eje inclinado | Pista 4 y solución |
| 4 | Los cuadrados de los giros chicos, del mismo tamaño que la diferencia, no cuentan | Solución |
| 6 | Con la coordenada relativa, el viento va en una sola ecuación | Solución |
| 6 | El peor de dos casos es lo menos malo cuando son iguales | Pista 4 |
| 7 | Lo que se ve se sigue al revés, desde el ojo | Enunciado |
| 8 | El área de una elipse inclinada es menor que $\pi AB$ | Solución |
| 8 | El semiancho es la amplitud de un seno más un coseno | Solución |
| 8 | La suma de los autovalores es la de la diagonal | Pista 4 |
| 9 | Los extremos de la curva también se corren, y no cuentan | Solución |
| 2 | «Máximo» parece contradecir a Tong 2.1, que dice que una acción nunca lo es | Solución |
| 9 | La cuenta de Tong usa $p=m\dot q$, y acá la «masa» cambia con $r$ | Solución |

Las pistas nuevas van siempre últimas. Ninguna de las que había cambió.

### Erratas de Cline

Están en el catálogo, y la aplicación las muestra en la lectura de cada sección. Se miraron todas en la página. De las que suma la [ficha de Cline](../chapters/cline-variational-principles.md#erratas-signos-y-letras) entraron sólo las que confunden a quien lee lo que se pide. Las demás quedan sólo en la ficha. Éstas son las que entraron, y al final una que se dejó afuera:

| Lugar | Qué va |
|---|---|
| Antes de (6.25) | El trabajo virtual vale cero, no las fuerzas de vínculo |
| Final del ejemplo 6.20 | La condición cambia a cada instante: no decide si el péndulo es estable |
| (6.55) | Se suma $\lambda_k\,g_k$, no $\lambda_k\,\partial g_k/\partial q_j$ |
| Ejemplo 7.6, el $H'$ del sistema que gira | $\dfrac{p_r^2}{2m}+\dfrac{p^2}{2mr^2}-\omega p+U$ |
| (11.66), (11.67), (11.73) a (11.75) | $k$ positiva cuando la fuerza atrae |
| (11.156) y (11.157) | Sólo si la fuerza repele |
| Ejemplo 14.11, (c) | $(\dot q_2-\dot q_1)^2$ |
| Ejemplo 15.12, (A) | $(\nabla S)^2$ |
| Ejemplo 15.15, segunda fórmula de la página 398 | $U(r)-E$ |
| (15.128) | Falta un signo menos |
| (15.141) y (15.145) | $\omega/2\pi$, y sin $2\pi$ |
| Antes de (11.66): la energía del círculo | Falta un 2: $-\mu k^2/2l^2$. No va al catálogo porque ninguna lectura la usa |

### Problemas de cursos reales

Cada uno tiene su [ficha](../chapters/mit-8-223-princeton-ph205-problems.md). Se compararon con los nuestros los de [MIT 8.223](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/download/) y [Princeton Ph205](https://kirkmcd.princeton.edu/examples/). **Ninguno cierra mejor una fase:** casi todos piden un paso, con letras, y los nuestros juntan la fase. Seis quedaron como práctica optativa, al final de cada solución, con dirección, número y páginas. Los enunciados no se copian.

| Después del problema | Cuál | Errores de su solución |
|---|---|---|
| 1 | 8.223, hoja 2, n.º 16 | Ninguno |
| 5 | Ph205, hoja 9, n.º 3(a) | Ninguno |
| 5 | Ph205, hoja 10, n.º 5 | Dos subíndices, en (78) y (79). El resultado está bien |
| 8 | 8.223, hoja 4, n.º 38 (b) y (c) | Ninguno |
| 8 | 8.223, hoja 4, n.º 39 | Ninguno |
| 9 | Ph205, hoja 5, n.º 3 | Ninguno |

«Ninguno» quiere decir que se rehízo la cuenta y no apareció. **Quedaron afuera:** 8.223 n.º 22, el asteroide, que pide sólo nuestro punto 3 y lo contestaría; n.º 30, 31, 35 y 36; Ph205, hoja 3, n.º 4(a), que es el ejemplo 5.8 de Cline, y hoja 8, n.º 1, que es el 10.1. En las fases 3, 4, 6 y 7 no se encontró ninguno que sume.

### Qué cambió en las lecturas

Todas conservan su identificador. Quien ya las marcó leídas las sigue teniendo leídas, y cada una dice qué es nuevo.

| Lectura | Qué cambió |
|---|---|
| 7 | Suma Cline 5.2 y 5.6, dos páginas y media |
| 9 | Suma Cline 5.9.2, dos páginas |
| 46 | Suma Georgi 3.5, cinco páginas |
| 48 | Suma Cline 8.4.1 y el comienzo de 8.5 |
| 10 | Decía que es corta. Por el índice son unas doce páginas |
| 53 | Simmons § 6 ya no se saltea |
| 55 | Suma Tong 4.5.1, y un texto propio sobre repetir un paso |
| 63 | Suma Stewart 4.6, hasta «Multiple Variables», y otro aviso del $2\pi$ |
| 64 | Stewart 4.6 en lugar del resto de Cline 15.5.1. Sigue siendo la misma lectura: varias frecuencias |

## Dónde queda la unidad de principios variacionales

Los ocho pasos de `content/` siguen existiendo y ninguno cambia de identificador. Cambia su papel:

| Paso de la unidad | Lectura | Papel nuevo |
|---|---|---|
| `variational.functionals-and-first-variation` | — | Optativo, con Gelfand–Fomin |
| `variational.euler-equation` | — | Optativo, con Gelfand–Fomin |
| `variational.several-functions-and-constraints` | — | Optativo, con Gelfand–Fomin |
| `variational.hamilton-principle` | 11 | Principal |
| `variational.goldstein-constraints` | 12 | Principal |
| `variational.symmetries-and-energy` | 13 | Principal |
| `variational.noether-theorem` | 14 | Principal. Es texto propio; Gelfand–Fomin § 20 y Goldstein 13.7 ya figuran como suplementarios |
| `variational.unit-closing` | Después de la 14 | Sigue optativo |

Al pasar la etapa a `content/`:

- **Hacen falta tres pasos nuevos,** con identificadores nuevos: Simmons § 66–67, § 68 y apéndice B. No son una versión de los de Gelfand–Fomin: son otras páginas y otras respuestas. En el catálogo, a Simmons le falta el capítulo 12.
- **Marsden–Tromba 3.4 va antes de Simmons § 68.** Tampoco tiene paso.
- **Cuatro pasos principales remiten a Gelfand–Fomin** en sus preguntas o prerrequisitos: `goldstein-constraints` (§ 12), `symmetries-and-energy` (§ 4 y el problema 6 del capítulo 2), `noether-theorem` (§ 9) y `hamilton-principle` (la tabla de nombres). Hay que apuntarlos a Simmons o al concepto. El § 12 trata condiciones que Simmons quizá no cubra; ese prerrequisito debería pasar a recomendable.
- **`unit-closing`, el ejercicio de la braquistócrona y las evaluaciones** se escribieron para quien leyó todo. Hay que revisar qué preguntan sobre Gelfand–Fomin.
- Los pasos principales suponen Goldstein 1.3 y 1.4: es la lectura 4. **Y sólo citan a Goldstein:** `hamilton-principle`, `goldstein-constraints` y `symmetries-and-energy` necesitan una versión, o un recurso alternativo, para quien va con Cline.
- La unidad ya tiene ejercicios sobre la braquistócrona, el aro que gira, el patín y tres simetrías. El problema 2 no los repite.

## Dónde el plan se aparta de E02

- **Gelfand–Fomin sale del camino principal.** Entran Simmons § 6, § 66–68 y su apéndice B, y dos páginas de Tong.
- **Se adelanta Feynman I, 26,** optativo, que E07 lee con la luz. El problema 7 lo usa: antes se apoyaba en las curvas con esquinas de Gelfand–Fomin 3; ahora, en la refracción como camino más rápido.
- **Marsden–Tromba se reparte en siete lecturas.** E02 lo pone en bloque al principio. Así, cada parte llega cuando se usa.
- **Apostol II se intercala con Goldstein 4 y 5.** E02 pide los cinco capítulos seguidos antes de Goldstein 4.
- **La etapa empieza por Goldstein 1.1,** que casi no pide matemática nueva.

## Qué cambiaría en E02

1. **La tabla del recorrido:** reemplazarla por las nueve fases, o al menos partir las filas 1, 5, 6 y 8 como en este plan.
2. **«Diferencial N, por tema»** ya tiene números: Marsden–Tromba 1.4, las matrices de 1.5, 2.3, 2.5, 2.6 y 3.1–3.4. El capítulo 5 y las secciones 6.1–6.3 completan lo que hace falta; la 6.4 no se usa acá.
3. **Decir qué secciones de Goldstein se postergan:** 4.5 hasta E06 y 8.4 hasta E08. Hoy sólo nombra capítulos enteros. E06 y E08 tendrían que recogerlas.
4. **Reemplazar las filas 3 y 8,** de Gelfand–Fomin, por Simmons cap. 12, y dejar a Gelfand–Fomin en «para profundizar».
5. **Sumar el texto de Noether** entre Goldstein 2 y 3.
6. **Diagnóstico:** agregar los números de Kleppner–Kolenkow (2, leyes de Newton; 4, momento; 5, energía) y una alternativa con los libros que ya están.
7. **Avisar que falta Goldstein,** que Cline es el camino gratis, y que la traducción de Reverté es anterior a la 3.ª edición.
8. **Quitar «si querés llegar antes a Goldstein»:** el orden nuevo ya lo resuelve.
9. **Los controles de salida** después de Goldstein 3 y 6 se vuelven los problemas de las fases 3 y 6, cuando estén escritos.
10. **En la [bibliografía](../bibliography.md):** pasar Gelfand–Fomin del tronco a la segunda mirada, y sumar los textos gratis: Cline, Tong y Stewart. En la decisión 1, «se resuelve con Gelfand–Fomin» pasa a ser con Simmons.
11. **E07** vuelve a leer Feynman I, 26: que lo sepa.

## Qué cambia en los planes que siguen

- **E05, notas:** dicen que, sin Goldstein, la pista de la fase 10 sobre el virial pierde el apoyo. Ya no: está en Cline 2.11.
