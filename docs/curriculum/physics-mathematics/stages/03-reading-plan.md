# Etapa 3: qué leer, libro en mano

La etapa empieza en **Marsden–Tromba, sección 4.3**, y termina en el **capítulo 7 de Olver**. Griffiths es el hilo. Los otros libros entran justo antes de que él use su matemática. Son 60 lecturas en nueve fases.

Al terminar vas a poder pensar con campos: decir qué los produce, cómo los deciden los bordes y cómo responden a un golpe.

Empezá por la [fase 1](#fase-1-lo-que-brota-y-lo-que-da-vueltas): es matemática, y se lee pensando en agua que corre.

## Las nueve fases

| Fase | Lecturas | Qué vas a poder hacer | Problema de cierre (todos por escribir) |
|---|---|---|---|
| 1. Lo que brota y lo que da vueltas | 8 | Saber qué pasa adentro de una región mirando sólo su borde | El aparato que mide un área recorriendo el borde |
| 2. Cargas quietas | 8 | Encontrar un campo por simetría, por energía o con cargas imaginarias | La nube que se mide desde el suelo |
| 3. Sumar senos | 7 | Escribir casi cualquier función como suma de ondas, y decir en qué sentido vale | Los fantasmas de una foto comprimida |
| 4. El borde decide | 8 | Resolver una ecuación en derivadas parciales a partir de lo que pasa en el borde | El corazón visto desde la piel |
| 5. El campo dentro de la materia | 5 | Separar lo que pone la fuente de lo que responde el material | La sal que el agua deshace |
| 6. Corrientes quietas | 6 | Calcular campos magnéticos y entender para qué sirve el potencial vector | La partícula que no llega al ecuador |
| 7. Imanes | 5 | Explicar qué hace un material cerca de un imán | La rana que flota |
| 8. Lo que cambia con el tiempo | 6 | Llegar a las ecuaciones de Maxwell y saber qué agrega cada término | El cable cortado bajo la vereda |
| 9. La respuesta a un golpe | 7 | Resolver una ecuación para una fuente puntual y armar con eso cualquier otra | El telegrama que llega borroso |

## Cómo se usa

- **Una lectura por vez, de arriba hacia abajo.** La última columna dice cuáles se saltean y cómo darte cuenta.
- **Griffiths se lee con lápiz.** Rehacé los dibujos. Si una cuenta te frena, marcala, leé el resultado y seguí.
- **Los ejercicios de los libros no son obligatorios.** Para eso está el problema que cierra cada fase: uno solo, en papel, como un parcial. Acá figura nada más que la idea.

## Tus ediciones

| Libro | A qué edición corresponden los números |
|---|---|
| Marsden y Tromba, *Cálculo vectorial* | 6.ª en inglés |
| Griffiths, *Introduction to Electrodynamics* | 5.ª, de Cambridge (2023) |
| Olver, *Introduction to Partial Differential Equations* | La de Springer (2014) |
| Feynman II | El original en inglés |
| Goldstein, Poole y Safko, *Classical Mechanics* | 3.ª en inglés |

Los títulos en castellano son traducción propia. Si algo no coincide con tu libro, buscá por tema.

**Si no conseguís Griffiths,** David Tong publica gratis sus [notas de electromagnetismo](https://davidtong.org/teaching/electromagnetism/), en inglés. Son más cortas y no separan variables.

**Si no conseguís Olver,** David Skinner publica gratis sus [notas de métodos matemáticos](https://www.damtp.cam.ac.uk/user/dbs26/1Bmethods.html), en inglés. Con los capítulos 6 y 7 de Simmons al lado, cubren casi todo el camino.

**Feynman II** se lee gratis, en inglés, en el [sitio de Caltech](https://www.feynmanlectures.caltech.edu/II_toc.html).

## Antes de empezar

La etapa cuenta con las ondas y las ecuaciones diferenciales de la etapa 1, y con las integrales múltiples y los autovalores de la etapa 2. Estas preguntas son para hacerse de memoria. Si una no sale, releé sólo lo que dice al lado. No frenan nada.

| Pregunta | Si no sale |
|---|---|
| ¿Hacia dónde apunta el gradiente, y qué mide su tamaño? | Marsden–Tromba 2.6 |
| ¿De dónde sale el $r^2\sin\theta$ al integrar en esféricas? | Marsden–Tromba 1.4 y 6.2 |
| ¿Por qué los autovectores de una matriz simétrica son perpendiculares? | Apostol II, 5 |
| ¿Qué soluciones tiene $y''+k^2y=0$, y cuáles valen cero en dos puntos dados? | Simmons, § 17 |
| ¿Cómo se escribe una onda que viaja, y cómo una que se queda en su lugar? | King, 5 y 6 |

## Fase 1. Lo que brota y lo que da vueltas

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 1 | Marsden–Tromba | 4.3 y 4.4: campos vectoriales, divergencia y rotor | Las dos preguntas que se le hacen a cualquier campo: si brota y si gira | No |
| 2 | Marsden–Tromba | 7.1 y 7.2: integrales sobre curvas | Sumar un campo a lo largo de un camino. Es el trabajo, visto de nuevo | La 7.1, sí, si podés calcular la masa de un alambre |
| 3 | Marsden–Tromba | 7.3 y 7.4: superficies con parámetros y su área | Antes de sumar sobre una superficie hay que saber describirla | Sí, si podés obtener el área de una esfera con dos ángulos |
| 4 | Marsden–Tromba | 7.5 y 7.6: integrales sobre superficies | El flujo: cuánto atraviesa una superficie. Va a aparecer en casi todas las leyes de la etapa | No |
| 5 | Marsden–Tromba | 8.1 y 8.2: teoremas de Green y de Stokes | Lo que da vueltas en el borde es la suma de lo que gira adentro | No |
| 6 | Marsden–Tromba | 8.3, campos conservativos | Cuándo un campo es el gradiente de algo. De ahí sale el potencial | No |
| 7 | Marsden–Tromba | 8.4, teorema de Gauss | Lo que sale por el borde es la suma de lo que brota adentro | No |
| 8 | Griffiths | 1.1–1.4, análisis vectorial | Lo mismo, con la notación de la física y en esféricas y cilíndricas | Las secciones que reconozcas, sí. Quedate con 1.3 y 1.4 |

**Por qué cambiás de libro.** Marsden–Tromba demuestra los teoremas; Griffiths los usa desde su segundo capítulo. Los leés seguidos porque los tres teoremas son el mismo, y se nota sólo si están juntos.

### Qué buscar

**Marsden–Tromba 4.4.** Imaginá una ruedita con paletas en el agua. Buscá un campo de flechas derechas donde la ruedita gire, y uno que dé vueltas donde no gire.

**Marsden–Tromba 8.1 a 8.4.** Armá una tabla de tres renglones: qué se suma adentro, qué se suma en el borde, qué orientación pide. Agregale el teorema fundamental del cálculo.

**Marsden–Tromba 8.3.** Marcá qué se pide de la región. ¿Qué pasa si tiene un agujero? Guardá esa duda para la fase 6.

### Problema 1. El aparato que mide un área recorriendo el borde

**Por escribir.** Un planímetro es un brazo articulado con una ruedita. Seguís con la punta el borde de una isla en un mapa y marca su superficie. ¿Cómo la sabe?
Junta las integrales sobre curvas, el teorema de Green y un brazo rígido como los de la etapa 2.

## Fase 2. Cargas quietas

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 9 | Griffiths | 2.1, el campo eléctrico | De la fuerza entre dos cargas al campo de cualquier distribución | No |
| 10 | Griffiths | 1.5, la delta de Dirac | Una carga puntual tiene densidad infinita en un punto y nula en los demás. Hace falta un modo de escribirlo | No |
| 11 | Griffiths | 2.2, divergencia y rotor del campo | La ley de Gauss, en sus dos formas. Acá se cobra la fase 1 | No |
| 12 | Griffiths | 1.6 y 2.3: campos y potenciales, el potencial eléctrico | Cambiar tres componentes por un solo número en cada punto | No |
| 13 | Griffiths | 2.4, trabajo y energía | Dónde está la energía: en las cargas o en el campo | No |
| 14 | Griffiths | 2.5, conductores | Cargas que se acomodan solas hasta anular el campo adentro | No |
| 15 | Griffiths | 3.1, la ecuación de Laplace | Donde no hay cargas, el borde alcanza para saber todo | No. Es el corazón de la fase |
| 16 | Griffiths | 3.2, el método de las imágenes | Inventar cargas que no existen y tener derecho a hacerlo | No |

**Por qué no cambiás de libro.** La matemática ya la leíste. Sólo volvés dos veces al capítulo 1 de Griffiths, a buscar una herramienta justo cuando hace falta: por eso no está todo leído en la fase 1.

### Qué buscar

**Griffiths 1.5.** La delta sólo tiene sentido adentro de una integral. En cada fórmula, preguntate qué integral está esperando. Recién en la fase 9 vas a verla definida con cuidado.

**Griffiths 2.2.** La ley de Gauss vale siempre, pero sirve para calcular en pocos casos. Buscá qué tienen en común.

**Griffiths 3.1.** Buscá el argumento de unicidad y fijate qué pide saber en el borde. El método de las imágenes no es un truco: se apoya entero en ese teorema.

### Problema 2. La nube que se mide desde el suelo

**Por escribir.** Con el campo eléctrico medido en varios puntos del suelo, antes y después de un rayo, ¿cuánta carga había en la nube, a qué altura, y cuánta energía se fue?
Junta la superposición, el suelo como conductor, las cargas imagen y la energía.

## Fase 3. Sumar senos

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 17 | Olver | Cap. 1, qué es una ecuación en derivadas parciales | Qué cuenta como solución, y qué hay que dar además de la ecuación | No, pero alcanza una lectura rápida |
| 18 | Olver | 2.1 y 2.2: ondas quietas, transporte y ondas que viajan | El caso más simple: algo que se mueve sin cambiar de forma | No |
| 19 | Olver | 2.3, transporte no lineal y choques | Qué pasa cuando lo de atrás alcanza a lo de adelante, como en un embotellamiento | Sí |
| 20 | Olver | 2.4, la ecuación de onda y la fórmula de d'Alembert | Las ondas de la etapa 1, ahora con la solución entera en una línea | No |
| 21 | Olver | 3.1 y 3.2: por qué aparecen los senos, series de Fourier | De un anillo que se enfría a la idea de sumar ondas | No |
| 22 | Olver | 3.3 y 3.4: derivar, integrar y cambiar de escala | Qué operaciones se pueden hacer término a término y cuáles rompen la serie | No |
| 23 | Olver | 3.5, convergencia | Tres maneras distintas de «dar lo mismo». Es la parte de matemática por sí misma | No, aunque las demostraciones más largas pueden esperar una segunda pasada |

**Por qué cambiás de libro.** Griffiths planteó la ecuación de Laplace y en la sección que sigue la va a resolver sumando infinitos senos. Olver explica de dónde salen y cuándo esa suma está permitida. Griffiths vuelve en la fase 4.

### Qué buscar

**Olver 3.1.** Compará con los modos normales de la etapa 2. ¿Qué hace acá el papel de la matriz, y qué el de los autovectores?

**Olver 3.2.** Los coeficientes son productos interiores. Tené a mano Apostol II, capítulo 1: es la misma proyección, con funciones en vez de flechas.

**Olver 3.5.** Hacé una función con un salto y seguila en las tres convergencias. Anotá también cómo se achican los coeficientes según cuán suave sea la función.

### Problema 3. Los fantasmas de una foto comprimida

**Por escribir.** Una foto muy comprimida muestra ecos junto a los bordes nítidos. ¿De dónde salen, y se van si se guardan más detalles? ¿Por qué se usan cosenos y no senos?
Junta los coeficientes de una función con saltos, la extensión par y las distintas formas de convergencia.

## Fase 4. El borde decide

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 24 | Olver | 4.1, difusión y calor | El método de separar variables, en una barra que se enfría | No |
| 25 | Olver | 4.2, la ecuación de onda en un intervalo | La cuerda de King, con condiciones iniciales cualesquiera | Sí, si podés escribir cómo se mueve una cuerda soltada con cualquier forma |
| 26 | Olver | 4.3, las ecuaciones de Laplace y Poisson en el plano | La teoría de lo que Griffiths usa en la lectura 28 | No |
| 27 | Olver | 4.4, clasificación | Por qué el calor, las ondas y el equilibrio se comportan tan distinto | No, pero alcanza con la idea de cada tipo |
| 28 | Griffiths | 3.3.1, separación en coordenadas cartesianas | Volver a la física con la herramienta lista | No |
| 29 | Griffiths | 3.3.2, separación en coordenadas esféricas | En una esfera, los polinomios de Legendre hacen el papel de los senos | No |
| 30 | Griffiths | 3.4, desarrollo multipolar | De lejos, cualquier distribución es una carga, después un dipolo, después… | No |
| 31 | Feynman II | 12, Análogos electrostáticos (*Electrostatic analogs*) | La misma ecuación con otros nombres: calor, membranas, fluidos | Sí, pero ayuda en el problema |

**Por qué cambiás de libro.** Olver resuelve en general y Griffiths, enseguida, en un caso con cargas. Feynman cierra mostrando cuántas cosas distintas acabás de resolver.

**Una deuda.** Griffiths usa los polinomios de Legendre casi sin decir de dónde salen. La respuesta completa llega en la etapa 7, con Olver 12. Si no querés esperar, está en la sección 3.3.1 de las notas de Skinner.

### Qué buscar

**Olver 4.1.** Seguí un detalle fino y uno grueso de la temperatura inicial. ¿Cuál desaparece primero? Eso explica por qué el calor alisa y no tiene marcha atrás.

**Olver 4.3.** Buscá la propiedad del promedio y el principio del máximo. Después volvé a Griffiths 3.1: ahí ya los habías visto, sin esos nombres.

**Griffiths 3.4.** Fijate qué cambia si movés el origen. Una propiedad que depende de dónde te parás merece desconfianza.

### Problema 4. El corazón visto desde la piel

**Por escribir.** Un electrocardiograma mide la actividad del corazón con electrodos en la piel. ¿Qué se puede saber desde afuera, dónde conviene ponerlos y qué se pierde? Tomá el cuerpo como una esfera.
Junta el dipolo, la separación en esféricas y un borde del que no sale corriente.

## Fase 5. El campo dentro de la materia

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 32 | Griffiths | 4.1, polarización | Qué le hace un campo a un átomo, y a una molécula ya torcida | No |
| 33 | Griffiths | 4.2, el campo de un objeto polarizado | Muchos dipolos chicos equivalen a cargas en la superficie y adentro | No |
| 34 | Griffiths | 4.3, el desplazamiento eléctrico | Un campo que sólo mira las cargas que pusiste vos | No. La 4.3.4 se puede saltear |
| 35 | Griffiths | 4.4.1 y 4.4.2: dieléctricos lineales y problemas de borde | El caso más común. Vuelve la ecuación de Laplace, con dos materiales | No |
| 36 | Griffiths | 4.4.3 y 4.4.4: energía y fuerzas en dieléctricos | Cuánto cuesta poner una carga en un medio, y por qué el material es atraído | No |

**Por qué no cambiás de libro.** Es el dipolo de la lectura 30, repetido muchas veces, y la ecuación de Laplace con un borde más. Los otros libros descansan.

### Qué buscar

**Griffiths 4.2.** Las cargas ligadas no son un artificio. Dibujá una fila de dipolos y buscá dónde no se cancelan.

**Griffiths 4.3.** El desplazamiento cumple una ley de Gauss, pero su rotor puede no ser nulo. Buscá la advertencia y pensá un caso en que confundirlo con el campo te haga equivocar.

### Problema 5. La sal que el agua deshace

**Por escribir.** Un grano de sal se deshace en agua y no en aceite. ¿Cuánta energía cuesta separar sus cargas en cada uno? ¿Y cuánto le cuesta a un ion cruzar la membrana de una célula?
Junta la polarización, el desplazamiento y la energía en un dieléctrico.

## Fase 6. Corrientes quietas

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 37 | Griffiths | 5.1, la ley de fuerza de Lorentz | Una fuerza que dobla el camino y nunca hace trabajo | No |
| 38 | Griffiths | 5.2, la ley de Biot–Savart | El campo de una corriente que no cambia | No |
| 39 | Griffiths | 5.3, divergencia y rotor del campo magnético | La ley de Ampère. El campo eléctrico brota; éste da vueltas | No |
| 40 | Griffiths | 5.4, el potencial vector | Como el campo magnético no brota de ningún lado, es el rotor de otro campo | No |
| 41 | Feynman II | 15, El potencial vector (*The vector potential*) | Preguntarse si ese potencial es real o un truco de cálculo | No. Si nombra cuántica o campos que cambian, seguí de largo |
| 42 | Feynman II y Goldstein | Feynman II, 19, El principio de mínima acción; después releé Goldstein 1.5 | La mínima acción de la etapa 2, contada con campos. En Goldstein, la fuerza magnética que habías tomado como dada | Goldstein, sí, si ya sabés qué lagrangiano da la fuerza de Lorentz |

**Por qué cambiás de libro.** Griffiths presenta el potencial vector como herramienta. Feynman discute qué significa, con el formalismo fresco. Y Goldstein 1.5 había quedado a medias: recién con este potencial se entiende.

### Qué buscar

**Griffiths 5.3.** Tené a mano Marsden–Tromba 8.2. Compará con la fase 2, renglón por renglón: qué ley habla de flujo, cuál de circulación, cuál es nula.

**Griffiths 5.4.** Muchos potenciales dan el mismo campo. Escribí dos distintos para un campo uniforme y encontrá qué los une.

**Feynman II, 15.** Pensá en una bobina larguísima. Afuera el campo es nulo y el potencial no. Ahora volvé a la duda de la lectura 6, la región con un agujero.

### Problema 6. La partícula que no llega al ecuador

**Por escribir.** Del espacio llegan partículas cargadas de todos lados, pero cerca del ecuador faltan las más lentas. ¿Qué zona de la Tierra les está prohibida, según su velocidad?
Junta la fuerza de Lorentz, el potencial vector de un dipolo y una coordenada cíclica, como en la etapa 2.

## Fase 7. Imanes

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 43 | Griffiths | 6.1, magnetización | Tres maneras en que un material responde a un imán | No |
| 44 | Griffiths | 6.2, el campo de un objeto magnetizado | Muchas corrientes chicas equivalen a una que corre por la superficie | No |
| 45 | Griffiths | 6.3, el campo auxiliar H | El papel que hacía el desplazamiento, ahora con corrientes | No |
| 46 | Griffiths | 6.4, medios lineales y no lineales | De un material que apenas responde a uno que recuerda lo que le pasó | No |
| 47 | Goldstein | 5.9, cargas que giran en un campo magnético | Un imán atómico no se alinea: gira como un trompo. Vuelve con el espín, en la etapa 6 | Sí, si la leíste en la etapa 2 |

**Por qué cambiás de libro.** Cambiás una sola vez, al final. El capítulo de Griffiths no pide nada nuevo: repite la forma de la fase 5. Goldstein cierra algo pendiente, porque la 5.9 usaba el campo magnético antes de que lo estudiaras.

### Qué buscar

**Griffiths 6.1.** Buscá qué signo tiene la fuerza sobre cada tipo de material cuando el campo no es parejo. De ese signo depende todo el problema.

**Griffiths 6.2 y 6.3.** Poné al lado tus notas de la fase 5 y armá un diccionario. Marcá dónde se rompe el parecido.

### Problema 7. La rana que flota

**Por escribir.** Una rana flota quieta adentro de un imán muy potente. ¿Qué campo hace falta, en qué punto se queda, y por qué un pedacito de hierro no podría?
Junta la fuerza sobre un material, la respuesta de cada tipo y lo que Laplace prohíbe en un lugar sin fuentes.

## Fase 8. Lo que cambia con el tiempo

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 48 | Griffiths | 7.1, fuerza electromotriz | Qué empuja a las cargas por un cable, y qué pasa si el cable se mueve | No |
| 49 | Griffiths | 7.2.1 y 7.2.2: ley de Faraday, el campo eléctrico inducido | Un campo eléctrico que da vueltas. Se termina el potencial de la fase 2 | No |
| 50 | Griffiths | 7.2.3 y 7.2.4: inductancia, energía del campo magnético | Por qué una corriente se resiste a cambiar, y dónde guarda su energía | No |
| 51 | Griffiths | 7.3.1–7.3.3, las ecuaciones de Maxwell | El término que faltaba, y por qué la carga no se conservaba sin él. Es la cima de la etapa | No |
| 52 | Griffiths | 7.3.4–7.3.6: carga magnética, Maxwell en la materia, condiciones de borde | Las mismas ecuaciones, listas para usar. La etapa 7 empieza a trabajar con ellas | La 7.3.4, sí |
| 53 | Griffiths | 7.4, el campo de un imán que gira | Un caso para mirar entero | Sí |

**Por qué no cambiás de libro.** La matemática son los teoremas de Stokes y de Gauss, otra vez. Los capítulos siguientes de Griffiths no se leen: esos temas llegan en las etapas 7 y 8, con Zangwill.

### Qué buscar

**Griffiths 7.1 y 7.2.** Hay dos casos que dan el mismo número: se mueve el cable o cambia el campo. Preguntate en cada uno qué fuerza empuja a la carga.

**Griffiths 7.3.2.** Tomá la divergencia de la ley de Ampère antes de leer cómo se corrige. Encontrá vos el problema.

**Griffiths 7.3.3.** Sin cargas ni corrientes, combiná las ecuaciones hasta que quede una sola para el campo eléctrico. Compará con Olver 2.4. ¿A qué velocidad viaja?

### Problema 8. El cable cortado bajo la vereda

**Por escribir.** Un cable coaxil enterrado dejó de andar. Desde una punta mandás un pulso y mirás el eco. ¿A qué distancia está la falla, y es un corte o dos partes que se tocan?
Junta la capacidad, la inductancia, un dieléctrico y la ecuación de onda.

## Fase 9. La respuesta a un golpe

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 54 | Olver | 6.1, funciones generalizadas | La delta de la lectura 10, ahora definida como corresponde | No |
| 55 | Olver | 6.2, funciones de Green en una dimensión | La respuesta a una fuente puntual sirve para armar cualquier otra | No |
| 56 | Olver | 6.3, funciones de Green en el plano | El método de las imágenes vuelve, y se entiende qué calculaba | No |
| 57 | Olver | 7.1, la transformada de Fourier | Qué queda de las series cuando no hay bordes ni períodos | No |
| 58 | Olver | 7.2, derivadas e integrales | Una ecuación diferencial se vuelve una cuenta de álgebra | No |
| 59 | Olver | 7.3, funciones de Green y convolución | Las dos ideas de la fase, juntas | No |
| 60 | Olver | 7.4, la transformada en espacios de Hilbert | La energía repartida en frecuencias, y la desigualdad que en la etapa 6 será la de incertidumbre | No. Los detalles de Hilbert vuelven en la etapa 11 |

**Por qué cambiás de libro.** Griffiths usó tres cosas sin demostrarlas: la delta, las imágenes y la fuente puntual. Olver las ordena. Va último porque ya tenés los ejemplos; antes sería una lista de definiciones. El capítulo 5, sobre métodos numéricos, se saltea.

### Qué buscar

**Olver 6.1.** Seguí la derivada de una función con un salto. Después reconocé en Griffiths las cargas en una superficie, que hacían saltar el campo.

**Olver 6.2.** Buscá la simetría entre el punto donde golpeás y el punto donde mirás. Decila con palabras, sobre una cuerda.

**Olver 7.4.** Un pulso corto necesita muchas frecuencias. Ya lo habías visto con King, en los grupos de ondas. Acá está el teorema.

### Problema 9. El telegrama que llega borroso

**Por escribir.** En 1858 un cable submarino unió Europa y América, y los mensajes llegaban casi ilegibles. ¿Por qué, y cuánto más lento hay que mandar si el cable es el doble de largo?
Junta la respuesta a un golpe, la transformada de Fourier y la convolución. La señal de este cable se difunde como el calor.

## Qué viene después

La etapa 4 usa estas series para perturbar los movimientos de Goldstein, y sigue con el caos y el análisis real. Los libros de ésta no se cierran: Olver 11 y 12 abren la etapa 7, y ahí empieza también Zangwill, que lleva las ecuaciones de Maxwell hasta la luz.

---

[El porqué de la etapa](01-05.md#e03-campos-potenciales-y-fourier) · [Mapa de la carrera](../README.md) · [Qué se comprobó de este plan](03-reading-plan-notes.md)
