# Revisión de las etapas 4 y 5 (IA, no una persona experta)

## Veredicto

| Etapa | Veredicto | Por qué |
|---|---|---|
| 4 | **Corregir primero** | El orden es bueno con Strogatz y Goldstein. Falta una base para el análisis real, y sin Goldstein las fases 8 y 9 se cortan. |
| 5 | **Usarla con correcciones chicas** | El orden se sostiene de punta a punta y sin comprar nada. Falta avisar una sección cuántica y dos cambios de notación. El problema 1 parte de una idea falsa. |

**¿Sirven de base las etapas 1 a 3 como están ahora?** Sí: varias variables, Hamilton, Fourier y Liouville alcanzan.
Quedan dos huecos, y los dos se arreglan en la etapa 4: las sucesiones de Cauchy (la etapa 1 lee Apostol I, 10 desde 10.5) y Stewart 4.6, que la etapa 2 ya no lee.

| Pedido | Etapa 4 | Etapa 5 |
|---|---|---|
| S15 | No cumple hasta corregir las filas 1 a 5 | Cumple con las filas 6 a 8 |
| S16 | Cada idea es una sola situación; cambian 6 de 9 | Lo mismo; cambian 5 de 11 |
| S19 | Cumple | Cumple |
| S20 | Sin Strogatz, sí. Sin Goldstein, todavía no | Cumple, si Adkins y Sears son los libros que creemos |
| S24 | Falta; propuesta abajo | Falta; propuesta abajo |

## Qué corregir, por importancia

"Abierto" es que lo leí en el texto. "Memoria" es que hay que mirarlo en el libro.

| # | Lectura | Qué está mal | Qué hacer |
|---|---|---|---|
| 1 | E4 sin Goldstein, 60 | Sussman–Wisdom 7.1 empieza con transformaciones y series de Lie, que son su 6.3 y 6.4 y no se leen. Además usa programas y notación propia. Abierto. | Sacarlo. Escribir media página propia: la función generatriz de la etapa 2, la perturbación en armónicos y los denominadores que aparecen. Teschl 8.6 muestra lo mismo en un ejemplo de juguete. |
| 2 | E4, 18 y 19 (Lebl 7.4 y 7.5) | Usan que los reales son completos y el teorema de Bolzano–Weierstrass, del capítulo 2 de Lebl. Nadie los leyó. Abierto. | Sumar una lectura antes de la 15: Lebl 2.1, 2.3 y 2.4. |
| 3 | E4 sin Goldstein, 58 | Stewart 5.3 usa las variables $J_1, J_2, J_3$ de su 4.6. Además, Stewart no divide por $2\pi$; Cline y Tong sí. Abierto. | Leer antes el final de 4.6, desde Kepler, y avisar del $2\pi$. |
| 4 | E4 sin Goldstein, 62 y 65 | Sussman–Wisdom 4.1 da por vistas las secciones de 3.6, que el plan pone tres lecturas después. Abierto. | Leer 3.6 (los programas se saltean) antes de 4.1. Sacar 7.4.5 de la 67: está en el capítulo de las series de Lie. |
| 5 | E4 sin Strogatz, 39 | Rothman 20–21 arranca de las ecuaciones de un fluido, que son sus clases 17–18. Deduce el aire en un tubo cerrado en anillo, y su sistema no tiene el factor $b$ de Lorenz. Abierto. | Tomar como dadas las dos ecuaciones de partida y avisar que ahí $b=1$. |
| 6 | E5, 52 (Tong 2.1) | La 2.1.1 usa operadores y bras y kets. El aviso sobre la cuántica está sólo para la 1.2. Abierto. | "La 2.1.1 se saltea: vuelve en la etapa 6". |
| 7 | E5, 31 (Kardar, nota 4) | Escribe $J$ y $x$ en vez de presión y volumen, y cita fórmulas de notas no leídas. Abierto. | Dar el diccionario, $J=-P$ y $x=V$, y decir que las citas son la relación de Maxwell y la primera ley. |
| 8 | E5, 11 y 48 | El signo del trabajo cambia: Adkins cuenta el que recibe el sistema; Sears, el que entrega (memoria). | Un aviso en las fases 2 y 8. |
| 9 | E4, 41 (Teschl 8.1 y 8.2) | La 8.1 es muy abstracta y nombra variedades inestables. La 8.2 usa una fórmula de la 3.4, que llega en la fase 9. El aviso está sólo en las notas. | De 8.1, desde la definición de *trapping region*. La fórmula del volumen, tomarla como dada. |
| 10 | E4, 48 y 50 | Teschl 11.4 justifica con "medida de Lebesgue". Abierto. | Extender a la 50 el aviso de la 48: suma de largos tan chica como quieras. |
| 11 | Referencias a Goldstein | Quien fue por Cline no lo tiene. | Poner al lado: 6.6 → Cline 4.5; 9.9 → Tong 4.2; 8.1 → Cline 8.2; 3.4 → Cline 2.11. |

