# Apostol, *Calculus*, volumen II (2.ª edición inglesa)

Qué quieren decir *curso*, *reseña* e *índice*: [README](README.md). **Nadie abrió el libro.**

| De lo que pide la etapa 2 | Certeza |
|---|---|
| 1.1–1.8, 1.11, 1.12, 2.1–2.7, 2.10, 2.11 | *curso*: MIT 18.024 asigna justo esas secciones, y publica cuatro ejercicios resueltos |
| Capítulo 4 | *reseña*, sólo dos pasajes |
| Capítulos 3 y 5 | *índice*: el título del capítulo |
| Los números de sección de los capítulos 3 a 5, y 1.14, 1.15, 2.15 y 2.19 | *memoria* |

**18.024 no usa los capítulos 3, 4 y 5.** El determinante lo da con notas propias, y los autovalores no los da.

**Todo el libro.** Demuestra casi todo, como el tomo I. Pasa de la transformación a la matriz, y no al revés (*reseña*, [3658254](https://math.stackexchange.com/q/3658254)).

---

| Lectura | Qué | Qué consta |
|---|---|---|
| 22 | 1.1–1.8 | Espacios, subespacios, independencia, base y dimensión. *Curso*, clases 1 y 2. El ejercicio 22 de 1.10, sobre el conjunto que generan unos vectores, está resuelto |
| 23 | 1.11, 1.12 | Producto interior, también entre funciones. *Curso*. El ejercicio 11 de 1.13 usa un producto con peso $e^{-t}$ entre polinomios, y está resuelto |
| 23 | Bases ortonormales y proyecciones | *memoria* (1.14 y 1.15). De respaldo, las notas de Munkres, capítulo A, que lo piden como un ejercicio guiado en tres pasos |
| 24 | 2.1–2.7 | Transformaciones lineales, núcleo, imagen, inversas. *Curso*, clase 3. El ejercicio 29 de 2.4 es sobre funciones, resuelto |
| 25 | 2.10, 2.11 | La matriz de una transformación en una base. *Curso*, clase 5 |
| 25 | Producto e inversas | *memoria* (2.15, 2.19). De respaldo, Munkres, capítulo B |
| 27 | Cap. 3 | Determinantes. *índice*. De respaldo, Munkres, capítulo B, *abierto*: lo define por sus propiedades y prueba que hay uno solo |
| 29 | Cap. 4 | Los autovalores son de la **transformación**, no de la matriz; matrices semejantes. Teorema 4.10: con $n$ autovalores distintos hay una base de autovectores y la matriz queda diagonal, $\Lambda=C^{-1}AC$. *reseña* (3658254 y [4351253](https://math.stackexchange.com/q/4351253)) |
| 36 | Cap. 5, simétricas | *índice*: «autovalores de operadores en espacios euclídeos» |
| 42 | Cap. 5, formas cuadráticas | *memoria*. Ni el título del capítulo lo nombra |

**El ejercicio que conviene hacer,** de la [entrega 3](https://ocw.mit.edu/courses/18-024-multivariable-calculus-with-theory-spring-2011/pages/assignments/) de 18.024, n.º 1: por qué una transformación multiplica todos los volúmenes por $|\det|$. Tiene solución de media página, y está bien. Sirve para la lectura 27 y para el problema 8. En la entrega 2, el n.º 1 arma la matriz de un giro del plano, también resuelto.

---

## Qué piden los cierres y no consta en Apostol II

| Problema | Qué necesita | Respaldo *abierto* |
|---|---|---|
| 4 | Las columnas dicen adónde van los ejes | *Curso*, 2.10. Con números, la entrega 2 |
| 4 | El eje como autovector, y el ángulo | [Stewart](stewart-8-09-notes.md) 2.1. La traza, en la entrega 3 de 8.09 |
| 5 | Que una matriz simétrica tenga siempre tres ejes perpendiculares | **No hay.** [Cline](cline-variational-principles.md) 13.6 lo afirma y sólo prueba que son perpendiculares |
| 6 | Llevar dos energías a sumas de cuadrados | Cline 14.6.3 a 14.6.5, sin formas cuadráticas |
| 8 | Autovalores de una matriz de 2×2, reales o complejos | Georgi 3.2 y 3.3 los hallan. Qué pasa al repetir, **nadie** |

**Es el libro menos comprobado de la etapa.** Cinco lecturas (27, 29, 36, 42 y parte de la 25) se apoyan en él sin que nadie sepa cómo lo trata.

## Etapa 3: capítulos 9 a 12

| Qué | Lectura del plan | Qué consta |
|---|---|---|
| **9.1, 9.2 y 9.4**, ecuaciones en derivadas parciales y la onda | Ya no las pide | ***memoria***. 18.024 empieza el 9 en 9.6 y saltea justo éstas. El título del capítulo, «Aplicaciones del cálculo diferencial», no las nombra |
| 9.6, 9.7, 9.9–9.12, 9.14 | No las pide | *curso*. Derivación implícita, extremos, multiplicadores |
| 10.1–10.7, 10.10–10.17 | No las pide | *curso*. Integrales sobre curvas y potenciales. Ejercicios 11 de 10.5, 6 de 10.9 y 13, 17 y 18 de 10.18, resueltos |
| 11.19–11.23 | No las pide | *curso*. Green. **11.25, n.º 1 y 3, resueltos: una región con agujero.** Van en [los problemas](electromagnetism-problems.md) |
| 12.1–12.5, 12.7–12.9, 12.11, 12.12, 12.18, 12.19 | No las pide | *curso*. Superficies, Stokes y Gauss. Cinco ejercicios resueltos |

**El plan de la etapa 3 ya no pide nada de este tomo:** pedía sólo la parte que no se pudo comprobar. En su lugar va [Lebl](lebl-diffy-qs.md) 4.8, que deduce la solución y le pone forma y velocidad iniciales. También *abierto*, para la solución $f(x-ct)+g(x+ct)$: [8.02](mit-8-02-course-notes.md) 13.4.1 comprueba que sirve, y [Tong](tong-electromagnetism.md) 4.3.1 la escribe. Skinner la usa en (10.71), para una onda que arranca quieta.

**Qué piden los cierres:** los problemas 7 y 9 usan la ecuación de onda y la del calor, y para eso alcanza el respaldo. Los capítulos 10 a 12 repiten a Marsden–Tromba con más demostraciones: quedan de segunda mirada.

## Qué preguntar

1. ¿Qué secciones tienen los capítulos 3, 4 y 5? Una foto del índice alcanza.
2. Cap. 4: ¿aparece la traza? ¿Hay autovalores complejos?
3. Cap. 5: ¿trata las matrices simétricas reales por separado, o sólo las hermitianas?
4. Cap. 5: ¿hay un ejemplo de forma cuadrática con números?
5. Cap. 9: ¿las secciones 9.1, 9.2 y 9.4 son de ecuaciones en derivadas parciales? ¿Está la onda con forma y velocidad iniciales? Ya no hace falta para la etapa 3.

## Fuentes

- **Capítulos**: [Wiley](https://www.wiley.com/en-us/Calculus%2C+Volume+2%3A+Multi-Variable+Calculus+and+Linear+Algebra+with+Applications+to+Differential+Equations+and+Probability%2C+2nd+Edition-p-9780471000075). La editorial no publica una muestra del tomo II donde publica la del I.
- **Curso**: MIT 18.024, 2011, [lecturas](https://ocw.mit.edu/courses/18-024-multivariable-calculus-with-theory-spring-2011/pages/readings/), [entregas con soluciones](https://ocw.mit.edu/courses/18-024-multivariable-calculus-with-theory-spring-2011/pages/assignments/) y [notas de Munkres](https://ocw.mit.edu/courses/18-024-multivariable-calculus-with-theory-spring-2011/pages/course-notes/). De las notas se leyeron los teoremas, no todas las pruebas: son un escaneo.
- **Lectores**: los números van a [Mathematics Stack Exchange](https://math.stackexchange.com).
