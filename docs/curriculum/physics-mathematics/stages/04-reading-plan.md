# Etapa 4: qué leer, libro en mano

La etapa empieza en **Strogatz, capítulo 1**, y termina en su **capítulo 13**. Strogatz es el hilo. Pugh y Teschl entran cuando él afirma algo que merece demostrarse. Goldstein vuelve al final, cuando el caos llega a los planetas. Son 70 lecturas en nueve fases.

Al terminar vas a poder decir qué hace un sistema sin resolver sus ecuaciones, cuánto se lo puede predecir y por qué eso es un teorema y no una impresión.

Empezá por la [fase 1](#fase-1-leer-una-ecuación-sin-resolverla): un capítulo de paseo y una flecha sobre una recta.

## Las nueve fases

| Fase | Lecturas | Qué vas a poder hacer | Problema de cierre (todos por escribir) |
|---|---|---|---|
| 1. Leer una ecuación sin resolverla | 7 | Ver a dónde va un sistema de una variable, y cuándo cambia de golpe | El lago que se pone verde de un día para el otro |
| 2. El dibujo de todos los movimientos | 6 | Dibujar el plano de fases de un sistema y leerlo | El satélite que siempre mira a la Tierra |
| 3. Qué quiere decir cerca | 6 | Usar compacidad, completitud y conexión para asegurar que algo existe | La mesa que renguea |
| 4. Una función es un punto | 9 | Demostrar que una ecuación diferencial tiene una solución, y una sola | El avión que se oye donde ya no está |
| 5. Lo que late solo | 9 | Prever si un sistema se queda quieto o empieza a oscilar, con demostración | La puerta que chirría si la abrís despacio |
| 6. Saber la ley y no poder predecir | 9 | Reconocer el caos y medir cuánto dura una predicción | La canilla que gotea |
| 7. El polvo que queda | 8 | Describir un conjunto hecho de infinitos pedazos, y definir el caos sin vueltas | La bolita entre tres postes |
| 8. Un empujón chico durante mucho tiempo | 8 | Calcular qué deja, a la larga, una fuerza muy débil | El satélite que pasa siempre a la misma hora |
| 9. Qué sobrevive del orden | 8 | Decir qué parte de un sistema casi resoluble sigue ordenada | Los huecos entre los asteroides |

## Cómo se usa

- **Una lectura por vez, de arriba hacia abajo.** La última columna dice cuáles se saltean y cómo darte cuenta.
- **Los libros se leen a dos ritmos.** Strogatz se deja leer de corrido, con un lápiz para dibujar. Pugh y Teschl van despacio: cinco páginas bien leídas son una buena sesión.
- **Las fases 3 y 4 son matemática por sí misma.** Si te cansan, intercalá Strogatz 7.1 y 7.2, que no las necesitan. No dejes de volver: las fases 5 y 7 las usan.
- **Los ejercicios de los libros no son obligatorios.** Para eso está el problema que cierra cada fase: uno solo, en papel, como un parcial. Acá figura nada más que la idea.
- **La computadora es optativa.** Si querés ver moverse los dibujos, alcanza con Strogatz 2.8 y Newman, *Computational Physics*, 8.1 a 8.3.

## Tus ediciones

| Libro | A qué edición corresponden los números |
|---|---|
| Strogatz, *Nonlinear Dynamics and Chaos* | 3.ª en inglés, 2024. El capítulo 13 es nuevo en esta edición |
| Pugh, *Real Mathematical Analysis* | 2.ª en inglés, 2015. Numera las secciones desde 1 en cada capítulo: acá, 2.4 es la sección 4 del capítulo 2 |
| Teschl, *Ordinary Differential Equations and Dynamical Systems* | La versión preliminar, [gratis en el sitio del autor](https://www.mat.univie.ac.at/~gerald/ftp/book-ode/ode.pdf), en inglés |
| Goldstein, Poole y Safko, *Classical Mechanics* | 3.ª en inglés |
| Olver, *Introduction to Partial Differential Equations* | 2014, en inglés |

Los títulos en castellano son traducción propia. Si algo no coincide con tu libro, buscá por tema.

**Ojo con el Goldstein en castellano.** El de Reverté es de 1987, anterior a la 3.ª edición, y puede no traer el capítulo de caos.

**Si te falta un libro,** hay reemplazos gratis:
- *Pugh:* [Basic Analysis](https://www.jirka.org/ra/), de Jiří Lebl.
- *Strogatz y Goldstein:* las [notas de Iain Stewart](https://ocw.mit.edu/courses/8-09-classical-mechanics-iii-fall-2014/pages/lecture-notes/) en el MIT, capítulos 5 y 7. Además, Strogatz enlaza sus clases filmadas en [su página](https://www.stevenstrogatz.com/teaching).

## Antes de empezar

La etapa cuenta con las tres anteriores. Estas preguntas son para hacerse de memoria. Si una no sale, releé sólo lo que dice al lado. No frenan nada.

| Pregunta | Si no sale |
|---|---|
| ¿Cómo se resuelve $\dot x = x(1-x)$? | Simmons, cap. 1 |
| ¿Qué dicen los autovalores de una matriz de 2×2 sobre las soluciones de $\dot{\mathbf x} = A\mathbf x$? | Simmons, § 55 y 56 |
| ¿Cómo se aproxima cerca de un punto una función que va del plano al plano? | Marsden–Tromba 2.3 |
| ¿Qué es un argumento con $\varepsilon$ y $\delta$? | Apostol I, 3.1–3.5 |
| ¿Qué agrega la convergencia uniforme a la convergencia punto por punto? | Apostol I, 11.1–11.4 |

Las variables acción-ángulo y las series de Fourier recién hacen falta en la fase 8. Ahí tienen su propia lectura de repaso.

## Fase 1. Leer una ecuación sin resolverla

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 1 | Strogatz | Cap. 1, panorama | El mapa de toda la etapa. No hace falta retener los nombres | No. Es corto |
| 2 | Strogatz | 2.1–2.4: una manera geométrica de pensar, puntos fijos, poblaciones, estabilidad lineal | Una ecuación se vuelve una flecha sobre una recta. Es la idea de todo el libro | No |
| 3 | Strogatz | 2.5–2.7: existencia y unicidad, por qué no hay oscilaciones, potenciales | Qué se puede asegurar sin cuentas. La 2.5 afirma un teorema sin probarlo: queda pendiente hasta la fase 4 | No. La 2.8 es para quien va a programar |
| 4 | Strogatz | 3.1, 3.2 y 3.4: las tres bifurcaciones | Al mover una perilla, los equilibrios nacen, chocan y desaparecen. Hay pocas maneras de hacerlo | No |
| 5 | Strogatz | 3.3 y 3.5: el umbral del láser, la cuenta en un aro que gira | Dos sistemas reales. El segundo ya lo planteaste con Lagrange | La 3.3, sí |
| 6 | Strogatz | 3.6 y 3.7: bifurcaciones imperfectas y catástrofes, la plaga de insectos | Por qué un cambio chico de las condiciones puede dar un salto, y por qué volver atrás no lo deshace | No. El problema vive de esto |
| 7 | Strogatz | 4.1–4.5: flujos en el círculo, péndulo, luciérnagas | Si la recta se cierra, aparece la oscilación | No. La 4.6 (uniones de Josephson), sí |

**Por qué no cambiás de libro.** Alcanza con saber derivar y con Taylor. Quedan dos preguntas abiertas a propósito: si la solución existe y si es única.

### Qué buscar

**Strogatz 2.2.** Tapá las fórmulas y mirá sólo el gráfico de la velocidad contra la posición. ¿Hacia dónde va cada punto? Después comprobá con la cuenta de 2.4.

**Strogatz 3.1 a 3.4.** No memorices tres nombres. En cada caso preguntate qué cantidad de equilibrios hay antes y después, y qué simetría o condición obliga a que sea así.

**Strogatz 3.6.** Seguí el camino de ida y el de vuelta con dos colores. Si no coinciden, encontraste lo importante.

### Problema 1. El lago que se pone verde de un día para el otro

**Por escribir.** Un lago recibe fertilizante de los campos durante años y sigue transparente. Un verano se vuelve verde, y bajar el fertilizante al nivel del año anterior no lo limpia. ¿Cuánto hay que bajarlo?
Junta los puntos fijos, su estabilidad, la bifurcación que borra un equilibrio y la diferencia entre ir y volver.

## Fase 2. El dibujo de todos los movimientos

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 8 | Strogatz | 5.1 y 5.2: sistemas lineales y su clasificación | Los autovalores, vueltos dibujo: nodos, sillas, espirales y centros | No. La 5.3 (historias de amor) es un juego; vale la pena |
| 9 | Strogatz | 6.1 y 6.2: retratos de fase, existencia y consecuencias topológicas | Dos trayectorias no se cruzan. En un plano, eso limita muchísimo | No |
| 10 | Strogatz | 6.3 y 6.4: puntos fijos y linealización, conejos contra ovejas | Armar el dibujo completo a partir de lo que pasa cerca de unos pocos puntos | No |
| 11 | Strogatz | 6.5, sistemas conservativos | El potencial que dibujabas en mecánica, ahora con la velocidad al lado | No |
| 12 | Strogatz | 6.6 y 6.7: sistemas reversibles, péndulo | El péndulo entero, sin suponer que oscila poco | No |
| 13 | Strogatz | 6.8, teoría del índice | Contar vueltas alrededor de un punto para saber qué no puede pasar | Sí. Es linda y corta |

**Por qué no cambiás de libro.** El álgebra que hace falta ya la leíste en Simmons, § 55 y 56, y en Apostol II, capítulo 4. Al terminar 6.3 vas a tener una lista de cosas creídas y no demostradas. Esa lista abre la fase que sigue.

### Qué buscar

**Strogatz 6.2.** Buscá el argumento que va de «hay una sola solución por cada punto» a «las trayectorias no se cruzan». Preguntate si vale igual en tres dimensiones.

**Strogatz 6.3.** Linealizar casi siempre funciona. Marcá en qué casos el libro avisa que puede engañar.

**Strogatz 6.7.** Seguí la curva que separa oscilar de dar vueltas. ¿Cuánto tarda un péndulo que se mueve justo por ella?

### Problema 2. El satélite que siempre mira a la Tierra

**Por escribir.** La gravedad tira un poco más de la punta de un satélite alargado que está más cerca, y eso lo endereza. ¿Qué golpe aguanta sin empezar a dar vueltas? Y si las da, ¿cuál de las dos puntas termina abajo?
Junta los momentos de inercia, el plano de fases de un sistema conservativo, la curva que separa los movimientos y el efecto de un rozamiento chico.

## Fase 3. Qué quiere decir cerca

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 14 | Pugh | 1.2 y 1.3: cortaduras, espacio euclídeo | Qué son los números reales y por qué no tienen agujeros. De eso cuelga toda la fase | La construcción con cortaduras, sí. El supremo, no |
| 15 | Pugh | 2.1 y 2.2: espacios métricos, continuidad | «Cerca» sin decir de qué se habla: puntos, curvas o funciones | No |
| 16 | Pugh | 2.3, topología de un espacio métrico | Abiertos y cerrados. Es el vocabulario de todo lo que sigue | No |
| 17 | Pugh | 2.4, compacidad | Cuándo una sucesión que da vueltas tiene que acumularse en algún lado | No. Es el corazón de la fase |
| 18 | Pugh | 2.5, conexión | Por qué no se puede pasar de un lado al otro sin cruzar. El argumento de la recta, sin la recta | No |
| 19 | Pugh | 2.6 y 2.7: otros conceptos métricos, cubrimientos | La compacidad vista de otra manera. La usan los teoremas sobre funciones de la fase 4 | No |

**Por qué cambiás de libro.** Strogatz usó varias veces que dos soluciones cercanas siguen cercanas y que un límite cae donde tiene que caer. Para demostrarlo falta un idioma. Pugh lo arma desde cero. La sección 2.8 se deja para la fase 7, donde aparece en la física.

### Qué buscar

**Pugh 2.1.** Volvé a la pregunta que dejó Gelfand y Fomin, § 1: hay más de una manera de decir que dos curvas están cerca. Escribí dos distancias distintas entre las mismas funciones.

**Pugh 2.4.** En cada demostración, marcá el renglón exacto donde se usa la compacidad. Después sacala y buscá un ejemplo donde el teorema se caiga.

**Pugh 2.5 y 2.7.** Compará qué da cada idea: una asegura que hay un cero; la otra, que hay un máximo.

### Problema 3. La mesa que renguea

**Por escribir.** Una mesa cuadrada de cuatro patas iguales baila sobre un piso irregular. ¿Alcanza con girarla para que quede firme? ¿Qué tiene que cumplir el piso, y sirve para una mesa rectangular?
Junta la continuidad, la conexión y la compacidad, y obliga a decir cuál hace cada parte del trabajo.

## Fase 4. Una función es un punto

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 20 | Pugh | 4.1, convergencia uniforme y el espacio de las funciones continuas | Una función entera pasa a ser un punto de un espacio, y ese espacio es completo | No |
| 21 | Pugh | 4.2, series de potencias | Un primer uso de lo anterior | Sí, si leíste Apostol I, 11.1–11.6 |
| 22 | Pugh | 4.3, compacidad y equicontinuidad | Cuándo una familia de curvas tiene una que converge. Es la compacidad de la fase 3, para funciones | No |
| 23 | Pugh | 4.4, aproximación uniforme | Toda función continua se deja imitar por polinomios | No, pero alcanza con una de las demostraciones |
| 24 | Pugh | 4.5, contracciones y ecuaciones diferenciales | Lo que quedó pendiente desde la lectura 3: existe la solución, y es una sola | No |
| 25 | Teschl | 2.1 y 2.2: puntos fijos, existencia y unicidad | El mismo teorema para sistemas de cualquier tamaño, con las hipótesis a la vista | No. La 2.3, sí: el autor mismo dice que se puede saltear |
| 26 | Teschl | 2.4 y 2.6: dependencia de las condiciones iniciales, cuánto dura una solución | Cuánto pueden separarse dos soluciones. La cota crece como una exponencial, y la fase 6 vive de eso | No. La 2.5 vuelve en la fase 8 |
| 27 | Teschl | 2.7, método de Euler y teorema de Peano | Qué queda si se pide menos: existe solución, pero puede haber varias | Sí. Es el mejor uso de la lectura 22 |
| 28 | Pugh | 4.6–4.8: funciones analíticas, continuas sin derivada en ningún punto, espacios de funciones no acotadas | Rarezas que muestran hasta dónde llega la intuición | Sí. La 4.7 es la más sorprendente |

**Por qué cambiás de libro.** Pugh llega al teorema como remate del análisis. Teschl empieza donde él termina y lo pone a trabajar: qué pasa si se cambia el dato inicial y hasta cuándo vale la solución. Son las dos preguntas que Strogatz necesita.

### Qué buscar

**Pugh 4.1.** Buscá por qué el límite uniforme de funciones continuas es continuo. Es un argumento de tres pedazos que vas a reconocer muchas veces.

**Pugh 4.5 y Teschl 2.1.** La demostración es una receta: probar, corregir, repetir. Hacé los tres primeros pasos con $\dot x = x$, $x(0)=1$, y mirá qué serie aparece.

**Teschl 2.4.** Compará la cota con lo que pasa de verdad en $\dot x = -x$. Una cota puede ser cierta y muy pesimista.

### Problema 4. El avión que se oye donde ya no está

**Por escribir.** Oís un avión, mirás hacia el ruido y no está ahí. ¿Dónde estaba cuando salió el sonido que te llega? ¿Hay siempre una respuesta, y una sola? ¿Qué pasa si vuela más rápido que el sonido?
Junta una contracción, un espacio completo y la pregunta de qué se rompe cuando falta una hipótesis. Prepara los potenciales retardados del electromagnetismo.

## Fase 5. Lo que late solo

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 29 | Strogatz | 7.1 y 7.2: ciclos límite, cómo descartarlos | Una oscilación que se elige a sí misma, sin que nadie marque el ritmo | No |
| 30 | Teschl | 3.1 y 3.2: exponencial de una matriz, sistemas lineales autónomos | La clasificación de la lectura 8, demostrada y en cualquier dimensión | La forma de Jordan, sí: quedate con el enunciado |
| 31 | Teschl | 6.1–6.4: sistemas dinámicos, flujo, órbitas y conjuntos invariantes, mapa de Poincaré | Palabras precisas para «a dónde va» una trayectoria | No |
| 32 | Teschl | 3.7, sólo el tramo que termina en el corolario 3.27; 6.5 y 6.6: estabilidad y método de Liapunov | Cuándo se le puede creer a la linealización. Es la deuda de la lectura 10 | No. De 3.7 alcanza con el enunciado del corolario |
| 33 | Strogatz | 7.3, teorema de Poincaré–Bendixson | En un plano, encerrar una trayectoria obliga a un equilibrio o a un ciclo | No |
| 34 | Teschl | 7.3, el mismo teorema, demostrado | Usa todo: compacidad, conexión y unicidad. Muestra por qué en el plano no hay caos | La demostración, sí. El enunciado, no |
| 35 | Strogatz | 7.4 y 7.5: sistemas de Liénard, oscilaciones de relajación | Osciladores que cargan de a poco y sueltan de golpe | La 7.4, sí |
| 36 | Strogatz | 8.1–8.3: bifurcaciones en el plano, de Hopf, reacciones químicas que oscilan | Cómo nace una oscilación al mover una perilla | No |
| 37 | Strogatz | 8.4 y 8.5: bifurcaciones globales de ciclos, histéresis en el péndulo forzado | Cómo muere una oscilación. La 8.5 retoma Goldstein 6.6 | La 8.5, sí |

**Por qué cambiás de libro.** Van y vienen a propósito: Strogatz muestra el fenómeno y Teschl lo demuestra enseguida. La 7.6 de Strogatz se saltea acá. Va en la fase 8, junto a la misma idea en Goldstein.

### Qué buscar

**Teschl 6.2 y 6.4.** Usan los teoremas de la función inversa y de la función implícita. Tomalos como dados. Marsden–Tromba 3.5 cuenta el segundo, y la demostración llega con Pugh 5, en la etapa 15.

**Strogatz 7.3.** Para usar el teorema hay que construir una región de la que nada sale. Fijate cómo se la dibuja, y qué se hace con el punto fijo que queda adentro.

**Strogatz 8.2.** Hay dos maneras de que nazca una oscilación: de a poco o de golpe. Relacionalas con la ida y la vuelta de 3.6.

### Problema 5. La puerta que chirría si la abrís despacio

**Por escribir.** Una puerta vieja chirría cuando la abrís despacio y se calla si la abrís rápido. ¿Por qué, y desde qué velocidad se calla? Lo mismo hace sonar un violín y vibrar un freno.
Junta la estabilidad de un equilibrio, la bifurcación que hace nacer un ciclo y las oscilaciones de relajación.

## Fase 6. Saber la ley y no poder predecir

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 38 | Strogatz | 8.6 y 8.7: osciladores acoplados y cuasiperiodicidad, mapas de Poincaré | Mirar un movimiento sólo una vez por vuelta: un flujo se vuelve una lista de puntos | No |
| 39 | Strogatz | 9.1 y 9.2: la rueda de agua caótica, propiedades simples de las ecuaciones de Lorenz | Un aparato real, y lo que se puede decir de él antes de simular nada | No. La deducción de 9.1, sí |
| 40 | Strogatz | 9.3 y 9.4: caos en un atractor extraño, mapa de Lorenz | Nada se repite y nada se escapa. Un truco vuelve ese lío una curva | No |
| 41 | Teschl | 8.1 y 8.2: conjuntos atractores, la ecuación de Lorenz | Demostrar que todo entra en una región y que el volumen se achica a cero | No |
| 42 | Strogatz | 9.5 y 9.6: otros parámetros, mensajes secretos | El caos no está siempre: va y viene con la perilla | La 9.6, sí |
| 43 | Strogatz | 10.1–10.3: puntos fijos de un mapa, mapa logístico | El caos en una sola variable y una cuenta que se hace a mano | No |
| 44 | Strogatz | 10.4 y 10.5: ventanas periódicas, exponente de Liapunov | Un número que dice cuánto dura una predicción | No |
| 45 | Strogatz | 10.6, universalidad y experimentos | Los mismos números en sistemas que no tienen nada que ver | No |
| 46 | Strogatz | 10.7, renormalización | Por qué los números son los mismos. La idea vuelve en grande en la etapa 14 | Sí. Es difícil, y nada de la etapa depende de ella |

**Por qué cambiás de libro.** Una sola vez. Strogatz muestra el atractor y Teschl prueba lo que se puede probar con dos herramientas que ya tenés: la función de Liapunov y el volumen que arrastra un flujo. Compará con Goldstein 9.9, donde ese volumen no cambia.

### Qué buscar

**Strogatz 9.3.** Separá tres cosas que se suelen mezclar: que la ley sea exacta, que el movimiento parezca desordenado y que dos comienzos casi iguales se separen.

**Teschl 8.2.** Encontrá el signo del que depende todo. ¿Qué pasaría con el volumen si no hubiera rozamiento?

**Strogatz 10.5.** Si medís diez veces mejor, ¿la predicción dura diez veces más? Hacé la cuenta antes de seguir.

### Problema 6. La canilla que gotea

**Por escribir.** Una canilla gotea pareja. La abrís un poco más y las gotas caen de a pares; un poco más, y el ritmo parece al azar. Con una lista de tiempos entre gotas, ¿cómo sabés si es ruido o caos? ¿Cuántas gotas por adelantado podés predecir?
Junta el mapa de Lorenz, la duplicación del período, el exponente de Liapunov y la universalidad.

## Fase 7. El polvo que queda

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 47 | Strogatz | 11.1 y 11.2: conjuntos numerables y no numerables, conjunto de Cantor | Un conjunto sin largo que tiene tantos puntos como la recta | No |
| 48 | Pugh | 1.4, cardinalidad; 2.8, conjuntos de Cantor | Lo mismo con demostraciones. La definición ya no habla de sacar tercios: habla de compacidad y conexión | No |
| 49 | Strogatz | 11.3–11.5: dimensión de fractales, por cajas, puntual y de correlación | Medir lo que no es ni línea ni superficie | La 11.5, sí, si no vas a mirar datos |
| 50 | Teschl | 10.2, puntos fijos y periódicos; 11.3 y 11.4: definición de caos, conjuntos de Cantor y mapa carpa | Una definición de caos, y un caso donde se demuestra. Los puntos que no se escapan forman un Cantor | No |
| 51 | Teschl | 11.5, dinámica simbólica | Cambiar cada trayectoria por una lista de letras. Avanzar en el tiempo es borrar la primera | No |
| 52 | Strogatz | 12.1 y 12.2: los ejemplos más simples, mapa de Hénon | Estirar y plegar, como una masa. De ahí salen los atractores extraños | No |
| 53 | Strogatz | 12.3–12.5: Rössler, reconstruir un atractor a partir de datos, oscilador forzado de dos pozos | Encontrar el atractor midiendo una sola cosa | No |
| 54 | Pugh | 2.9 y 2.10: más sobre conjuntos de Cantor, completar un espacio | La mejor vidriera de la topología de la fase 3 | Sí. Es por gusto |

**Por qué cambiás de libro.** El conjunto de Cantor aparece tres veces: como curiosidad en Strogatz, como teorema en Pugh y como consecuencia de una dinámica en Teschl. Cada vuelta contesta algo que la anterior dejó abierto. La sección 11.6 de Teschl se deja: usa teoría de la medida, que llega en la etapa 11.

### Qué buscar

**Pugh 2.8.** Anotá las propiedades que definen un conjunto de Cantor. Tenelas al lado cuando leas Teschl 11.4: las comprueba una por una.

**Teschl 11.3.** La definición no nombra la sensibilidad a los comienzos: la demuestra. ¿De qué dos condiciones sale?

**Strogatz 12.1.** Estirar separa puntos y plegar los mantiene juntos. Buscá las dos cosas en cada ejemplo del capítulo.

### Problema 7. La bolita entre tres postes

**Por escribir.** Una bolita rebota entre tres postes redondos y casi siempre termina yéndose. ¿Con qué comienzos no se va nunca? ¿Cuánto se achica la duda sobre por dónde sale si apuntás diez veces mejor?
Junta el conjunto de Cantor, la lista de letras de la dinámica simbólica, la dimensión y el exponente de Liapunov.

## Fase 8. Un empujón chico durante mucho tiempo

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 55 | Teschl | 2.5, teoría de perturbaciones regular | La receta directa: escribir la solución como serie en lo que es chico. Vale en un tiempo fijo | No. Es corta |
| 56 | Strogatz | 7.6, osciladores débilmente no lineales | Por qué esa receta falla a la larga, y cómo se arregla separando el tiempo rápido del lento | No |
| 57 | Goldstein | 10.6 y 10.7, en repaso: variables acción-ángulo | El punto de partida: el sistema que sí se resuelve | Sí, si podés decir qué se conserva y qué avanza parejo |
| 58 | Goldstein | 12.1 y 12.2: introducción, perturbaciones dependientes del tiempo | Lo que era constante empieza a moverse muy despacio | No |
| 59 | Goldstein | 12.3, ejemplos | El método en casos concretos | No |
| 60 | Olver | 3.2, series de Fourier, en repaso | La sección que sigue escribe la perturbación como suma de armónicos en los ángulos | Sí, si podés escribir la serie de una función periódica y decir qué es su primer término |
| 61 | Goldstein | 12.4, perturbaciones independientes del tiempo | Promediar bien. Al final aparecen divisiones por números que pueden ser casi cero | No. Es el corazón de la fase |
| 62 | Goldstein | 12.5, invariantes adiabáticos | Lo que se conserva cuando las condiciones cambian de a poco | No |

**Por qué cambiás de libro.** Es una sola idea contada en tres idiomas. Teschl dice cuándo vale; Strogatz muestra cómo falla en un oscilador; Goldstein la lleva a los planetas. Olver entra justo antes de que Goldstein expanda en armónicos.

### Qué buscar

**Strogatz 7.6.** Encontrá el término que crece con el tiempo sin que la solución crezca. Ése es el culpable, y todo el método consiste en no dejarlo nacer.

**Goldstein 12.2 y 12.3.** Separá lo que oscila de lo que se acumula. Una fuerza diminuta puede no hacer nada, o puede cambiar una órbita entera.

**Goldstein 12.4.** Mirá los denominadores. ¿Qué relación entre dos frecuencias los hace cero? Anotala: es la puerta a la fase 9.

### Problema 8. El satélite que pasa siempre a la misma hora

**Por escribir.** Hay satélites que fotografían cada lugar siempre a la misma hora, con las sombras iguales. La Tierra no es una esfera perfecta, y ese defecto tuerce de a poco el plano de la órbita. ¿Con qué inclinación conviene lanzarlos?
Junta las variables acción-ángulo de Kepler, el promedio sobre una vuelta y un efecto mínimo que se acumula.

## Fase 9. Qué sobrevive del orden

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 63 | Goldstein | 11.1 y 11.2: movimiento periódico, perturbaciones y teorema de Kolmogorov, Arnold y Moser | Qué les pasa a los toros de la fase 8 cuando la perturbación no es cero | No |
| 64 | Teschl | 8.4, desde que define «completamente integrable»; 8.6, el teorema KAM | El enunciado preciso y un ejemplo de juguete. El autor no lo demuestra, y lo dice | No |
| 65 | Goldstein | 11.3 y 11.4: atractores, trayectorias caóticas y exponentes de Liapunov | Lo que ya viste en Strogatz, con el idioma de este libro | Sí, si te alcanza una hojeada |
| 66 | Goldstein | 11.5 y 11.6: mapas de Poincaré, el hamiltoniano de Hénon–Heiles | Ver en un solo dibujo islas de orden rodeadas de caos, sin rozamiento | No. Es la imagen de la etapa |
| 67 | Teschl | 3.4 y 3.6: sistemas lineales generales, sistemas periódicos | Cuándo una hamaca se vuelve inestable si se la bombea a ritmo | La 3.4, por arriba. La 3.6, no |
| 68 | Goldstein | 11.7: bifurcaciones, oscilador amortiguado y forzado, resonancia paramétrica | Lo anterior, en un oscilador real | No |
| 69 | Goldstein | 11.8 y 11.9: ecuación logística, fractales y dimensión | Repaso | Sí. Ya lo leíste mejor en Strogatz 10 y 11 |
| 70 | Strogatz | Cap. 13, el modelo de Kuramoto | Epílogo: muchos osciladores distintos que de pronto laten juntos. Del desorden sale orden | Sí, pero sería una pena |

**Por qué cambiás de libro.** Goldstein trae la física: sistemas sin rozamiento, que no tienen atractores. Teschl entra dos veces, a darle un enunciado exacto a KAM y la teoría que hay detrás de la resonancia paramétrica. Strogatz cierra la etapa que abrió.

### Qué buscar

**Goldstein 11.2 y Teschl 8.6.** Buscá qué frecuencias sobreviven. No alcanza con que no coincidan: tienen que estar lejos de coincidir, y hay una fórmula para «lejos». Compará con los denominadores de Goldstein 12.4.

**Goldstein 11.6.** Mirá la misma figura para distintas energías. ¿Qué dibuja una trayectoria ordenada, y qué dibuja una caótica?

**Teschl 3.6.** Hay un solo número que decide si todo queda acotado. Fijate cómo se calcula mirando nada más que un período.

### Problema 9. Los huecos entre los asteroides

**Por escribir.** Entre Marte y Júpiter hay miles de asteroides, pero faltan los que darían tres vueltas justo mientras Júpiter da una. ¿Qué los sacó de ahí? ¿Y por qué en otras resonancias se amontonan?
Junta las resonancias, los denominadores chicos, los toros que sobreviven y los mapas de Poincaré.

## Qué viene después

La etapa 5 empieza volviendo a Feynman I, con el calor y los gases, y sigue con Callen. Goldstein todavía no se terminó: los capítulos 7 y 13 van en la etapa 8. A Pugh se vuelve en la etapa 15, con el capítulo 5. Lo de las fases 3 y 4 se usa entero en la etapa 11.

---

[El porqué de la etapa](01-05.md#e04-orden-caos-y-análisis-real) · [Mapa de la carrera](../README.md) · [Qué se comprobó de este plan](04-reading-plan-notes.md)
