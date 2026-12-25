# Notas del plan de lectura de la etapa 11

Para quien mantiene el plan. Quien estudia no necesita leer esto: [su documento es el plan](11-reading-plan.md).

## Estado

- **Escrito por una IA.** Otra IA recorrió el orden como quien estudia: [informe](../../../../odd/research/review-order-stages-10-12.md). Este plan ya tiene sus correcciones, y nadie leyó el resultado. Ninguna persona experta lo revisó.
- **Los doce problemas están por escribir.** Hay una idea para cada uno, sin cuentas hechas. Quien los escriba tiene que ver primero si la idea se sostiene con lo leído hasta esa fase.
- **«Lo que tenés que saber al terminar»** (S24) se escribió con las reglas de [`content/README.md`](../../../../content/README.md#what-one-must-know-at-the-end). El informe no encontró ninguno que adelante un problema. Corrigió uno, en la fase 11: Kato–Rellich alcanza, pero no es obligatorio.
- **El orden es criterio propio.** Se armó con los índices, lo que ya decía E11 y conocimiento general. De los textos gratis se miraron por dentro sólo los lugares que dice este documento. Los libros en papel no se abrieron.

## Qué se hizo con la revisión

Las lecturas pasaron de 81 a 73 y **cambiaron de número desde la 15**. Los números de este documento son los nuevos.

| Punto | Qué se hizo |
|---|---|
| Cinco que salen | Quedan en «Para ir más a fondo»: Teschl 0.4, 2.3 y 5.3, Lebl 6.1 a 6.3 y Giulini. Se buscó en el texto de Teschl: las secciones que pide el plan no citan los teoremas de la 2.3 ni de la 5.3 |
| Tres que se juntan | Axler 6A con 6B y 6C (15); Zill 5.5 con Lebl 3.2 a 3.4 (27); Dyatlov 1.3, para mirar, con 2.1 y 2.2 (42) |
| 6, Teschl 6.2 | Confirmado: usa el teorema 4.12 y el lema 5.6. Se pide sólo la fórmula (6.7) y los valores singulares, que Axler 10D ya define. La (6.7) hace falta: la 6.3 la usa todo el tiempo |
| 7, Fourier y Sobolev | Cada lectura dice qué agrega, y la fase 7 avisa que la transformada vuelve |
| Las cuatro «En física» | Entraron. En la 6 se precisó: el átomo no es un operador acotado, y su continuo recién se prueba en la fase 11 |
| Dónde parar | Al final de la 10, como pide el informe. Pero la 11 y la 12 también tocan a la física: el plan dice qué se pierde. Las etapas 15 y 17 las nombran sin depender de ellas |

## Con qué libros se lee

Regla del 24 de diciembre de 2026 (S20): primero los libros propios, después textos gratis publicados por sus autores o por una universidad. La lista de los trece está en `odd/brief.md`, L18.

| Libro de E11 | Decisión | Razón |
|---|---|---|
| **Stein–Shakarchi**, *Complex Analysis* 2, 3, 5, 6 y 8 | Sale. Lo reemplazan Zill 5.5 (propio), Lebl y Orloff 13 | Zill ya da el cálculo; Lebl da las pruebas; Orloff, la función Gamma, que Lebl no trata |
| **Axler**, *MIRA* 2, 3 y 5 a 11 | Se queda. Se suman 1, 4 y 9 | El autor lo publica en acceso abierto |
| **Hall**, *Quantum Theory for Mathematicians* 6 a 10, 13 y 14 | Sale del camino principal; es el optativo en papel. Lo reemplazan Teschl, Rosenberg y Woit | Teschl está en el sitio del autor y cubre teorema espectral, dominios, Stone y Kato–Rellich |
| **Strichartz** 1 a 5 | Sale. Lo reemplazan las notas de Dyatlov | Son un curso del MIT, completo y con pruebas |

**Libros propios.** Aparecen en tres lecturas de 73, siempre en repaso: Zill 5.5, junto con Lebl, y Simmons § 38 y § 43. Ninguno trata medida, operadores ni distribuciones.

**El costo.** 71 de las 73 lecturas usan un texto gratis en inglés, casi siempre en pantalla. Teschl avisa que su PDF es sólo para uso personal en línea: la aplicación puede enlazarlo, no copiarlo ni redistribuirlo. Axler es CC BY-NC.

### Qué libro conviene comprar, si se quiere papel

**Hall, *Quantum Theory for Mathematicians*,** Springer, GTM 267. No se buscó precio, ISBN ni traducción.

- **Por qué ése.** Cubre las fases 9 a 12 con una sola voz y para físicos. Axler en papel (GTM 282) sería la otra opción: cubre más lecturas, pero se lee bien gratis y trae lo mismo.
- **Correspondencia** (sólo por los títulos del índice): 4 con la lectura 64; 6 a 8 como vuelta previa a la fase 10; 9 con la fase 9 y la lectura 65; 10 con 56 y 62; 11 con 72; 13 y 14 con la fase 12; 18 con 67.

**Qué se pierde sin Hall.** La narración para físicos; el teorema espectral acotado en sus tres formas (7 y 8); la demostración completa de Stone–von Neumann (14.3), que en Rosenberg está sólo esbozada; y la cuantización de Weyl (13).

**Qué se pierde sin Stein–Shakarchi.** La función zeta, el teorema de los números primos, las funciones enteras (Jensen, Hadamard) y Paley–Wiener visto desde la variable compleja. Sale del conocimiento general de ese libro: su índice no se abrió.

**Qué se pierde sin Strichartz.** Una entrada corta e intuitiva. Dyatlov es más exigente: es el riesgo de la fase 8. Si traba, probar el capítulo 11 de Hunter y Nachtergaele, gratis en [el sitio de los autores](https://www.math.ucdavis.edu/~hunter/book/pdfbook.html). No entró porque el texto de sus PDF no se pudo extraer y no se comprobaron las secciones.

## Cómo se armó el orden

El hilo es Axler hasta donde Teschl puede empezar. Lo que pide cada sección de Teschl:

| Teschl | Qué necesita | De dónde sale |
|---|---|---|
| 2.1 y 2.2 | Hilbert, operadores acotados y adjuntos, gráfico cerrado, $L^2$ | Axler 6E, 7, 8 y 10A |
| 2.7 | Teorema fundamental con Lebesgue | Axler 4B |
| 2.3, optativa | Completar un espacio | Teschl 0.4 |
| 2.4 | Espectro, funciones holomorfas | Axler 10B; Lebl 2 y 3 |
| 3.1 y 3.4 | Medidas complejas, Fubini, Herglotz | Axler 5 y 9A; Teschl 3.4 |
| 3.3 | Lebesgue y Radon–Nikodym | Axler 9B |
| 5.2 | Operadores relativamente compactos | Axler 10C; Teschl 6.4 |
| 6.1, 7 y 10 | Fourier, Sobolev | Axler 11C; Dyatlov 11 y 12 |

**La variable compleja va en el medio,** no al principio como en E11: el primer uso estricto es Axler 10.38, que prueba que el espectro no es vacío.

**Por qué 73 lecturas.** E11 pide cinco bloques de cuatro libros. Tres que tienta sacar hacen falta: la 11 la pide Teschl 2.7; la 29 la usa el final de la etapa 12; sin la 54 y la 55 no se entienden los tipos de espectro.

## Comprobado

El 24 de diciembre de 2026. Los PDF se bajaron a un directorio temporal y no quedó ninguna copia en el repositorio.

| Qué | Dónde | Resultado |
|---|---|---|
| Axler, *MIRA*, versión del 14 de diciembre de 2026 | [PDF del autor](https://measure.axler.net/MIRA.pdf) | Todas las secciones citadas. Se leyó 10.33 (ejemplos de espectro), 10.38 y el prólogo: el capítulo 9 no se usa después en ese libro |
| Teschl, 2.ª ed., AMS | [PDF del autor](https://www.mat.univie.ac.at/~gerald/ftp/book-schroe/schroe2.pdf) | Todas las secciones citadas. Se miraron el prólogo, los ejemplos de 2.2, el aviso de 2.6 y 10.1 |
| Lebl, *Guide to Cultivating Complex Analysis*, 1.10 | [PDF del autor](https://www.jirka.org/ca/ca.pdf) | Todas las secciones citadas. No se encontró la función Gamma |
| Dyatlov, 18.155, 1 de diciembre de 2026 | [PDF del autor](https://math.mit.edu/~dyatlov/18.155/155-notes.pdf) | Capítulos, secciones y subsecciones citadas; la definición 2.1 |
| Orloff, 18.04, tema 13 | [MIT OpenCourseWare](https://ocw.mit.edu/courses/18-04-complex-variables-with-applications-spring-2018/pages/lecture-notes/) | 13.1 a 13.5 |
| Rosenberg, *A Selective History of the Stone-von Neumann Theorem* | [PDF del autor](https://www.math.umd.edu/~jmr/StoneVNart.pdf) | La sección 2 trae el enunciado y el esbozo de la prueba |
| Woit | [Borrador del autor](https://www.math.columbia.edu/~woit/QM/qmbook.pdf) | 13.1 a 13.3, 17.1 y 17.2. Remite a Hall 14 para la prueba de Stone–von Neumann |
| Giulini, *That Strange Procedure Called Quantisation* | [arXiv](https://arxiv.org/abs/quant-ph/0304202) | Sección 2 |
| De la Madrid, *The role of the rigged Hilbert space in Quantum Mechanics* | [arXiv](https://arxiv.org/abs/quant-ph/0502053) | Las siete secciones; el ejemplo es la barrera rectangular |
| Hall, *Quantum Theory for Mathematicians* | [Índice escaneado por una biblioteca](https://external.dandelon.com/download/attachments/dandelon/ids/DE004AFE3374F3C976995C1257C15003350FE.pdf) | Capítulos y secciones |

## Sin comprobar

- **Feynman III, 16.** El sitio de Caltech rechazó la consulta. El número y el título salen de [Wikipedia](https://en.wikipedia.org/wiki/The_Feynman_Lectures_on_Physics), una fuente indirecta. Por eso no se citan sus secciones.
- **Zwiebach II 4, sección 3.** Se toma de las notas de la etapa 6; no se volvió a abrir.
- **Simmons § 33, 34, 37, 38, 42 y 43; Apostol I, 11; Zill 5.5, 6.5, 6.6, 7 y 7.3.** Se toman de lo comprobado para las etapas 1, 3, 6 y 7. De Zill sólo se vieron las secciones de la 1.ª ed. inglesa.
- **Axler, *Linear Algebra Done Right*, 6 y 7B; Lebl, *Basic Analysis*, 7, 7.4 y 11.6.** Se toman de los planes de las etapas 4 y 6.
- **Stein–Shakarchi y Strichartz.** No se abrió ningún índice. No se citan capítulos en el plan.
- **De qué trata cada sección por dentro.** Salvo lo dicho arriba, las razones del orden, las pistas y lo que se puede saltear salen de títulos y conocimiento general. Conviene mirar con el texto abierto:
  - que Teschl 3.1 se siga con sólo Axler detrás, sin el apéndice A;
  - que Teschl 5.2 se lea con la definición de 6.4 y sin sus pruebas;
  - que Teschl 4.2 trate la compatibilidad de operadores no acotados como la pide el objetivo de la fase 10;
  - que Woit 13 no pida capítulos suyos que la etapa 10 no leyó.
- **Dudas que se cerraron con el texto abierto.** Teschl 4.4 empieza justamente por el método variacional: el valor medio en cualquier estado de prueba queda por encima del nivel más bajo. Dyatlov 9.1 cita su capítulo 7 en dos lugares del camino, la transpuesta de un operador y el producto de dos distribuciones de variables distintas. Los dos se pueden tomar como dados; la 9.1.3, que también lo cita, es optativa.

## Para escribir los problemas

| Fase | Cuidado |
|---|---|
| 1 | Las proporciones que se sacan tienen que sumar finito; si no, el polvo mide cero. Medir por el complemento |
| 2 | La suma es condicionalmente convergente. De memoria, sin comprobar: en la sal real, por esferas no converge (Borwein, Borwein y Taylor, 1985). Se hizo la cuenta: por cubos de lado creciente la suma da −2,13; −1,52; −1,91; −1,62, y con 20 y 21 capas, −1,72 y −1,77. Por esferas, hasta un radio de 10 distancias, salta entre −13 y 10, y los saltos crecen. Quizá convenga una versión en el plano |
| 3 | Basta sumar a una onda un término chico de frecuencia alta. La «energía» todavía es la integral de la derivada al cuadrado: darla |
| 5 | Versión en una dimensión. Aparece $\zeta(-1)$: darlo, porque ninguna lectura trata zeta |
| 6 | El tambor pide la función de Green en el plano: darla, o quedarse con la cuerda |
| 8 | El tiempo largo comparado con el inverso del ancho y corto comparado con la vida del estado |
| 9 | Con $\psi \propto x(L-x)$: $\langle H\rangle = 5\hbar^2/mL^2$ y $\lVert H\psi\rVert^2 = 30\hbar^4/m^2L^4$; la cuenta ilegal da $\langle H^2\rangle = 0$. No mandar a leer antes la paradoja |
| 10 | Los estados tienden a cero débilmente; la probabilidad por unidad de longitud tiene límite en casi todo punto |
| 11 | Se quedó con uno solo de sus dos límites: la caída. Achicar la onda $\lambda$ veces multiplica la energía de movimiento por $\lambda^2$ y la de atracción del hidrógeno por $\lambda$; con $1/r^2$, las dos por $\lambda^2$. Entonces, si alguna onda da energía negativa, no hay piso. Es el cambio de escala de Teschl 10.2, que lo usa para otra cosa: el teorema del virial. El teorema 10.2 no se aplica porque $1/r^2$ no es de cuadrado integrable cerca del origen. Dar la fuerza límite: con $\hbar=1$, $m=1/2$ y potencial $-c/r^2$, hay piso si $c \le 1/4$. Sale de la desigualdad de Hardy, que Teschl no nombra: es de memoria. El otro límite, qué se elige en el centro, queda afuera |
| 12 | El flujo es la fase de la condición de borde. Stone–von Neumann no se aplica porque el ángulo no es una posición en la recta |

## Dónde el plan se aparta de E11

- **Stein–Shakarchi, Hall y Strichartz salen** del camino principal, como dice la tabla de arriba.
- **Se suman Axler 1, 4 y 9.** E11 dice que el 9 no hace falta para Hall: con Teschl sí, para los tipos de espectro (3.3). El 4 lo pide Teschl 2.7.
- **El orden cambia:** primero medida, después variable compleja.
- **Entran en el tronco** Teschl 6.1, 6.4 y 10.1–10.2, que E11 dejaba «para profundizar» (operadores de Schrödinger). Quedan afuera 11 y 12, dispersión.
- **Se suma un texto corto:** de la Madrid. Giulini y Teschl 0.4 son optativos.

## Qué cambiaría en E11

1. **La tabla del recorrido:** las doce fases.
2. **En la [bibliografía](../bibliography.md):** pasar Teschl de segunda mirada al tronco; Hall, Stein–Shakarchi y Strichartz a segunda mirada; sumar Lebl, Dyatlov, Orloff, Rosenberg y de la Madrid, y Giulini como optativo. Actualizar la cuenta de 57 libros.
3. **En la [cobertura](../coverage.md):** las filas de análisis complejo, Fourier, distribuciones, medida, análisis funcional, Hilbert, operadores y teoría espectral.
4. **En las [decisiones](../decisions.md):** Stein–Shakarchi, primer candidato a salir de la decisión 8, salió. La razón «Hall declara necesitar L² y Hilbert» ahora vale para Teschl, que además los repasa en su capítulo 0.
5. **En las [preguntas abiertas](../open-questions.md):** el punto 1 de E11 a E15 (índices de Stein–Shakarchi y Strichartz) ya no frena nada.
6. **Los prerrequisitos** se sostienen. Las lecturas 2, 60 y 72 y el problema 8 cuentan con la cuántica de la etapa 6.

## Lo que recoge de etapas anteriores

| Venía de | Qué | Dónde queda |
|---|---|---|
| 3 | Convergencia de Simmons § 34 y 38; inversión de Skinner 8.2 | 20, 23, 38 a 40. **Queda afuera** la convergencia punto a punto de una función con saltos (§ 34): no se encontró en las secciones citadas de Axler |
| 4 | Completar un espacio; Teschl *ODE* 11.6 | Optativo en la fase 9: Teschl 0.4. El 11.6 no se pidió |
| 6 | Estados de posición; teorema espectral en dimensión infinita | 2, 61; fase 10 |
| 7 | Principio del argumento, sumas de series, Schwarz–Christoffel | 29; los otros dos, optativos en la fase 5 |
| 8 | Estados de dispersión que no se normalizan | 61 |
| 10 | Stone y von Neumann; decidir sobre el libro de Hall | Fase 12; arriba |

## Qué deja para las etapas siguientes

| Etapa | Qué recoger |
|---|---|
| 13 | Átomos con varios electrones en serio: Teschl 11. Productos tensoriales: Teschl 4.6 |
| 15 | Distribuciones y Hodge en variedades: Dyatlov 14 y 18. **Propuesta**, optativo |
| 17 | La unicidad de Stone–von Neumann falla con infinitos grados de libertad. Teschl 5.3 (Trotter), optativo en la fase 11, da el paso que la nota 9 de Littlejohn no prueba. Dyatlov 5 (valor principal, el $i\varepsilon$) y 7 (núcleos) no se leyeron: **propuesta** para los propagadores |
| 19 | La función Gamma y la prolongación analítica: lecturas 30 y 31 |
| 20 | Dispersión: Teschl 12, no leído |
| R4 | Probabilidad con medida: Axler 12. Funciones armónicas y productos: Lebl 7 y 8 |
