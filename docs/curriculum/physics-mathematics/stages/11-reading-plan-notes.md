# Notas del plan de lectura de la etapa 11

Para quien mantiene el plan. Quien estudia no necesita leer esto: [su documento es el plan](11-reading-plan.md).

## Estado

- **Escrito por una IA.** Nadie lo revisó: ni una persona experta ni otra IA.
- **Los doce problemas están por escribir.** Hay una idea para cada uno, sin cuentas hechas. Quien los escriba tiene que ver primero si la idea se sostiene con lo leído hasta esa fase.
- **«Lo que tenés que saber al terminar»** (S24) se escribió con las reglas de [`content/README.md`](../../../../content/README.md#what-one-must-know-at-the-end). Falta que otro lector busque contraejemplos y mire que no adelante ningún problema. Los más cercanos a uno: la fase 2 (orden de sumas) y la 9 (simétrico y autoadjunto).
- **El orden es criterio propio.** Se armó con los índices, lo que ya decía E11 y conocimiento general. De los textos gratis se miraron por dentro sólo los lugares que dice este documento. Los libros en papel no se abrieron.

## Con qué libros se lee

Regla del 24 de diciembre de 2026 (S20): primero los libros propios, después textos gratis publicados por sus autores o por una universidad. La lista de los trece está en `odd/brief.md`, L18.

| Libro de E11 | Decisión | Razón |
|---|---|---|
| **Stein–Shakarchi**, *Complex Analysis* 2, 3, 5, 6 y 8 | Sale. Lo reemplazan Zill 5.5 (propio), Lebl y Orloff 13 | Zill ya da el cálculo; Lebl da las pruebas; Orloff, la función Gamma, que Lebl no trata |
| **Axler**, *MIRA* 2, 3 y 5 a 11 | Se queda. Se suman 1, 4 y 9 | El autor lo publica en acceso abierto |
| **Hall**, *Quantum Theory for Mathematicians* 6 a 10, 13 y 14 | Sale del camino principal; es el optativo en papel. Lo reemplazan Teschl, Rosenberg, Woit y Giulini | Teschl está en el sitio del autor y cubre teorema espectral, dominios, Stone y Kato–Rellich |
| **Strichartz** 1 a 5 | Sale. Lo reemplazan las notas de Dyatlov | Son un curso del MIT, completo y con pruebas |

**Libros propios.** Tres lecturas de 81, las tres en repaso: Zill 5.5 y Simmons § 38 y § 43. Ninguno trata medida, operadores ni distribuciones.

**El costo.** 78 de las 81 lecturas usan un texto gratis en inglés, casi siempre en pantalla. Teschl avisa que su PDF es sólo para uso personal en línea: la aplicación puede enlazarlo, no copiarlo ni redistribuirlo. Axler es CC BY-NC.

### Qué libro conviene comprar, si se quiere papel

**Hall, *Quantum Theory for Mathematicians*,** Springer, GTM 267. No se buscó precio, ISBN ni traducción.

- **Por qué ése.** Cubre las fases 9 a 12 con una sola voz y para físicos. Axler en papel (GTM 282) sería la otra opción: cubre más lecturas, pero se lee bien gratis y trae lo mismo.
- **Correspondencia** (sólo por los títulos del índice): 4 con la lectura 70; 6 a 8 como vuelta previa a la fase 10; 9 con la fase 9 y la lectura 71; 10 con 62 y 68; 11 con 79; 13 y 14 con la fase 12; 18 con 73.

**Qué se pierde sin Hall.** La narración para físicos; el teorema espectral acotado en sus tres formas (7 y 8); la demostración completa de Stone–von Neumann (14.3), que en Rosenberg está sólo esbozada; y la cuantización de Weyl (13).

**Qué se pierde sin Stein–Shakarchi.** La función zeta, el teorema de los números primos, las funciones enteras (Jensen, Hadamard) y Paley–Wiener visto desde la variable compleja. Sale del conocimiento general de ese libro: su índice no se abrió.

**Qué se pierde sin Strichartz.** Una entrada corta e intuitiva. Dyatlov es más exigente: es el riesgo de la fase 8. Si traba, probar el capítulo 11 de Hunter y Nachtergaele, gratis en [el sitio de los autores](https://www.math.ucdavis.edu/~hunter/book/pdfbook.html). No entró porque el texto de sus PDF no se pudo extraer y no se comprobaron las secciones.

## Cómo se armó el orden

El hilo es Axler hasta donde Teschl puede empezar. Lo que pide cada sección de Teschl:

| Teschl | Qué necesita | De dónde sale |
|---|---|---|
| 2.1 y 2.2 | Hilbert, operadores acotados y adjuntos, gráfico cerrado, $L^2$ | Axler 6E, 7, 8 y 10A |
| 2.7 | Teorema fundamental con Lebesgue | Axler 4B |
| 2.3 | Completar un espacio | Teschl 0.4 |
| 2.4 | Espectro, funciones holomorfas | Axler 10B; Lebl 2 y 3 |
| 3.1 y 3.4 | Medidas complejas, Fubini, Herglotz | Axler 5 y 9A; Teschl 3.4 |
| 3.3 | Lebesgue y Radon–Nikodym | Axler 9B |
| 5.2 | Operadores relativamente compactos | Axler 10C; Teschl 6.4 |
| 6.1, 7 y 10 | Fourier, Sobolev | Axler 11C; Dyatlov 11 y 12 |

**La variable compleja va en el medio,** no al principio como en E11: el primer uso estricto es Axler 10.38, que prueba que el espectro no es vacío.

**Por qué 81 lecturas.** E11 pide cinco bloques de cuatro libros. Si hay que acortar, salen sin romper nada la 33 (Montel y Riemann), la 57 (Friedrichs), la 75 (Trotter) y la 81 (Giulini). La 21 sólo sirve a la 57.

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
  - que Teschl 4.4 alcance para justificar el método variacional como se usó en Zwiebach II;
  - que Teschl 5.2 se lea con la definición de 6.4 y sin sus pruebas;
  - que Dyatlov 9.1 no pida más de la convolución que 6.1;
  - que Teschl 4.2 trate la compatibilidad de operadores no acotados como la pide el objetivo de la fase 10;
  - que Woit 13 no pida capítulos suyos que la etapa 10 no leyó.

## Para escribir los problemas

| Fase | Cuidado |
|---|---|
| 1 | Las proporciones que se sacan tienen que sumar finito; si no, el polvo mide cero. Medir por el complemento |
| 2 | La suma es condicionalmente convergente. De memoria, sin comprobar: en la sal real, por esferas no converge (Borwein, Borwein y Taylor, 1985). Quizá convenga una versión en el plano |
| 3 | Basta sumar a una onda un término chico de frecuencia alta. La «energía» todavía es la integral de la derivada al cuadrado: darla |
| 5 | Versión en una dimensión. Aparece $\zeta(-1)$: darlo, porque ninguna lectura trata zeta |
| 6 | El tambor pide la función de Green en el plano: darla, o quedarse con la cuerda |
| 8 | El tiempo largo comparado con el inverso del ancho y corto comparado con la vida del estado |
| 9 | Con $\psi \propto x(L-x)$: $\langle H\rangle = 5\hbar^2/mL^2$ y $\lVert H\psi\rVert^2 = 30\hbar^4/m^2L^4$; la cuenta ilegal da $\langle H^2\rangle = 0$. No mandar a leer antes la paradoja |
| 10 | Los estados tienden a cero débilmente; la probabilidad por unidad de longitud tiene límite en casi todo punto |
| 11 | Hay dos bordes distintos. En tres dimensiones, $\hbar=1$, $m=1/2$ y potencial $-c/r^2$: está acotado por abajo si $c \le 1/4$, y es esencialmente autoadjunto lejos del origen sólo si $c \le -3/4$. El primero sale de la desigualdad de Hardy, que no está en las lecturas. Sin comprobar contra una fuente |
| 12 | El flujo es la fase de la condición de borde. Stone–von Neumann no se aplica porque el ángulo no es una posición en la recta |

## Dónde el plan se aparta de E11

- **Stein–Shakarchi, Hall y Strichartz salen** del camino principal, como dice la tabla de arriba.
- **Se suman Axler 1, 4 y 9.** E11 dice que el 9 no hace falta para Hall: con Teschl sí, para los tipos de espectro (3.3). El 4 lo pide Teschl 2.7.
- **El orden cambia:** primero medida, después variable compleja.
- **Entran en el tronco** Teschl 6.1, 6.4 y 10.1–10.2, que E11 dejaba «para profundizar» (operadores de Schrödinger). Quedan afuera 11 y 12, dispersión.
- **Se suman textos cortos:** Teschl 0.4, de la Madrid y Giulini.

## Qué cambiaría en E11

1. **La tabla del recorrido:** las doce fases.
2. **En la [bibliografía](../bibliography.md):** pasar Teschl de segunda mirada al tronco; Hall, Stein–Shakarchi y Strichartz a segunda mirada; sumar Lebl, Dyatlov, Orloff, Rosenberg, Giulini y de la Madrid. Actualizar la cuenta de 57 libros.
3. **En la [cobertura](../coverage.md):** las filas de análisis complejo, Fourier, distribuciones, medida, análisis funcional, Hilbert, operadores y teoría espectral.
4. **En las [decisiones](../decisions.md):** Stein–Shakarchi, primer candidato a salir de la decisión 8, salió. La razón «Hall declara necesitar L² y Hilbert» ahora vale para Teschl, que además los repasa en su capítulo 0.
5. **En las [preguntas abiertas](../open-questions.md):** el punto 1 de E11 a E15 (índices de Stein–Shakarchi y Strichartz) ya no frena nada.
6. **Los prerrequisitos** se sostienen. Las lecturas 2, 66 y 79 y el problema 8 cuentan con la cuántica de la etapa 6.

## Lo que recoge de etapas anteriores

| Venía de | Qué | Dónde queda |
|---|---|---|
| 3 | Convergencia de Simmons § 34 y 38; inversión de Skinner 8.2 | 22, 25, 42 a 44. **Queda afuera** la convergencia punto a punto de una función con saltos (§ 34): no se encontró en las secciones citadas de Axler |
| 4 | Completar un espacio; Teschl *ODE* 11.6 | 21. El 11.6 no se pidió |
| 6 | Estados de posición; teorema espectral en dimensión infinita | 2, 67; fase 10 |
| 7 | Principio del argumento, sumas de series, Schwarz–Christoffel | 32; los otros dos, optativos en la fase 5 |
| 8 | Estados de dispersión que no se normalizan | 67 |
| 10 | Stone y von Neumann; decidir sobre el libro de Hall | Fase 12; arriba |

## Qué deja para las etapas siguientes

| Etapa | Qué recoger |
|---|---|
| 13 | Átomos con varios electrones en serio: Teschl 11. Productos tensoriales: Teschl 4.6 |
| 15 | Distribuciones y Hodge en variedades: Dyatlov 14 y 18. **Propuesta**, optativo |
| 17 | La unicidad de Stone–von Neumann falla con infinitos grados de libertad. La lectura 75 (Trotter) da el paso que la nota 9 de Littlejohn no prueba. Dyatlov 5 (valor principal, el $i\varepsilon$) y 7 (núcleos) no se leyeron: **propuesta** para los propagadores |
| 19 | La función Gamma y la prolongación analítica: lecturas 34 y 35 |
| 20 | Dispersión: Teschl 12, no leído |
| R4 | Probabilidad con medida: Axler 12. Funciones armónicas y productos: Lebl 7 y 8 |
