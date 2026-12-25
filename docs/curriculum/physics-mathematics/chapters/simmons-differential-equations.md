# Simmons, *Differential Equations with Applications and Historical Notes* (3.ª edición inglesa)

Los § que pide la etapa 1 y, al final, [los de la etapa 2](#etapa-2) y [los de la etapa 3](#etapa-3). Qué quieren decir *abierto*, *índice*, *reseña* y *memoria*: [README](README.md).

| De los 21 § de la etapa 1 | Cuántos | Cuáles |
|---|---|---|
| Se leyó el texto | 6 | 1 a 6 |
| Curso | 0 | |
| Reseña: lectores que citan pasajes | 4 | 14, 15, 17, 24 |
| Índice, y memoria para lo de adentro | 11 | 10, 13, 16, 18, 20, 21, 22, 25, 54, 55, 56 |
| Sólo memoria | 0 | |

**Todo el libro.** El autor avisa en el prefacio que prefiere que se entienda antes que la exactitud total, y que los teoremas difíciles se demuestran en el capítulo 13 (*abierto*). Al final hay unas 40 páginas de respuestas (*índice*). `log` es el logaritmo natural (*abierto*).

## Capítulo 1

### § 1. Introducción (págs. 1–3) — *abierto*
Qué es una ecuación diferencial, orden, ordinaria o parcial. Caída libre y con roce: **trabajado** el planteo, no la solución. Las ecuaciones del calor y de onda: **nombradas**. Sin ejercicios.

### § 2. Comentarios generales sobre soluciones (págs. 4–11) — *abierto*
Comprobar una solución y separar variables: **trabajado**. Campo de direcciones, y el teorema de Picard (por cada punto pasa una sola solución): **contado**; la prueba está en el capítulo 13. Usa el teorema fundamental del cálculo. 8 ejercicios, algunos con muchos incisos.

### § 3. Familias de curvas. Trayectorias ortogonales (págs. 11–19) — *abierto*
Pasar de una familia de curvas a su ecuación, y hallar las que la cortan en ángulo recto: **trabajado**, también en polares. 11 ejercicios. Ningún problema de la etapa lo usa.

### § 4. Crecimiento, caída, reacciones y mezclas (págs. 19–31) — *abierto*
- $dx/dt=kx$ y su solución: **trabajado** con interés, población, desintegración y un tanque con sal. Cuatro ejemplos resueltos.
- Vida media, $kT=\log2$: **trabajado**.
- **Fechar con carbono 14**: explica el método y hasta qué edad sirve, unos 50 000 años. La cuenta de una edad es el ejercicio 29: da las desintegraciones por minuto y gramo de la madera viva (15,30) y las de cuatro restos.
- Enfriamiento de Newton: sólo en ejercicios. 29 ejercicios.

**Unidades.** Libras, galones, pies; grados Celsius y Fahrenheit.

### § 5. Caída y otros movimientos (págs. 31–39) — *abierto*
- Caída libre, y caída con roce proporcional a la **velocidad**, hasta la velocidad límite: **trabajado**.
- Roce proporcional al **cuadrado** de la velocidad: sólo el ejercicio 1.
- Péndulo de cualquier amplitud, con conservación de la energía: llega al período exacto como integral elíptica. **Trabajado**. Dice que por eso los relojes de péndulo varían. **No** da la aproximación para ángulos chicos más allá de $2\pi\sqrt{a/g}$.
- Velocidad de escape: ejercicio 5, con ayuda.
- 13 ejercicios. Da por sabida la conservación de la energía: la enuncia, no la deduce.

### § 6. La braquistócrona (págs. 40–50) — *abierto*
La curva por la que se baja más rápido, con la refracción de la luz como guía. La etapa 1 no la pide; la 2, sí, en la lectura 53. 6 ejercicios.
- Ley de la refracción, buscando el camino de tiempo mínimo entre dos medios: **trabajado**.
- **Muchas capas** (pág. 42): $\operatorname{sen}\alpha/v$ es igual en todas, y sigue constante cuando las capas se hacen infinitas. **Trabajado**. Es el corazón de los puntos 2 y 3 del problema 7. El ángulo va desde la **vertical**; el problema mide desde la horizontal.
- La ecuación $y[1+(y')^2]=c$ y su solución, la cicloide: **trabajado**.

Escribe $ds$ con $\sqrt{1+(y')^2}$. **No** dice que la luz que no puede seguir vuelve, ni si el camino es de verdad el más rápido.

**Problemas variados del capítulo 1** (págs. 48–51) — *abierto*. Son 17. El **13** es la soga que da vueltas a un poste y roza: cuenta de dónde sale $\Delta T\approx\mu T\,\Delta\theta$ y pide la ecuación y su solución. El plan no lo menciona: ningún problema de la etapa lo usa.

**Después del capítulo 1 podés** plantear y resolver una ecuación de primer orden donde las variables se separan. **Todavía no**: ecuaciones donde no se separan, ni de segundo orden. **Da por sabido**: integrar por sustitución, derivada de $\log x$, algo de parciales en el § 1.

## Capítulo 2

### § 10. Ecuaciones lineales (págs. 81–85) — *índice*
$y'+P(x)y=Q(x)$ con factor integrante: **trabajado** (*memoria*). Trae ejercicios (*memoria*).

### § 13. Circuitos eléctricos simples (págs. 95–100, más ejercicios del capítulo) — *índice*
Circuito con resistencia y bobina, y con condensador; se parece a los problemas de mezcla: **trabajado** (*memoria*). Da por sabido el § 10. Define voltaje y corriente en pocas líneas (*memoria*).

## Capítulo 3

### § 14. Introducción (págs. 107–113) — *reseña*
Ecuación lineal de segundo orden. Teorema: hay una sola solución con posición y velocidad iniciales dadas; se usa sin probarlo ahí ([1460568](https://math.stackexchange.com/a/1460568)). Toda solución es una particular más la general de la homogénea: **trabajado** (*memoria*).

### § 15. Solución general de la homogénea (págs. 113–119) — *reseña*
Con dos soluciones independientes se arman todas. Lo prueba con el wronskiano: **trabajado** ([4877784](https://math.stackexchange.com/q/4877784), [4772880](https://math.stackexchange.com/q/4772880)). Pide saber cuándo un sistema de dos ecuaciones tiene solución.

### § 16. Usar una solución para hallar otra (págs. 119–121) — *índice*
Si $y_1$ es solución, buscar $y_2=v\,y_1$: **trabajado** (*memoria*). Es corto: 3 páginas.

### § 17. Coeficientes constantes (págs. 122–127) — *reseña*
Los tres casos: raíces distintas, iguales y complejas: **trabajado** (*memoria*). En el tercero usa la exponencial compleja (*memoria*). El ejercicio 5 es la ecuación de Euler ([3150190](https://math.stackexchange.com/q/3150190)).

### § 18. Coeficientes indeterminados (págs. 127–132) — *índice*
Solución particular cuando la fuerza es exponencial, seno, coseno o polinomio; qué hacer si coincide con la homogénea: **trabajado** (*memoria*).

### § 20. Vibraciones mecánicas y eléctricas (págs. 136–146) — *índice*
Diez páginas. Resorte sin roce, con roce y forzado, resonancia, y el circuito equivalente: **trabajado** (*memoria*). Usa el sistema inglés (*memoria*).

### § 21. Gravitación y planetas (págs. 146–155) — *índice*
Las tres leyes de Kepler desde la de Newton, en polares: **trabajado** (*memoria*). Al final compara con la excentricidad y la energía (*memoria*).

### § 22. Orden superior. Osciladores acoplados (págs. 155–161) — *índice*
Raíces de un polinomio de grado mayor; dos masas entre tres resortes, que lleva a una ecuación de cuarto orden: **trabajado** (*memoria*).

**Después del capítulo 3 podés** resolver un oscilador amortiguado y forzado. **Todavía no**: decir nada de una ecuación que no sabés resolver.

## Capítulo 4

### § 24. Oscilaciones y separación de Sturm (págs. 187–194) — *reseña*
Los ceros de dos soluciones se alternan: **trabajado** (*memoria*). Teorema C: si $q>0$ y su integral no tiene límite, la solución se anula infinitas veces ([3834488](https://math.stackexchange.com/a/3834488)). Usa el wronskiano del § 15.

### § 25. Comparación de Sturm (págs. 194–196) — *índice*
Si $q$ es mayor, los ceros están más juntos: **trabajado** (*memoria*). Lo aplica a la ecuación de Bessel (*memoria*).

## Capítulo 10

### § 54. Sistemas (págs. 487–491) — *índice*
Una ecuación de orden $n$ se convierte en $n$ de primer orden: **trabajado** (*memoria*). Existencia y unicidad: **contado** (*memoria*).

### § 55. Sistemas lineales (págs. 491–498) — *índice*
Combinar dos soluciones y su wronskiano: **trabajado** (*memoria*). Dos ecuaciones con dos incógnitas, sin matrices (*memoria*).

### § 56. Coeficientes constantes (págs. 498–506) — *índice*
Probar $x=Ae^{mt}$, $y=Be^{mt}$ y los tres casos: **trabajado** (*memoria*). **No consta** un ejemplo con dos osciladores: eso sería un sistema de cuatro ecuaciones, y está en el § 22 por otro camino.

## Etapa 2

Las págs. son del índice de la editorial. **Nadie leyó estos §.**

### § 66. Introducción. Problemas típicos (págs. 581–584) — *índice*
Tres páginas. Qué clase de problema es buscar una curva. *Memoria*: la distancia más corta, la braquistócrona y la superficie mínima.

### § 67. La ecuación de Euler (págs. 584–595) — *índice*
Once páginas, con ejercicios. El § 6 anuncia que el capítulo 12 da «un método general» para estas ecuaciones (*abierto*). Un lector cita un ejercicio: las curvas más cortas sobre un cono, que al desplegarlo son rectas ([4731078](https://math.stackexchange.com/q/4731078)), *reseña*. *Memoria*: los casos en que falta $x$ o falta $y$. **De respaldo:** Cline 5.2 y 5.6, *abierto*.

### § 68. Problemas isoperimétricos (págs. 595–606) — *índice*
Once páginas. Mejor curva con una condición. *Memoria*: multiplicadores, y el arco de círculo que encierra más área. **De respaldo:** Cline 5.9.2, *abierto*, que resuelve la cadena que cuelga y la reina Dido.

### Cap. 12, apéndice B. El principio de Hamilton (págs. 608–620) — *índice*
Unas doce páginas, como dice el plan. *Memoria*: de la acción a las ecuaciones de Lagrange, y la cuerda que vibra. **De respaldo:** Tong 2.1, *abierto*.

### Qué piden los cierres de la etapa 2 y no consta acá
- **Problema 2:** todo lo central, la condición de largo fijo y lo que queda constante sin $x$, es *índice* y *memoria*. Por eso el plan suma [Cline](cline-variational-principles.md) 5.2, 5.6 y 5.9.2. Con eso alcanza.
- **Problema 2, punto 5:** decidir si es máximo o mínimo. No consta.
- **Problema 7:** el § 6 alcanza para la luz. La función de Hamilton la da Cline.

**Qué preguntar:** § 67, ¿demuestra el paso de la integral nula al integrando nulo? § 68, ¿aclara que el multiplicador es un número? ¿Trae la cadena que cuelga?

## Etapa 3

Son 17 § y dos apéndices. **Todos *índice*: nadie los leyó, y no se encontró ningún lector que los cite.** El respaldo está abierto: para los § 33 a 36 y 39 a 43, y para los 48 a 53, es **Lebl**, que es la otra columna del plan.

| § | Págs. | Qué | Respaldo *abierto* |
|---|---|---|---|
| 33. Coeficientes de Fourier | 289–301 | De dónde sale cada uno | [Skinner](skinner-mathematical-methods.md) 1.3 |
| 34. Convergencia; apéndice A | 301–310; 345–350 | Qué da en un salto | Skinner 1.4 |
| 35. Pares e impares | 310–319 | Sólo senos o sólo cosenos | Skinner 1.3, media página |
| 36. Otros intervalos | 319–325 | Cambiar $\pi$ por $L$ | [Lebl](lebl-diffy-qs.md) 4.3.1 |
| 37. Funciones ortogonales | 325–336 | Coeficientes como proyecciones | Skinner 1.3 y 1.7 |
| 38. Convergencia en media | 336–345 | El error en promedio | Skinner 1.4 y 1.7 |
| 39, 40. La cuerda | 351–366 | Separar variables | Lebl 4.7 |
| 41. El calor | 366–372 | Lo mismo, con el calor | Lebl 4.6; [18.303](electromagnetism-problems.md), calor, n.º 2, resuelto |
| 42. Dirichlet en un círculo | 372–379 | Integral de Poisson | Lebl 4.10 |
| 43. Sturm–Liouville | 379–388 | Por qué salen perpendiculares | Lebl 4.1.3 y 5.1 |
| 45. Propiedades de Legendre | 400–407 | Desarrollar una función | Skinner 3.3.1, y 3.3.3 para los coeficientes |
| Cap. 8, apéndice A | 427–435 | Legendre y el potencial | Skinner 3.3.3 y 3.3.4 |
| 48–50. Laplace | 447–463 | La transformada y sus ecuaciones | Lebl 6.1 y 6.2 |
| 52, 53. Convolución, escalón, golpe | 468–483 | Sumar golpes atrasados | Lebl 6.3 y 6.4; Skinner 7.5 y 8.4 |

**El plan pide** los § 33 a 36, 39 a 43, 48 a 50, 52 y 53. **Ya no pide** los § 37, 38 y 45, ni los dos apéndices: lo que hacía falta de ellos está en Skinner 1 y 3.3. La fórmula de Rodrigues, que da el § 44 (*memoria*), está en Skinner (3.35).

**Cuánto pesa:** unas 105 páginas sin comprobar, en las fases 3, 4 y 9. El tema está, por los títulos. Es el camino que se abre primero, porque el libro es propio; el que se probó es Lebl. Qué pieza tiene que traer cada § está en [las notas](../stages/03-reading-plan-notes.md#qué-abre-primero-la-aplicación).

**Qué piden los cierres y no consta:**
- **Problema 3:** los coeficientes de un salto y Parseval con **cosenos**. La onda cuadrada, Lebl 4.2.4; la serie de cosenos, Lebl 4.4.2; Parseval, Skinner 1.7.
- **Problema 4:** la esfera. La da Skinner 3.3.3 y 3.3.4. De Simmons, una barra con las puntas aisladas (§ 41): si no está, Lebl 4.6.3.
- **Problema 9:** el § 52 anuncia un problema de mecánica, el de Abel; la suma de golpes estaría en el 53. Si no, Lebl 6.4.3.

**Qué preguntar:** § 33 o 34, ¿resuelve una función con un salto? ¿Dice con qué rapidez se achican los coeficientes? § 41, ¿hay una barra con las puntas aisladas? § 53, ¿arma la respuesta con golpes?

## Lo que queda abierto

**§ con nada mejor que índice y memoria:** 10, 13, 16, 18, 20, 21, 22, 25, 54, 55 y 56. De la etapa 2: 66, 68 y el apéndice B; del 67 consta un ejercicio. De la etapa 3: los 17.

Qué sostiene cada cierre de la etapa 1: [la prueba de los cierres](../stages/01-reading-plan-notes.md#la-prueba-de-los-cierres).

**Qué preguntar para cerrar las dudas:**
1. § 56: ¿algún ejemplo o ejercicio con dos masas que oscilan?
2. § 20: ¿aparece el ancho de la resonancia o sólo el pico? ¿En qué unidades?
3. § 22: ¿las dos masas y los resortes son iguales?
4. § 17: ¿usa $e^{ix}=\cos x+i\sin x$ o la evita?

## Fuentes

- **Capítulo 1 completo, índice y prefacios**: [vista previa de la editorial, PDF](https://api.pageplace.de/preview/DT0400.9781498702607_A28765081/preview-9781498702607_A28765081.pdf). *Abierto*.
- **Descripción**: [Routledge](https://www.routledge.com/Differential-Equations-with-Applications-and-Historical-Notes/Simmons/p/book/9781498702591).
- **Lectores que citan el libro**: los enlaces con número van a [Mathematics Stack Exchange](https://math.stackexchange.com). Uno cita la 3.ª edición, el § 15; los demás no siempre dicen cuál usan.
- No se encontró ningún curso abierto que diga § por § qué toma del libro.