## Sin comprar nada

- **Etapa 4, sin Strogatz:** se sostiene con la fila 5. Se pierde lo que el plan ya dice.
- **Etapa 4, sin Goldstein:** se sostiene con las filas 1, 3 y 4. Conviene pasar las fases 8 y 9 a dos columnas, como en la etapa 2.
- **Cline no reemplaza a Goldstein 12:** su 15.6 es muy corto y manda a leer Goldstein. Sirve 15.5.2, para lo que cambia despacio, y 4.2, un oscilador apenas no lineal.
- **Etapa 5:** no hay que comprar nada. Lo que falta es mirar las tapas de Adkins y de Sears–Salinger.

## Problemas

Los tamaños (de 5 a 10 lecturas) y los nombres de las fases funcionan. Los problemas que no nombro se sostienen.

| Problema | Qué cambiar |
|---|---|
| **E5-1, el helio** | **La idea es falsa.** Con el aire alto a unos 1000 K, el calor solo tardaría cerca de $10^{12}$ años en llevarse el helio. Con 2000 K, unos millones: todo depende de los picos. Lo que sí se escapa así es el **hidrógeno**. Hacerlo con hidrógeno y oxígeno, y dejar el helio como sorpresa: la cuenta no alcanza, ¿qué falta? Tampoco vale "la Luna no retiene nada" por esta cuenta: ahí el oxígeno queda tan atado como el helio acá. |
| E5-10, el árbol | Van der Waals da unos −100 MPa a 300 K, o sea **unos 10 km** de altura. La pregunta pasa a ser: si el agua aguanta tanto, ¿qué frena al árbol? Dar el radio de los conductos y usar la tensión superficial de Adkins 8.6. |
| E5-5, la sal | Preguntar por el *trabajo* mínimo a una misma temperatura, no por la "energía" de cada método. |
| E5-6, la figurita | Sacar el cambio con amigos: es otro problema. Falta lo más interesante: la figurita que falta se eligió *después* de mirar. Dar cuántas menos se habrían impreso. |
| E5-7, el planeta | Decir cuántas veces se busca en cada estrella. Sin eso no se pueden contar los falsos. |
| E4-3, la mesa | La compacidad no hace falta: con giro y continuidad alcanza. O sacarla, o preguntar por el ángulo donde más baila. El modelo sencillo también resuelve la rectangular, con un promedio en vez del cuarto de vuelta. |
| E4-5, la puerta | El rozamiento seco salta en velocidad cero y queda fuera del teorema de la fase 4. Dar una ley suave. |
| E4-6, la canilla | Con una sola lista no se puede ver la universalidad. Sacarla, o dar los caudales de tres duplicaciones. Dar el gráfico hecho, no la lista. |
| E4-7, los postes | Dar cuánto se achica la puntería en cada rebote. Con eso salen la dimensión y el exponente. |
| E4-8, el satélite | Goldstein 12.3 ya deduce cómo gira ese plano (memoria). Quien va sin él no lo ve nunca. Dar la energía promediada en una vuelta y pedir el resto. Control: a 800 km da unos 98,6°. |
| E4-9, los asteroides | "Qué los sacó" no se contesta con lo leído. Pedir dónde están los huecos, qué ancho tienen y por qué ahí falla el promedio. El ancho necesita una cuenta que hay que dar. |

