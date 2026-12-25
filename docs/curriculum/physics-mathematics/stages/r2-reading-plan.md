# Rama R2. Óptica e información cuánticas: qué leer, libro en mano

La rama empieza con **dos detectores que hacen clic a la vez** y termina con **un dato bien guardado en piezas que fallan todo el tiempo**. En el medio, un átomo bajo un láser, átomos frenados con luz y menos ruido que la nada. **Se hace entera sin comprar nada.** Son 36 lecturas en seis fases.

- **Para quién es:** para quien quiere ver la cuántica en una mesa de laboratorio, o saber qué hace de verdad una computadora cuántica. Es optativa.
- **Desde dónde se entra:** desde el final de la etapa 10. **La fase 3, desde la 12:** usa la ecuación de Fokker y Planck. La lectura 1 supone además qué es la correlación de un ruido, que se cuenta en la 12: si todavía no llegaste, empezá por la 2, que mira el mismo experimento.
- **Orden con las otras ramas:** ninguno. Son siete puertas distintas.
- **Son dos mitades.** Las fases 1 a 4 son de luz y átomos; la 5 y la 6, de información. Podés hacer una sola.

Empezá por la [fase 1](#fase-1-contar-clics) o, si te interesan las computadoras, por la [fase 5](#fase-5-cuentas-con-qubits).

## Qué es firme y qué no

| Qué | Dónde |
|---|---|
| **Establecido** | Todo lo de las fases 1 a 4, medido muchas veces. Los algoritmos, que son teoremas |
| **Modelo efectivo** | El átomo de dos niveles. El ruido que golpea a cada qubit por separado |
| **Abierto o en discusión** | Para qué va a servir una computadora cuántica, y cuándo. Si factorizar es de verdad difícil para una común: se cree, no se demostró |

## Los libros de la rama

| Libro | ¿Lo tenés? | Qué hace acá |
|---|---|---|
| Los trece tuyos | Sí | Ninguno llega a estos temas |
| **Steck**, *Quantum and Atom Optics* | Gratis | El hilo de las tres primeras fases |
| **Preskill**, notas de información cuántica | Gratis | El hilo de la fase 5. Son las de la etapa 10, otros capítulos |
| Lvovsky, *Squeezed Light* | Gratis | El hilo de la fase 4 |
| Spencer y otros, *Quantum Error Correction and Fault Tolerance* | Gratis | La corrección de errores, desde cero |
| Blandford y Thorne, capítulo 9 | Gratis | Una lectura |
| Tres artículos con fecha | Gratis | Una lectura cada uno |
| Gerry y Knight, sobre óptica cuántica, 2.ª edición | No. **Si querés un libro en papel, que sea éste** | Las fases 1, 2 y 4, más cortas y con menos cuentas |

**Tus libros no aportan ninguna lectura.** Todo se lee en pantalla y en inglés:

- **Steck:** [página del autor, Universidad de Oregón](https://atomoptics.uoregon.edu/~dsteck/teaching/quantum-optics/). Son más de mil páginas y se renueva seguido: acá se usan unas cien.
- **Preskill:** [notas del curso](https://www.preskill.caltech.edu/ph229/), un archivo por capítulo. Del 4, la versión corregida de 2001; del 5, la de 2015; del 6, la de 2022; del 7, la última.
- **Lvovsky:** [arXiv](https://arxiv.org/abs/1401.4118). **Spencer y otros:** [arXiv](https://arxiv.org/abs/2605.29137).
- **Blandford y Thorne:** [los capítulos sueltos](http://www.pmaweb.caltech.edu/Courses/ph136/yr2012/), los de la etapa 12.
- **Los artículos** están enlazados en su lectura.

**Sobre el libro en papel.** Cambridge, ISBN 9781009415293. El 5 y el 6 van con la fase 1; el 4 y el 8, con la 2; el 3 y el 7, con la 4. No trata los átomos fríos ni alcanza para los algoritmos.

## Las seis fases

| Fase | Lecturas | Qué vas a poder hacer | Problema de cierre (todos por escribir) |
|---|---|---|---|
| 1. Contar clics | 5 | Distinguir, por los clics, una lámpara de un átomo solo | La fuente que promete de a uno |
| 2. Un átomo bajo un láser | 6 | Seguir a un átomo que absorbe, emite y se olvida | Dos golpes y una espera |
| 3. Frío con luz | 5 | Decir hasta dónde se enfría un átomo, y por qué no más | El túnel que se busca dejando caer átomos |
| 4. Menos ruido que el vacío | 5 | Decir de dónde se saca el ruido que falta, y quién lo paga | El espejo que la luz empuja |
| 5. Cuentas con qubits | 8 | Decir qué problemas gana una computadora cuántica, y cuáles no | El candado con fecha de vencimiento |
| 6. Que el error no mate la cuenta | 7 | Explicar cómo se corrige algo que no se puede mirar | ¿Cuántos hacen falta para tener uno? |

## Cómo se usa

- **Una lectura por vez, de arriba hacia abajo.** La última columna dice cuáles se saltean.
- **Cada fase abre con lo que tenés que saber al terminar.** Leelo antes y volvé al final, con el libro cerrado. No es un examen ni frena nada.
- **La 2 va antes que la 3, y la 5 antes que la 6.** Lo demás se puede cambiar de lugar.
- **Los ejercicios de los textos no son obligatorios.** Los de Steck son muy buenos, si te sobra papel.

**Cosas que cambian de un texto a otro.** El tamaño del ruido del vacío depende de cómo se midan las variables: vale 1/2 en Lvovsky, y otros le ponen 1 o 1/4. $\Gamma$ es el ritmo con que un átomo se apaga; el ancho de su línea es lo mismo, en frecuencia angular. Un código $[[n,k,d]]$ usa $n$ qubits físicos para guardar $k$, y aguanta menos de $d/2$ errores.

**Las ediciones.** Los números son de Steck, revisión 0.16.11, noviembre de 2026; Lvovsky, versión 2, 2016; Spencer, versión de mayo de 2026. Si algo no coincide, buscá por título.

## Antes de empezar

Son preguntas para hacerse de memoria. Si una no sale, releé sólo lo que dice al lado.

| Pregunta | Si no sale |
|---|---|
| ¿Cómo se reparten los fotones en un estado coherente? | Tong, *Topics*, 4.4.2 |
| ¿Qué dice la ecuación de Lindblad que la de Schrödinger no puede decir? | Tong, *Topics*, 5.5.3 |
| ¿Qué le pasa a un sistema de dos niveles que se empuja a su frecuencia? | Tong, *Topics*, 4.3.1 |

## Fase 1. Contar clics

**Lo que tenés que saber al terminar**

- Decir por qué la luz de una lámpara llega amontonada, sin hablar de fotones.
- Decir qué resultado de dos detectores no lo puede dar ninguna onda clásica.
- Decir qué hace un espejo a medias con un solo fotón, y qué con dos iguales.
- Decir qué tienen que compartir dos fotones para interferir.

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 1 | Blandford–Thorne (gratis) | 9.6, correlaciones de potencia | Cómo se midió el tamaño de una estrella sin juntar la luz. Todavía sin fotones | Si no hiciste la etapa 12, sí |
| 2 | Steck (gratis) | 2.6 hasta terminar la 2.6.2: coherencia de segundo orden | El mismo experimento, con una desigualdad que la luz clásica no puede romper. Es el corazón de la fase | No |
| 3 | Steck | 16.1, contar fotones | Qué cuenta un detector, dicho con operadores | No |
| 4 | Steck | 16.2 y 16.3: espejos a medias, un fotón | El fotón no se parte. La interferencia, tampoco se pierde | No. Son dos páginas |
| 5 | Steck | 16.4 hasta terminar la 16.4.1: dos fotones | Entran uno por lado y salen siempre juntos | No. Hacela con lápiz |

**Por qué cambiás de libro.** Blandford y Thorne cuentan el experimento con ondas. Steck muestra qué parte de eso deja de alcanzar.

### Qué buscar

**Steck 2.6.** Encontrá la línea donde usa que la intensidad es un número. ¿Qué cambia si es un operador?

**Steck 16.4.1.** ¿Qué dos caminos se cancelan? ¿Se cancelarían con electrones?

### Problema 1. La fuente que promete de a uno

**Por escribir.** Te venden una fuente que larga los fotones de a uno. Con un espejo a medias y dos detectores comunes, que además hacen clic solos cada tanto, ¿cómo comprobás la promesa? ¿Cuánto hay que esperar, y qué resultado te haría devolverla?
Junta las coincidencias, contar sucesos sueltos y restar lo que no viene de la fuente.

## Fase 2. Un átomo bajo un láser

**Lo que tenés que saber al terminar**

- Dibujar el estado de un átomo de dos niveles como una flecha, y decir qué le hace un pulso corto.
- Decir por qué un átomo iluminado no puede pasar más de la mitad del tiempo excitado, si se espera lo suficiente.
- Decir qué parte de la luz que devuelve sigue el ritmo del láser y cuál no.
- Decir por qué el espectro se abre en tres cuando el láser es fuerte.
- Decir qué hace el átomo después de cada fotón, y cómo se nota en los clics.

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 6 | Steck | 5.1 y 5.2: el átomo y el campo, oscilaciones de Rabi | Repasa la etapa 8 y fija las letras | Rápido, si las recordás |
| 7 | Steck | 5.4 hasta terminar la 5.4.2: la esfera de Bloch, Ramsey, ecos | Casi todo lo que sigue es una flecha que gira | No |
| 8 | Steck | 5.5 hasta terminar la 5.5.2: ecuaciones ópticas de Bloch | La flecha, ahora con olvido. Es el corazón de la fase | De la 5.5.2, las soluciones exactas |
| 9 | Steck | 5.7 hasta terminar la 5.7.2: la luz que devuelve | Una parte obediente y otra que no | No |
| 10 | Steck | 5.7.3 y 5.7.4: el teorema de regresión, tres picos | De cómo se olvida el promedio sale cómo se olvida una fluctuación | Los pasos de la 5.7.4 |
| 11 | Steck | 5.7.5, sin amontonarse | El experimento de la fase 1, con un átomo solo | No. Es una página |

**Por qué no cambiás de libro.** Es un solo átomo y conviene un solo juego de letras.

### Qué buscar

**Steck 5.4.1.** Dos golpes cortos y separados ganan contra uno largo. ¿Qué decide la precisión, el golpe o la espera?

**Steck 5.7.2.** Con luz débil, el átomo se porta como una antena. ¿Qué parte crece cuando la luz es fuerte?

**Una segunda mirada.** Tong, *Topics*, 4.4.3: lo mismo con un solo modo de luz en una caja.

### Problema 2. Dos golpes y una espera

**Por escribir.** Un reloj atómico golpea a una nube de átomos dos veces y en el medio la deja sola. ¿Cuánto conviene esperar si los átomos se caen y se olvidan? ¿Cuántos hacen falta para no perder un segundo en millones de años, y qué error no se arregla con más átomos?
Junta la flecha que gira, el olvido y el azar de contar uno por uno.

## Fase 3. Frío con luz

**Lo que tenés que saber al terminar**

- Distinguir la fuerza que empuja a un átomo de la que lo atrapa, y decir de qué depende cada una.
- Decir por qué un láser sintonizado un poco corrido frena átomos en lugar de sólo empujarlos.
- Decir qué calienta mientras se enfría, y qué temperatura sale de esa pelea.
- Decir cómo puede haber un estado que no absorbe la luz que lo ilumina.
- Explicar qué mide un interferómetro hecho con átomos que caen.

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 12 | Steck | 1.4 hasta terminar la 1.4.3: fuerzas de la luz, melaza óptica | Todo con un resorte y una onda. La etapa 8 lo anunciaba | No |
| 13 | Steck | 5.8.1 a 5.8.5, por arriba; después, 5.8.6 a 5.8.8: fuerzas que tiemblan, el límite Doppler | Frenar y sacudir van juntos. Es el teorema de la etapa 12. Es el corazón de la fase | De la 5.8.1 a la 5.8.5, todo menos la fuerza que sale. De la 5.8.6, los pasos. Si no hiciste la etapa 12, quedate con la cuenta de la lectura 12: frenar y sacudir |
| 14 | Steck | 6.1, 6.1.1 y 6.1.4: transiciones Raman, elegir una velocidad | Dos láseres que hacen de uno, sin pasar por el nivel que se apaga | La 6.1.1, por arriba |
| 15 | Steck | 6.2 y 6.2.1: un estado oscuro, enfriar por debajo de un fotón | Los átomos quietos dejan de ver la luz | De la 6.2.1, las cuentas |
| 16 | Steck | 6.1.7, interferómetros de átomos | Partir un átomo en dos caminos con luz | No |

**Por qué no cambiás de libro.** Son temas repartidos en tres capítulos del mismo.

### Qué buscar

**Steck 1.4.3.** ¿Qué pasa si se corre el láser para el otro lado?

**Steck 5.8.8.** La temperatura mínima no depende de la masa. ¿Qué número del átomo la fija?

**Steck 6.1.7.** ¿Dónde aparece la aceleración en la diferencia de fases, y por qué va con el tiempo al cuadrado?

### Problema 3. El túnel que se busca dejando caer átomos

**Por escribir.** Se sospecha que hay un túnel viejo bajo una calle. Un hueco atrae un poquito menos. ¿Se lo puede encontrar dejando caer una nube de átomos fríos? ¿Qué tan fríos, cuánto tiempo de caída, y cómo se descuenta que la calle tiembla?
Junta la temperatura que se alcanza, tres pulsos de luz y el peso de lo que falta.

## Fase 4. Menos ruido que el vacío

**Lo que tenés que saber al terminar**

- Leer en un dibujo de Wigner si un estado es clásico, comprimido o ninguna de las dos cosas.
- Decir por qué el vacío comprimido tiene fotones aunque su campo promedio sea cero.
- Decir qué le hace la pérdida de unos pocos fotones a un ruido muy reducido.
- Decir por qué puerta de un interferómetro entra el ruido.

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 17 | Steck | 4.3 hasta terminar la 4.3.4: la distribución de Wigner, ejemplos | Un estado como un dibujo en el plano. A veces, con partes negativas | Las propiedades, por arriba |
| 18 | Lvovsky (gratis) | I, qué es la luz comprimida | De uno y de a dos. Es la etapa 10, con más dibujos | Rápido, si la recordás |
| 19 | Lvovsky | II; después, III, sólo el apartado A: rasgos, cómo se detecta | Cómo se mide un ruido más chico que el de no tener nada. Es el corazón de la fase | No |
| 20 | Lvovsky | IV, sólo el apartado A: con un cristal | Un fotón entra y dos salen. De ahí sale todo | Las fórmulas del ancho |
| 21 | Lvovsky y McCuller | Lvovsky VI; después, [McCuller y otros](https://arxiv.org/abs/2003.13443), hasta terminar la sección I | Oír choques de agujeros negros con esto. El segundo es de **marzo de 2020** | Los detalles del aparato |

**Por qué cambiás de libro.** Lvovsky escribe para quien va a armar el experimento. McCuller y los otros lo tienen armado.

### Qué buscar

**Lvovsky II.** ¿Qué queda del ruido reducido si se pierde la mitad de la luz? ¿Y si la reducción era infinita?

**Lvovsky VI.** Dice que las ondas gravitatorias todavía no se vieron. ¿De qué año es el texto, y qué pasó después?

**McCuller.** Hay dos ruidos y tiran para lados opuestos. ¿Cuál manda abajo?

### Problema 4. El espejo que la luz empuja

**Por escribir.** Un detector mide cuánto se mueve un espejo de cuarenta kilos con luz. Con más luz cuenta mejor, pero la luz también lo empuja. ¿Cuánta conviene, qué precisión queda, y por qué comprimir la luz siempre igual no alcanza para toda la música?
Junta contar fotones, el empuje de cada uno y un ruido que se puede apretar de un solo lado.

## Fase 5. Cuentas con qubits

**Lo que tenés que saber al terminar**

- Decir qué supone un experimento de Bell, y qué dos escapes hubo que cerrar.
- Decir qué se puede mandar con un par compartido que sin él no, y qué no se puede ni así.
- Decir qué hace falta para armar cualquier cuenta cuántica, y por qué casi todas son inalcanzables igual.
- Contar cómo se pasa de factorizar a encontrar un ritmo, y qué hace la parte cuántica.
- Decir cuánto se gana al buscar a ciegas, y por qué no se puede ganar más.

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 22 | Preskill, 4 (gratis) | 4.3.6 y 4.4.1: experimentos y escapes, codificación densa | Dónde quedó la discusión, y la primera cosa útil | No |
| 23 | Preskill, 4 | 4.5.1 y 4.5.2: claves, no se puede copiar | Una clave que delata a quien la mira, con las cuentas | La 4.5.2, si la recordás |
| 24 | Preskill, 5 | 5.3, y 5.4 hasta terminar la 5.4.2: circuitos, compuertas universales | Qué es una cuenta cuántica, sin elegir máquina | Las pruebas, por arriba |
| 25 | Preskill, 6 | 6.1, algunos algoritmos | Tres clases de ventaja, y son muy distintas | No |
| 26 | Preskill, 6 | 6.2 hasta terminar la 6.2.2: encontrar un período | Fourier, con muy pocos pasos. Es el corazón de la fase | No |
| 27 | Preskill, 6 | 6.3 hasta terminar la 6.3.2: factorizar, RSA | Un ritmo escondido en los números enteros | No |
| 28 | Preskill, 6 | 6.6 y 6.7: buscar, y por qué no se puede mejorar | Una ventaja real, y chica | De la 6.7, la prueba |
| 29 | Preskill, 6 | 6.8.1, simular la evolución | Lo primero para lo que se pensó una máquina así | No |

**Por qué no cambiás de libro.** Preskill enseña este curso desde hace casi treinta años, y sigue corrigiendo las notas.

### Qué buscar

**Preskill 6.1.** Marcá qué ventajas están demostradas y cuáles se creen. No son las mismas.

**Preskill 6.2.** La máquina prueba todos los casos a la vez. ¿Por qué eso solo no sirve para nada?

**Para ir más a fondo.** Preskill 10.6, sobre cuántos datos entran en un qubit, y 6.8.2.

### Problema 5. El candado con fecha de vencimiento

**Por escribir.** Un hospital guarda historias clínicas cifradas que tienen que seguir secretas cincuenta años. Alguien puede copiarlas ahora y esperar una máquina mejor. ¿Qué cerraduras se rompen del todo, cuáles sólo hay que hacer más largas, y cuándo conviene cambiarlas?
Junta encontrar un ritmo, buscar a ciegas y tres plazos que corren a la vez.

## Fase 6. Que el error no mate la cuenta

**Lo que tenés que saber al terminar**

- Decir qué se mira para saber si hubo un error sin enterarse del dato.
- Decir por qué alcanza con corregir unos pocos errores distintos si los posibles son infinitos.
- Decir cómo guarda un dato el código tórico, y qué error no puede notar.
- Decir qué promete el teorema del umbral, y qué supone del ruido.
- Contar qué se demostró en un aparato y qué falta para que sirva.

| N.º | Libro | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 30 | Spencer y otros (gratis) | 3.2 y 3.3: el código de repetición, el de nueve qubits | No se copia: se reparte. El primer código que corrige todo | No |
| 31 | Preskill, 7 | 7.1 y 7.2: qué es un código, cuándo se puede corregir | Una condición corta: el ambiente no se enteró de nada. Es el corazón de la fase | De la 7.2, la prueba |
| 32 | Spencer y otros | 4.2, códigos estabilizadores | Describir un estado por las preguntas que ya tienen respuesta | No |
| 33 | Preskill, 7 | 7.18 completa: el código tórico, el umbral, qué cuesta | Los errores son puntas de caminos. Corregir es unirlas. Y al final, cuántos qubits pide | La 7.18.2. La 7.18.4 es sólo un título |
| 34 | Spencer y otros | 13.1 y 13.5: cómo se contagia un error, el umbral | Corregir también se hace con piezas que fallan | La recursión, por arriba |
| 35 | Google (gratis) | [*Quantum Error Correction Below the Surface Code Threshold*](https://arxiv.org/abs/2408.13687): el resumen, I y II | **Agosto de 2024.** Agregar qubits ruidosos dio, por fin, menos ruido | Los detalles del aparato. Si ya la leíste en el destino D7, alcanza con repasarla |
| 36 | Eisert y Preskill (gratis) | [*Mind the Gaps: The Fraught Road to Quantum Advantage*](https://arxiv.org/abs/2510.19928): I a III, V y VI | **Octubre de 2025, revisada en mayo de 2026.** Qué falta, contado por dos que quieren que salga bien | La parte de aprendizaje automático. Si ya la leíste en D7, repasala |

**Por qué cambiás de libro.** Spencer y los otros explican despacio; es una prepublicación nueva y poco probada. Preskill da la condición exacta. Al final, el estado del asunto.

### Qué buscar

**Preskill 7.2.** ¿Qué tendría que haber aprendido el ambiente para que no se pueda corregir?

**Preskill 7.18.** Dibujá un error que da toda la vuelta. ¿Qué detector suena?

**Google.** Hay un tipo de error que apareció una vez por hora y no se sabe de dónde sale. ¿Qué parte del teorema del umbral no lo cubre?

**Qué sigue abierto.** Nadie corrió una cuenta larga y útil con qubits corregidos, a la fecha de la última lectura. Buscá si hay algo más nuevo.

### Problema 6. ¿Cuántos hacen falta para tener uno?

**Por escribir.** Un aparato guardó un dato con un centenar de qubits malos, y al agrandar el código un escalón el error bajó a menos de la mitad. Si se sigue así, ¿cuántos hacen falta para una cuenta de mil millones de pasos? ¿Qué conviene más, tener el doble o que cada uno falle la mitad? ¿Y qué podría arruinar la extrapolación?
Junta el tamaño de un código, un error que baja de a escalones y errores que llegan juntos.

## Qué viene después

La luz comprimida vuelve en la etapa 20, hecha por el universo. El código tórico es también una fase de la materia: está en la rama R1. Los detectores de ondas siguen en la R6. El destino D7 tiene un punto de partida para la información cuántica.

---

[Destinos y ramas](destinations-and-branches.md) · [Mapa de la carrera](../README.md) · [Qué se comprobó de este plan](branches-notes.md#r2-óptica-e-información-cuánticas)