## Lo que tenés que saber al terminar

### Etapa 4

**1. Leer una ecuación sin resolverla**
- Decir a dónde va un sistema de una variable mirando sólo el gráfico de su velocidad.
- Decidir si un equilibrio es estable, y qué hacer cuando la derivada no lo dice.
- Reconocer qué les pasa a los equilibrios al mover una perilla.
- Decir cuándo volver la perilla atrás no devuelve el estado anterior.

**2. El dibujo de todos los movimientos**
- Dibujar el plano de fases de un sistema a partir de sus puntos críticos.
- Decir cuándo no podés confiar en la versión lineal cerca de un equilibrio.
- Encontrar la curva que separa dos clases de movimiento en un sistema conservativo.
- Prever qué le hace a ese dibujo un rozamiento chico.

**3. Qué quiere decir cerca**
- Dar dos maneras distintas de medir la distancia entre dos funciones, y un caso en que no coincidan.
- Decidir si un conjunto es compacto, y mostrar qué se rompe si no lo es.
- Asegurar que algo existe sin encontrarlo, y nombrar la hipótesis que lo asegura.
- Distinguir qué da la conexión y qué da la compacidad.

**4. Una función es un punto**
- Demostrar que una ecuación diferencial tiene una sola solución, y señalar dónde se usa cada hipótesis.
- Dar una ecuación con más de una solución para el mismo comienzo.
- Reconocer una contracción en un problema que no habla de ecuaciones diferenciales.
- Acotar cuánto se separan dos soluciones, y decir por qué la cota puede ser pesimista.

**5. Lo que late solo**
- Probar que un equilibrio es estable sin resolver la ecuación.
- Asegurar que en un plano hay un ciclo, encerrando las trayectorias.
- Decir de qué dos maneras puede nacer una oscilación al mover una perilla.
- Reconocer una oscilación que carga de a poco y suelta de golpe.

**6. Saber la ley y no poder predecir**
- Distinguir un movimiento caótico de uno al azar, y decir qué dato mirarías.
- Pasar de un movimiento continuo a una lista de puntos, y decir qué se gana.
- Estimar cuánto más dura una predicción si medís mejor.
- Decir qué le pasa a un volumen de comienzos en un sistema con rozamiento.

**7. El polvo que queda**
- Describir un conjunto que no ocupa lugar y tiene tantos puntos como una recta.
- Calcular la dimensión de un conjunto que se repite a sí mismo.
- Traducir un movimiento a una lista de letras, y leer en ella si es periódico.
- Dar una definición de caos y comprobarla en un caso.

**8. Un empujón chico durante mucho tiempo**
- Separar, en un efecto débil, lo que va y vuelve de lo que se acumula.
- Decir por qué una serie que anda bien al principio puede fallar a la larga.
- Decidir cuándo podés promediar sobre una vuelta, y cuándo no.
- Decir qué se conserva, aproximadamente, si las condiciones cambian muy despacio.

**9. Qué sobrevive del orden**
- Decir qué frecuencias resisten una perturbación chica, y por qué no alcanza con que no coincidan.
- Leer en un mapa de Poincaré qué trayectorias son ordenadas y cuáles caóticas.
- Decir por qué un sistema sin rozamiento no tiene atractores.
- Decidir si un sistema lineal empujado a ritmo queda acotado, mirando un solo período.

### Etapa 5

**1. El calor es movimiento**
- Pasar de choques contra una pared a la presión y a la temperatura, y decir qué se supuso.
- Decir qué fracción de las moléculas supera una energía dada, en equilibrio.
- Estimar cuánto tarda algo en difundirse, y cómo cambia si la distancia se duplica.
- Decidir con un número si un mecanismo alcanza para explicar lo que se ve.

**2. Lo que el calor no puede hacer**
- Distinguir lo que un cuerpo tiene de lo que recibe.
- Demostrar que ninguna máquina entre dos temperaturas supera cierto límite, sin saber cómo está hecha.
- Decir por qué un proceso lento puede no ser reversible.
- Comparar dos maneras de calentar contando la energía desde el combustible.

**3. La entropía**
- Decir por qué el calor no es función del estado, y qué hay que hacerle para que lo sea.
- Calcular el cambio de entropía de un proceso que no se puede deshacer.
- Decir cuánto trabajo se perdió en un proceso, y respecto de qué entorno.
- Desarmar una máquina que promete burlar la segunda ley.

**4. Elegir qué se deja fijo**
- Elegir qué función se hace mínima según lo que se mantiene fijo.
- Reemplazar una derivada que no se puede medir por otra que sí.
- Decidir qué se conserva cuando un gas pasa por una válvula, y qué si mueve una turbina.
- Decir qué efectos de un gas real no aparecen en uno ideal.

**5. Cuando algo se parte en dos**
- Decidir qué fase es la estable a una presión y una temperatura dadas.
- Prever cómo cambia un punto de fusión o de ebullición con la presión, y de qué depende el signo.
- Decir qué empuja a una sustancia a pasar de un lugar a otro.
- Calcular el trabajo mínimo para separar una mezcla diluida.

**6. El azar, en serio**
- Actualizar una probabilidad con un dato, y decir qué supusiste antes de verlo.
- Distinguir independientes de no correlacionados, con un ejemplo.
- Calcular la esperanza de una suma aunque sus partes no sean independientes.
- Decir qué cambia si elegiste qué mirar después de ver el resultado.

**7. Muchos azares juntos**
- Decir cuándo una suma de muchos azares se parece a una campana, y dónde deja de parecerse.
- Estimar cuántos datos hacen falta para ver un efecto dado.
- Decir qué mide la entropía de una distribución, sin hablar de calor.
- Encontrar a dónde tiende un sistema que sólo recuerda su estado actual, y cuándo olvida el comienzo.

**8. Contar estados**
- Nombrar la hipótesis de la que cuelga todo el método.
- Obtener la energía media y sus fluctuaciones a partir de una sola suma.
- Decir por qué hay que tratar como iguales a las partículas iguales.
- Decidir quién ocupa un lugar cuando dos especies compiten por él.

**9. La flecha del tiempo**
- Decir por qué las leyes de la mecánica, solas, no dan una dirección al tiempo.
- Señalar en qué paso de la ecuación de Boltzmann entra la irreversibilidad.
- Explicar cómo conviven la recurrencia y la segunda ley.
- Decidir cuándo un gas deja de portarse como un fluido.

**10. Cuando las moléculas se atraen**
- Decir qué parte de la fuerza entre moléculas sube la presión y cuál la baja.
- Señalar qué predice mal la ecuación de van der Waals, y cómo se corrige.
- Distinguir un estado estable, uno que dura sin serlo y uno imposible.
- Decir qué tienen en común sustancias distintas cerca del punto crítico.

**11. Leer datos**
- Decir la diferencia entre la probabilidad de los datos y la de la hipótesis.
- Dar un resultado con su intervalo, y decir qué afirma ese intervalo.
- Decidir de antemano qué resultado te haría cambiar de idea.
- Decir qué no dice un valor p.
- Distinguir un error que se achica con más datos de uno que no.

## Lo que no pude comprobar

- **Los libros en papel:** Strogatz, Goldstein, Adkins, Sears–Salinger, Apostol, Simmons, Zemansky y Feynman I. Lo marcado "memoria" se mira ahí.
- **Blitzstein–Hwang:** no lo abrí. Es sólo para leer en línea.
- **Lo gratis:** abrí las secciones que cito de Teschl, Lebl, Stewart, Cline, Tong y Sussman–Wisdom, y las notas 4 a 11 y 17 de Kardar. De Rothman leí por dentro sólo partes de las clases 20–21, 23 y 24. De Orloff y Kamrin vi sólo el comienzo de cinco clases.
- **Los números de los problemas:** son cuentas mías con datos redondos, de memoria. La del helio supone $10^{12}$ átomos por m³ a 500 km de altura. El orden de magnitud aguanta; hay que rehacerla con una fuente.
- **Los problemas:** revisé si las ideas se sostienen; no los resolví.
