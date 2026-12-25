# Notas del plan de lectura de la etapa 1

Para quien mantiene el plan. Quien estudia no necesita leer esto: [su documento es el plan](01-reading-plan.md).

- [Estado](#estado)
- [Por qué se escribió de nuevo](#por-qué-se-escribió-de-nuevo)
- [La prueba de los cierres](#la-prueba-de-los-cierres)
- [La prueba de los puntos](#la-prueba-de-los-puntos)
- [Lo que la prueba no pudo cerrar](#lo-que-la-prueba-no-pudo-cerrar)
- [Qué se hizo con los dos estudiantes](#qué-se-hizo-con-los-dos-estudiantes)
- [Páginas y horas](#páginas-y-horas)
- [Qué salió del plan anterior](#qué-salió-del-plan-anterior)
- [Quién leyó qué](#quién-leyó-qué)
- [Qué toman las etapas que siguen](#qué-toman-las-etapas-que-siguen)
- [Qué cambiaría en E01](#qué-cambiaría-en-e01)
- [Al pasar a content/](#al-pasar-a-content)

## Estado

- **Escrito por una IA el 25 de diciembre de 2026,** en lugar del plan de once fases. Ninguna persona experta lo revisó.
- **Dos IA hicieron de estudiantes** por el camino gratis y resolvieron los catorce problemas: [fases 1 a 7](../../../../odd/research/student-stage-1-phases-1-7.md) y [8 a 14](../../../../odd/research/student-stage-1-phases-8-14.md). Los resultados coincidieron. [Qué se cambió](#qué-se-hizo-con-los-dos-estudiantes). Lo corregido no lo leyó nadie más.
- **Falta mostrarlo a la persona** antes de tocar `content/`.
- **Las palabras de las pruebas** son las de las [fichas de capítulos](../chapters/README.md): *abierto*, *curso*, *reseña*, *índice*, *memoria*. «Trabajado» quiere decir que lo deduce o trae ejemplos; «contado», que lo explica.

## Por qué se escribió de nuevo

El plan anterior juzgaba los capítulos por el título. La persona encontró que el problema 1 no se podía resolver con lo leído (L25 a L28 de `odd/brief.md`). La [auditoría](../../../../odd/research/audit-stage-1-readings.md) confirmó lo mismo en nueve de los once.

| Decisión | Razón |
|---|---|
| Un hilo de mecánica que enseña a resolver, con dos caminos | [Elección del libro](../../../../odd/research/working-book-stage-1.md). Feynman deduce mucho y casi nunca resuelve con números |
| Feynman acompaña | Va después de calcular. Es obligatorio donde sólo él hace el trabajo: 1, 2 y 4 (las ideas), 5 y 6 (medir y el azar), 7 (abre la gravitación), 9 (la tabla paso a paso), 12 (qué es una fuerza), 15 (el reloj de luz) y 47 (el sonido) |
| Feynman 15 va **antes** de Tong o Kleppner | Excepción. La ficha da el reloj de luz y Michelson y Morley como *trabajados*, y Tong empieza de golpe |
| Energía antes que choques; relatividad después de las órbitas | El orden de los [cursos reales](../../../../odd/research/courses-classical-physics.md) |
| Catorce fases | La fuerza y la energía se separaron, y también el giro y las órbitas: cada una enseña algo que antes nadie enseñaba. La cuerda se separó del sonido, porque la fase 11 anterior tenía nueve lecturas |
| El cálculo se adelantó | Dourmashkin 4.6 ya integra. El teorema fundamental pasó a la fase 3, y los logaritmos, que faltaban, entran antes de Simmons § 4 y de las sogas |
| Georgi entra en cuatro lecturas principales | En los capítulos 2 a 8 de King, *trabajado* es de memoria. Georgi está abierto y hace las cuentas que piden los problemas 12 y 13 |
| Los problemas son de cursos en seis fases | 4, 5 y 7, de MIT 8.012; 11, 12 y 13, de MIT 8.03. En las otras ocho quedaron los nuestros: traen números, que los de 8.012 no piden, y en las fases 1 a 3 no hay ninguno publicado que calce |

**El problema 9 pudo ser de un curso.** MIT 8.20, de 2021, publica [exámenes resueltos](https://ocw.mit.edu/courses/8-20-introduction-to-special-relativity-january-iap-2021/pages/exams/). Se abrieron: son preguntas cortas sobre mellizos, galpones y señales, casi todas resueltas ya en Tong 7.2. Se dejó el viaje a 1 g, que las junta, y Tong 7.4.6 quedó después, como segunda solución.

**La bola en el tazón** (2007, final, n.º 6) no cierra la fase 10, contra lo que proponía la ficha: King 1 resuelve por energía casi todo.

## La prueba de los cierres

Cada cosa que el problema necesita, quién la enseña **antes** en este plan, a qué profundidad y cómo se sabe. Ninguna línea se apoya en *memoria*. «Lo da el enunciado» es de los nuestros; «lo da la nota», de los del MIT.

Donde King figura como *índice*, al lado hay siempre un texto abierto que está en la misma lectura o en otra anterior del plan.

### Problema 1. El pájaro que bebe

| Qué necesita | Quién lo enseña antes |
|---|---|
| Hielo, agua y vapor; el calor es movimiento | Feynman 1-2: contado, *reseña* |
| Al evaporarse, el líquido que queda se enfría | Lo da el enunciado. Feynman 1-3 lo trae, pero sólo consta de *memoria* |
| El calor pasa de lo caliente a lo frío | Lo da el enunciado |
| El aire tapado se llena de vapor | Lo da el enunciado |
| El líquido de adentro sube si la cabeza está más fría | Lo da el enunciado |
| No hay movimiento perpetuo; peso por altura | Feynman 4-2: trabajado, *reseña* |
| Una ley general sin saber el mecanismo | Feynman 4-1: contado, *reseña* |
| Unidades | Gramos y milímetros, para un cociente. No hace falta el joule |

### Problema 2. La edad de un fogón

| Qué necesita | Quién lo enseña antes |
|---|---|
| Fracción que queda, $2^{-t/5730}$ | La fórmula la da el enunciado. La idea: Feynman 5-4, *índice*. Con cálculo llega en Simmons § 4: *abierto*, dos fases después |
| Lo que cuenta el detector es proporcional a lo que queda | Lo da el enunciado |
| Despejar $t$ con logaritmos | Escuela secundaria, dicho al comienzo del plan |
| Cuánto varía una cuenta de cosas raras, $\sqrt N$ | Lo da el enunciado. Feynman 6-3 trabaja la moneda justa, $\tfrac12\sqrt N$: *reseña* |
| Restar el detector vacío, y sumar los cuadrados de los márgenes | Lo da el enunciado |
| Margen de una diferencia de edades | Lo da el enunciado |
| Pasar el margen a años | Calcular la edad dos veces: aritmética |
| El margen de la edad baja en proporción con el de la cuenta | Son cambios chicos: se comprueba recalculando la edad. La solución lo dice |
| Criterio de «dos márgenes» | Lo da el enunciado |
| El margen relativo baja como la raíz del tiempo | De la regla del enunciado; la misma idea, Feynman 6-3: trabajado, *reseña* |
| Error que el tiempo no achica | Una mezcla del 1 %: proporciones |

### Problema 3. Si la Luna se detuviera

| Qué necesita | Con Dourmashkin | Con Kleppner |
|---|---|---|
| La atracción baja con el cuadrado de la distancia | Lo da el enunciado | Lo mismo |
| Aceleración en un círculo | D 6.3 y 6.4: trabajado, *abierto* | KK 1.8 y 1.10: trabajado, *índice* (ej. 1.8) |
| $\tfrac12at^2$, y el tiempo de caída | D 4.5: trabajado, *abierto*, con números | KK 1.9: trabajado, *índice* (ej. 1.9) |
| $\sqrt{r^2+s^2}\approx r+s^2/2r$ | Lo da el enunciado | Lo mismo |
| Seguir un movimiento con una tabla | Feynman 9-6 y 9-7: trabajado, *reseña* | Lo mismo |
| Velocidad de la mitad del paso; la distancia inicial como unidad | Lo da el enunciado | Lo mismo |
| Cuánto vale la unidad de tiempo, $\sqrt{r_0/a_0}$ | Por las unidades. D 2.3: trabajado, *abierto* | Por las unidades. KK 2.8: *índice*, con D 2.3 de apoyo |
| Tercera ley de Kepler con el semieje; elipse muy fina | Lo da el enunciado | Lo mismo |
| Adónde va el foco cuando la elipse se afina | Lo da el enunciado | Lo mismo |
| De punta a punta es media vuelta | Lo da el enunciado | Lo mismo |
| Metros, segundos, días | D 4.4 y 4.5: *abierto*, con números | KK 2.7: *índice*. Son conversiones de la secundaria |

### Problema 4. El regulador de bolas y el disco que acelera

| Qué necesita | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Un diagrama por cuerpo, equilibrio vertical | D 8.4 y ej. 8.8: trabajado, *abierto* | KK 2.9: trabajado, *índice* (ej. 2.4 a 2.6) |
| Varilla sin peso: fuerza sólo a lo largo, igual en las dos puntas | Lo da la nota. D 8.5.1 trata una soga, no una varilla | Lo da la nota |
| Usar la fórmula de (a) mientras el giro cambia | Lo da la nota | Lo mismo |
| $\omega=\alpha t$ y ángulo $\tfrac12\alpha t^2$ | Lo da la nota. La misma cuenta, con distancias, D 4.5: trabajado, *abierto* | Lo da la nota. KK 1.9: trabajado, *índice* (ej. 1.9) |
| Fuerza hacia el eje, con ángulo | D 9.1 y ej. 9.5: trabajado, *abierto* | KK 2.10: trabajado, *índice* (ej. 2.10, péndulo cónico) |
| Aceleración con dos partes, hacia el eje y de costado | D 6.3: trabajado, *abierto* | KK 1.11: trabajado, *índice* (seis ejemplos) |
| Rozamiento quieto, con su tope $\mu N$ | D 8.3.2 y ej. 9.6: trabajado, *abierto* | KK 3.4: trabajado, *índice* (ej. 3.4) |
| Sumar dos flechas perpendiculares | D 3.1 y 3.3: trabajado, *abierto* | KK 1.3 y 1.5: trabajado, *índice* |
| Derivar la altura respecto del tiempo, en cadena | Apostol 4.10: trabajado, *curso* | Lo mismo |
| Vueltas por minuto, radianes | D 6.2 y 6.4: trabajado, *abierto* | KK 1.8: trabajado, *índice* (ej. 1.8). Son conversiones |

### Problema 5. El planeta que cae de a poco, y una fuerza rara

| Qué necesita | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Energía potencial de $1/r^2$ | D 14.4.3: trabajado, *abierto* | KK 5.5: trabajado, *índice* (ej. 5.14) |
| Órbita circular: energía cinética desde Newton | D 9.2: trabajado, *abierto* | KK 2.10 y 3.3: trabajado, *índice* (ej. 2.10); la aceleración, ej. 1.8 |
| Energía para escapar | D 14.9: trabajado, *abierto* (ej. 14.2) | KK 5.2 y 5.3: trabajado, *índice* (ej. 5.3 y 5.5) |
| Trabajo de un roce a lo largo de una vuelta | D 13.9 y 14.7: trabajado, *abierto* | KK 5.3 y 5.8: trabajado, *índice* (ej. 5.10 y 5.17) |
| Pasar de $\Delta E$ a $\Delta r$ | Derivar $1/r$. Apostol 4.4 y 4.5: trabajado, *curso* | Lo mismo |
| Integrar $1/x^2$, $1/x^3$, $1/x^4$ | Apostol 5.3 y 5.6: trabajado, *curso* | Lo mismo |
| Dibujar $U$, equilibrios, cuál es estable | D 14.6: trabajado, *abierto* | KK 5.7: *índice*; D 14.6: trabajado, *abierto*, en la misma lectura |
| Resorte que imita a un mínimo, y su período | Lo da la nota | Lo da la nota. También KK 6.2: trabajado, *índice* (ej. 6.1) |
| Algo quieto en un equilibrio inestable que «se mueve» | Lo da la nota | Lo mismo |
| Conservación entre dos puntos | D 14.5: trabajado, *abierto* | KK 5.4: *curso* |
| Joules y watts | D 13.4 y 13.7: trabajado, *abierto*, con números | KK 5.3: trabajado, *índice* (ej. 5.6, con números) |

### Problema 6. La sonda que le roba velocidad a Júpiter

| Qué necesita | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Restar y sumar velocidades en el plano | D 11.3 y 11.4: trabajado, *abierto*, con números | KK 1.3, 1.5 y 9.2: *índice* y *curso* |
| Misma rapidez al llegar y al irse | D 14.4.3 y 14.5: trabajado, *abierto* | KK 5.4 y 5.5: *curso*; ej. 5.3 |
| Algo muy pesado casi no se lleva energía | D 15.2 y 15.4: trabajado, *abierto* | KK 6.5: trabajado, *índice* (ej. 6.8) |
| Conservación del momento con flechas | D 10.7 y 15.6: trabajado, *abierto* | KK 4.5 y 6.5: trabajado, *índice* (ej. 4.9 y 6.9) |
| $\tfrac12mv^2$ en joules | D 13.2: trabajado, *abierto*, con números | KK 5.3: trabajado, *índice* (ej. 5.6) |
| Cuadrado de una suma con producto escalar | D 13.8: trabajado, *abierto*. Apostol 12.5: *índice* | KK 1.4: trabajado, *índice* (ej. 1.1). Apostol 12.5: *índice* |
| Girar una velocidad sin cambiarle el tamaño | D 15.7: trabajado, *abierto* | KK 6.5: trabajado, *índice* (ej. 6.9) |
| Las leyes valen igual vistas desde Júpiter | D 11.2: trabajado, *abierto*. Que va parejo lo da el enunciado | KK 9.2: *curso* e *índice* |
| Velocidad de escape del Sol | Lo da el enunciado | Lo mismo |

### Problema 7. Dos discos que se pegan

| Qué necesita | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Conservación del momento | D 10.7: trabajado, *abierto* | KK 4.5: trabajado, *índice* (ej. 4.9) |
| Centro de masa de dos cuerpos | D 10.5: trabajado, *abierto*, con números | KK 4.3: trabajado, *índice* (ej. 4.2 y 4.3) |
| Momento angular de algo que pasa de costado | D 19.2: trabajado, *abierto* (ej. 19.1) | KK 7.2: trabajado, *índice* (ej. 7.1) |
| Sumar el giro propio y el del centro | D 20.3: trabajado, *abierto* | KK 7.8: trabajado, *índice* (ej. 7.13 y 7.14) |
| Momento de inercia de un disco | D 16.3: trabajado, *abierto* (ej. 16.2) | KK 7.3: trabajado, *índice* (ej. 7.3) |
| Ejes paralelos | D 16A: trabajado, *abierto* | KK 7.3: *índice* (pág. 249); D 16A: trabajado, *abierto*, en la misma lectura |
| Conservación del momento angular en un choque | D 19.8 y ej. 21.6: trabajado, *abierto* | KK 7.5 y 7.8: trabajado, *índice* (ej. 7.14) |
| Contar desde un punto quieto de la mesa, por donde pasa el centro de masa | Lo da la pista 1. D 20.3: trabajado, *abierto* | Lo da la pista 1. KK 7.8: trabajado, *índice* (ej. 7.13) |
| Energía de avance más energía de giro | D 20.4 y 20.5: trabajado, *abierto* | KK 7.9: trabajado, *índice* (ej. 7.15 y 7.16) |

### Problema 8. La Luna que se aleja

| Qué necesita | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Dos bultos, y que la Tierra los arrastra | Lo da el enunciado. Feynman 7-4: contado, *reseña* | Lo da el enunciado. KK 9.4: trabajado, *índice* (ej. 9.4) |
| El bulto cercano tira más que el lejano | La ley $1/r^2$. D 9.2: trabajado, *abierto* | KK 3.3 y 9.4: trabajado, *índice* (ej. 9.4) |
| Masa reducida | Lo da el enunciado. D 25.2: trabajado, *abierto* | Lo da el enunciado. KK 10.2: *índice* |
| Velocidad angular de una órbita circular | D 9.2: trabajado, *abierto*, con números | KK 2.10 y 3.3: *índice*; 10.5: trabajado, *índice* (ej. 10.5) |
| Momento angular de la órbita, y el del giro | D 19.2 y ej. 20.5: trabajado, *abierto*, con números | KK 7.2, 7.3 y 7.8: trabajado, *índice* (ej. 7.2, 7.3 y 7.13) |
| Torque es lo que cambia el momento angular | D 19.3 a 19.6: trabajado, *abierto* | KK 7.5: *curso*; ej. 7.7 |
| Derivar $\sqrt a$, en cadena con el tiempo | Apostol 4.4 y 4.10: trabajado, *curso* | Lo mismo |
| Potencia de un torque | Lo da el enunciado. D 17.5: trabajado, *abierto* | Lo da el enunciado. La lectura 43 manda además a D 17.5 |
| Resolver probando | Lo da el enunciado | Lo mismo |
| Qué queda fijo al correr un poco la Luna | Lo da el enunciado: el momento angular total | Lo mismo |
| Hacia dónde vuelve el sistema | Comparar el día y el mes: lo guía el enunciado | Lo mismo |
| La órbita sigue siendo casi un círculo; lo que gana una la pierde la otra | Lo da el enunciado | Lo mismo |
| Sumar dos momentos angulares con un ángulo | D 3.3 y 19.6: trabajado, *abierto* | KK 1.3 y 8.2: trabajado, *índice* (ej. 1.1 y 8.4) |

### Problema 9. Un viaje a Alfa Centauri a 1 g

| Qué necesita | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Balanza constante es fuerza constante vista desde la Tierra | Lo da el enunciado. Tong 7.4.6 lo deduce, después | Lo mismo |
| Momento $\gamma mv$ y energía $\gamma mc^2$ | Tong 7.4.3: trabajado, *abierto* | KK 13.2 y 13.3: trabajado, *índice* (ej. 13.1 y 13.2) |
| El trabajo sigue siendo la energía ganada | Tong 7.4.5: trabajado, *abierto* | Tong 7.4.5: trabajado, *abierto*: la lectura 58 la pide |
| El reloj de a bordo suma $dt/\gamma$ | Tong 7.4.1: trabajado, *abierto* | KK 12.8: trabajado, *índice* (ej. 12.4; tiempo propio, pág. 459) |
| La integral que da el logaritmo | La da el enunciado | Lo mismo |
| Distancia contraída | Tong 7.2.4: trabajado, *abierto* | KK 12.8: *índice* (págs. 457 a 459) |
| Aproximar $1/\sqrt{1+u^2}$, con su error | Apostol 7.5 y 7.6: trabajado, *curso* | Lo mismo |
| La luz lleva momento $E/c$ | Tong 7.4.4: trabajado, *abierto* | KK 13.5: trabajado, *índice* (ej. 13.5) |
| Momento y energía totales | Tong 7.4.3 y 7.4.4: *abierto*; D 12.3: trabajado, *abierto* | KK 13.3 a 13.5: trabajado, *índice*; 4.8 |
| Fracciones que se multiplican | Lo da el enunciado | Lo mismo |
| Rayos de luz en el dibujo | Tong 7.1.2 y 7.2.2: trabajado, *abierto* | Tong 7.1.2 y 7.2.2: trabajado, *abierto*: la lectura 56 las pide |
| La segunda mitad dura y mide lo mismo que la primera | Frena «del mismo modo», dice el enunciado | Lo mismo |
| $1+u-\sqrt{1+u^2}$ no pasa de 1 | Se prueba con números. La solución lo dice | Lo mismo |

### Problema 10. El reloj que adelanta cuando se ensucia

| Qué necesita | Quién lo enseña antes |
|---|---|
| Energía de la pesa | D 14.4.1: trabajado, *abierto*. Con Kleppner: KK 5.3: trabajado, *índice* (ej. 5.6) |
| Energía del péndulo con ángulo chico | King 1.3: trabajado, *abierto* |
| Reducirse a la mitad cada 15 minutos es una exponencial | Simmons § 4: trabajado, *abierto* |
| La energía va con el cuadrado de la amplitud | King 1.2.5: trabajado, *abierto*. D 23.5.1: trabajado, *abierto* |
| $Q$, y la frecuencia con rozamiento | D 23.5: trabajado, *abierto*. King 2.3: *índice* |
| $\sqrt{1-x}\approx1-x/2$ | Apostol 7.5 y 7.6: trabajado, *curso* |
| Período con amplitud grande | D 24A: trabajado, *abierto*. Simmons § 5: trabajado, *abierto* |
| El estado como punto que gira; qué cambia un empujón | Lo da el enunciado |
| Partir una flecha en dos | Con complejos, D 23B: *abierto*. Sin ellos, D 3.3: trabajado, *abierto*, o KK 1.5: trabajado, *índice* |
| Radianes | King 1.3: trabajado, *abierto*, con números |

### Problema 11. Dos maneras de empujar

| Qué necesita | Quién lo enseña antes |
|---|---|
| Fuerza del resorte y del amortiguador con la otra punta en movimiento | Lo da la nota |
| Escribir la ecuación | D 23.5 y 23.6: trabajado, *abierto*. King 3.2: *índice* |
| Resolver con complejos | D 23D: trabajado, *abierto*. King 3.6: *índice*. Feynman 23-2: trabajado, *reseña* |
| Amplitud como módulo de un cociente | D 23B y 23D: trabajado, *abierto*. Apostol 9: *índice* |
| Hallar el máximo derivando | D 23.6.1 lo hace con la fuerza sobre la masa: trabajado, *abierto*. Apostol 4: *curso* |
| Límites muy lento y muy rápido | D 23.6: trabajado, *abierto* |
| Sumar dos empujes | Simmons § 14: *reseña*. Georgi 3.1.2 lo repite después |
| El peso no aparece | Lo da la nota. King 1.2, el resorte vertical: trabajado, *abierto* |
| Mismo tamaño no es mismo movimiento | Lo da la nota. La fase sale de D 23D: trabajado, *abierto* |

### Problema 12. Dos masas distintas, y dos cuentas en un hilo

| Qué necesita | Quién lo enseña antes |
|---|---|
| Tirón de costado de una banda tensa | Lo da la nota |
| Escribir dos ecuaciones acopladas, masas distintas | Georgi 3.1.1: trabajado, *abierto* |
| Multiplicar matrices, determinante | Georgi 3.2: trabajado, *abierto*. Sin ellas, el camino que da el plan bajo la tabla |
| Buscar un ritmo común; ecuación para $\omega^2$ | Georgi 3.3, desde el comienzo, y 3.3.3: trabajado, *abierto*. King 4.4: *índice* |
| Cuánto se mueve cada parte en cada modo | Georgi 3.3.2 y 3.3.3: trabajado, *abierto* |
| Qué es la matriz que pide B | Lo da la nota. Georgi 3.1.1: trabajado, *abierto* |
| Modos por simetría | Georgi 4.1: trabajado, *abierto* |
| Soltar una sola parte desde el reposo | Georgi 4.1.1: trabajado, *abierto*. King 4.3: *índice* |
| $\sqrt5$ no es un cociente de enteros | Se razona como $\sqrt2$ en la secundaria. Es sólo de nuestra pregunta, y su respuesta lo dice |

### Problema 13. Una cuerda golpeada, y un pulso que cruza

| Qué necesita | Quién lo enseña antes |
|---|---|
| Modos de una cuerda con extremos fijos | Georgi 6.2.1: trabajado, *abierto*. King 6.1: *índice* |
| Repartir una función en modos con una integral | Georgi 6.2.1 y 6.2.3: trabajado, *abierto*. King 6.4: *índice* |
| Integrar un seno por tramos | Apostol 5.3 y 5.7: trabajado, *curso* |
| Una cuerda que arranca derecha y con velocidad | Lo da la nota |
| Derivar la suma término a término | Lo da la nota. Apostol 11 llega en la fase 14 |
| Dibujar los dos pulsos que se separan | Lo da la nota |
| Ecuación de onda y velocidad $\sqrt{T/\mu}$ | Georgi 6.1, con lo que la fila 82 aclara de su capítulo 5: trabajado, *abierto*. King 5.4: *índice* |
| Condiciones en la unión, con un anillo y otra tensión | Georgi 9.1.3, figura 9.2: trabajado, *abierto* |
| Cuánto vuelve y cuánto pasa | Georgi 9.1.2 y 9.1.3: trabajado, *abierto*. King 5.7: *índice* |
| Pasar de una onda $e^{ikx}$ a un pulso cualquiera | Lo da la nota |
| Lo que vuelve se dibuja como en un espejo | Lo da la nota |
| Rebote al revés en una pared | Georgi 9.1.3, con impedancia enorme: trabajado, *abierto*. King 5.7: *índice* |

### Problema 14. La octava que no es el doble

| Qué necesita | Quién lo enseña antes |
|---|---|
| Probar un modo en una ecuación nueva | Georgi 6.1 y 6.2.1 lo hacen con la de siempre: trabajado, *abierto*. La ecuación y los extremos los da el enunciado |
| Derivar cuatro veces respecto de $x$ | Apostol 4.22 (derivadas de orden superior): *índice*. Es derivar un seno: 4.4, *curso* |
| Tensión desde la frecuencia | Georgi 6.1 y 6.2.1: trabajado, *abierto*. King 6.1: *índice* |
| Dos sonidos casi iguales laten a la diferencia | Lo da el enunciado. King 8.1: *índice*. Georgi 10.2.1 da un producto de cosenos con la **mitad** de la diferencia, y no habla de latidos |
| Lo que se alarga la cuerda, $\sqrt{p^2L^2+h^2}-pL\approx h^2/2pL$ | Apostol 7.5: trabajado, *curso* |
| La relación entre frecuencia y $q$ vale para cualquier $q$, no sólo para los modos | Georgi 8.1.1: trabajado, *abierto* |
| $\sqrt{1+x}\approx1+x/2$ | Apostol 7.5: trabajado, *curso* |
| Coeficientes de una cuerda levantada con el dedo | Georgi 6.2.3, con la cuerda levantada en 3/4: trabajado, *abierto*. King 6.4: *índice* |
| Energía de un modo, y de la cuerda levantada | Lo da el enunciado |
| Convergencia uniforme (sólo en el control) | Apostol 11.1 a 11.4: trabajado, *curso*; 11.5: *índice* |
| Velocidad de fase y de grupo | Georgi 10.2.1: trabajado, *abierto*. King 8.2: *índice* |
| Newton, pascales, masa por metro | D 2.2 y 8.5: *abierto*. El pascal lo da la ecuación del enunciado. Con Kleppner: KK 2.7: *índice*. El pascal lo da la ecuación del enunciado |

## La prueba de los puntos

Lo mismo, más corto, para cada punto de «Lo que tenés que saber» de cada fase y de cada lectura. «Lo mismo» quiere decir que la lectura es igual para los dos caminos. D es Dourmashkin; KK, Kleppner y Kolenkow.

### Fase 1

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | Feynman 1-2: contado, *reseña* | Lo mismo |
| Fase, 2 | Feynman 4-1: contado, *reseña* | Lo mismo |
| Fase, 3 | Feynman 4-2: trabajado, *reseña* | Lo mismo |
| Lectura 1, 1 | Feynman 1-2: contado, *reseña* | Lo mismo |
| Lectura 1, 2 | Feynman 1-2: contado, *reseña* | Lo mismo |
| Lectura 2, 1 | Feynman 2-1: contado, *reseña* | Lo mismo |
| Lectura 2, 2 | Feynman 2-2: contado, *reseña* | Lo mismo |
| Lectura 3, 1 | Feynman 3-2 a 3-5: contado, *índice*; tres pasajes, *reseña* | Lo mismo |
| Lectura 4, 1 | Feynman 4-1: contado, *reseña* | Lo mismo |
| Lectura 4, 2 | Feynman 4-2: trabajado, *reseña* | Lo mismo |

### Fase 2

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | D 2.2 y 2.3: trabajado, *abierto* | KK 2.8: *índice*. Si no alcanza, D 2.3 |
| Fase, 2 | Feynman 6-3: trabajado, *reseña*, con la moneda. Para cuentas raras, el enunciado | Lo mismo |
| Fase, 3 | Feynman 6-3 para el del azar: trabajado, *reseña*. El otro sale de una cuenta del problema, con sus datos | Lo mismo |
| Fase, 4 | El criterio lo da el enunciado | Lo mismo |
| Lectura 5, 1 | D 2.2 y 2.3: trabajado, *abierto* | KK 2.8: *índice* (5 páginas con 2.7) |
| Lectura 5, 2 | D 2.3: trabajado, *abierto* (el péndulo) | KK 2.8: *índice*. Si no te alcanza, D 2.3 |
| Lectura 6, 1 | Feynman 5-3 y 5-4: *índice* | Lo mismo |
| Lectura 6, 2 | Feynman 5-6: *índice* | Lo mismo |
| Lectura 7, 1 | Apostol I 4.1 e I 4.2: trabajado, *curso* | Lo mismo |
| Lectura 7, 2 | Apostol I 4.6: trabajado, *curso* | Lo mismo |
| Lectura 8, 1 | Feynman 6-3: trabajado, *reseña* | Lo mismo |
| Lectura 8, 2 | Feynman 6-3: trabajado, *reseña* | Lo mismo |
| Lectura 8, 3 | Feynman 6-3: trabajado, *reseña* | Lo mismo |

### Fase 3

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | D 4.2 a 4.6: trabajado, *abierto* | KK 1.8 y 1.9: trabajado, *índice* (ej. 1.8 a 1.10). Los límites, Apostol 3 a 5: *curso* |
| Fase, 2 | D 6.3 y 6.4: trabajado, *abierto* | KK 1.8 y 1.10: trabajado, *índice* (ej. 1.8) |
| Fase, 3 | Feynman 9-6 y 9-7: trabajado, *reseña* | Lo mismo |
| Fase, 4 | D 7.2 a 7.4: contado, *abierto* | KK 2.4 a 2.6: *curso* |
| Fase, 5 | Feynman 9-6: trabajado, *reseña*. El juicio se practica en el problema | Lo mismo |
| Lectura 9, 1 | Feynman 7-2 a 7-4: *índice* | Lo mismo |
| Lectura 9, 2 | Feynman 7-4: contado, *reseña* | Lo mismo |
| Lectura 10, 1 | D 3.1 y 3.3: trabajado, *abierto* | KK 1.3 y 1.5: trabajado, *índice* (ej. 1.5) |
| Lectura 10, 2 | D 3.3.2: trabajado, *abierto* | KK 1.5 y 1.6: *índice*. Si no te alcanza, D 3.3.2 |
| Lectura 11, 1 | Apostol 3.2: trabajado, *curso* | Lo mismo |
| Lectura 11, 2 | Apostol 3.5: trabajado, *curso* | Lo mismo |
| Lectura 12, 1 | Apostol 4.2 y 4.3: trabajado, *curso* | Lo mismo |
| Lectura 12, 2 | Apostol 4.4, 4.5 y 4.10: trabajado, *curso* | Lo mismo |
| Lectura 13, 1 | D 4.3 a 4.5: trabajado, *abierto* | KK 1.8: trabajado, *índice*. El área, en 1.9 |
| Lectura 13, 2 | D 4.5: trabajado, *abierto*, con números | KK 1.9: trabajado, *índice* (ej. 1.9). Trae poco: con D 4.5 alcanza |
| Lectura 14, 1 | Feynman 8-3 y 8-4: *índice* | Lo mismo |
| Lectura 15, 1 | Apostol 1.16 y 1.17: trabajado, *abierto* | Lo mismo |
| Lectura 15, 2 | Apostol 1.18, 1.24 y 1.25: trabajado, *abierto* | Lo mismo |
| Lectura 16, 1 | Apostol 5.1 y 5.3: trabajado, *curso* | Lo mismo |
| Lectura 16, 2 | Apostol 4.14 y 5.2: trabajado, *curso* | Lo mismo |
| Lectura 17, 1 | D 4.6: trabajado, *abierto* | KK 1.9: trabajado, *curso* e *índice* |
| Lectura 17, 2 | D 5.2: trabajado, *abierto*, con números | KK 1.9: trabajado, *índice* (ej. 1.10) |
| Lectura 18, 1 | D 6.3 y 6.4.1: trabajado, *abierto* | KK 1.8 y 1.10: trabajado, *índice* (ej. 1.8) |
| Lectura 18, 2 | D 6.3: trabajado, *abierto* | KK 1.11: trabajado, *índice* (seis ejemplos) |
| Lectura 19, 1 | D 7.2 a 7.4: contado, *abierto* | KK 2.4 a 2.6: *curso* |
| Lectura 19, 2 | D 7.3: contado, *abierto* | KK 2.5: *curso*. También en Feynman 12-1, fase 4 |
| Lectura 20, 1 | Feynman 9-6 y 9-7: trabajado, *reseña* | Lo mismo |
| Lectura 20, 2 | Feynman 9-6: trabajado, *reseña* | Lo mismo |

### Fase 4

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | D 8.4 y ej. 8.8: trabajado, *abierto* | KK 2.9: trabajado, *índice* (ej. 2.4 a 2.6) |
| Fase, 2 | D 8.3.2 y 9.3: trabajado, *abierto* (ej. 9.6) | KK 3.4: trabajado, *índice* (ej. 3.4) |
| Fase, 3 | D 9.1 y 9.3: trabajado, *abierto* | KK 2.10: trabajado, *índice* (ej. 2.10) |
| Fase, 4 | D 8.6 y Simmons § 5: trabajado, *abierto* | KK 3.5 y 3.6: trabajado, *índice* (ej. 3.8), y Simmons § 5: trabajado, *abierto* |
| Fase, 5 | Feynman 12-1 y 12-2: contado, *reseña* | Lo mismo |
| Lectura 21, 1 | D 8.4: contado, *abierto*. Trabajado recién en el ej. 8.8, lectura 25 | KK 2.9: trabajado, *índice* (ej. 2.4 a 2.6) |
| Lectura 21, 2 | D 8.3.2: trabajado, *abierto* | KK 3.4: trabajado, *índice* (ej. 3.4) |
| Lectura 22, 1 | Apostol 5.7 y 5.9: trabajado, *curso* | Lo mismo |
| Lectura 22, 2 | Apostol 5.7: trabajado, *curso* | Lo mismo |
| Lectura 23, 1 | Apostol 6.3 a 6.5: trabajado, *curso* | Lo mismo |
| Lectura 23, 2 | Apostol 6.7 y 6.12 a 6.16: trabajado, *curso* | Lo mismo |
| Lectura 24, 1 | Simmons § 2: trabajado, *abierto* | Lo mismo |
| Lectura 24, 2 | Simmons § 4: trabajado, *abierto* | Lo mismo |
| Lectura 24, 3 | Simmons § 5: trabajado, *abierto* | Lo mismo |
| Lectura 25, 1 | D 8.5.2: trabajado, *abierto* | KK 3.4: trabajado, *índice* (ej. 3.3 y 3.6) |
| Lectura 25, 2 | D 8.7: trabajado, *abierto* (ej. 8.9) | KK 2.9: trabajado, *índice* (ej. 2.5 y 3.7) |
| Lectura 25, 3 | D 8.6: trabajado, *abierto* | KK 3.6: trabajado, *índice* (ej. 3.8) |
| Lectura 26, 1 | D 9.1 y 9.3: trabajado, *abierto* | KK 2.10: trabajado, *índice* (ej. 2.10) |
| Lectura 26, 2 | D 9.2: trabajado, *abierto*, con números | KK 3.3 y 2.10: *índice*. Es la cuenta del problema 3, ahora con $G$ |
| Lectura 27, 1 | Feynman 12-1: contado, *reseña* | Lo mismo |
| Lectura 27, 2 | Feynman 12-2: contado, *reseña* | Lo mismo |

### Fase 5

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | D 13.4 a 13.7: trabajado, *abierto*, con números | KK 5.3: trabajado, *índice* (ej. 5.6, con números) |
| Fase, 2 | D 14.2 a 14.4: trabajado, *abierto* | KK 5.3 y 5.5: trabajado, *índice* (ej. 5.10) |
| Fase, 3 | D 14.6: trabajado, *abierto* | KK 5.7: *índice*; D 14.6: trabajado, *abierto*, en la misma lectura |
| Fase, 4 | D 14.7 a 14.9: trabajado, *abierto* | KK 5.8: trabajado, *índice* (ej. 5.17) |
| Fase, 5 | D 14.9: trabajado, *abierto* (ej. 14.2) | KK 5.2 y 5.3: trabajado, *índice* (ej. 5.3 y 5.5) |
| Lectura 28, 1 | D 13.3 y 13.6: trabajado, *abierto* | KK 5.2 y 5.3: trabajado, *índice* (ej. 5.1 a 5.3) |
| Lectura 28, 2 | D 13.4 a 13.7: trabajado, *abierto*, con números | KK 5.3: trabajado, *índice* (ej. 5.6, con números) |
| Lectura 29, 1 | Apostol 12.6 a 12.7: *índice* (pág. 452) | Lo mismo |
| Lectura 29, 2 | Apostol 12.9: *índice* (pág. 458). También D 13.8: trabajado, *abierto* | Apostol 12.9: *índice* (pág. 458). También KK 1.4: *índice* (ej. 1.1 y 1.2) |
| Lectura 30, 1 | D 13.8: trabajado, *abierto* | KK 1.4 y 5.3: trabajado, *índice* (ej. 1.2 y 5.4) |
| Lectura 30, 2 | D 13.9 y 13.10: trabajado, *abierto* | KK 5.3: trabajado, *índice* (ej. 5.3 y 5.5) |
| Lectura 31, 1 | D 14.2 a 14.4: trabajado, *abierto* | KK 5.3 y 5.5: trabajado, *índice* (ej. 5.10) |
| Lectura 31, 2 | D 14.6: trabajado, *abierto* | KK 5.7: *índice*. Si no te alcanza, D 14.6, 7 páginas |
| Lectura 32, 1 | D 14.7 y 14.8: trabajado, *abierto* | KK 5.8: trabajado, *índice* (ej. 5.17) |
| Lectura 32, 2 | D 14.9: trabajado, *abierto*, con números (ej. 14.2) | KK 5.2 y 5.3: trabajado, *índice* (ej. 5.3 y 5.5) |
| Lectura 33, 1 | Feynman 13-2: trabajado, *reseña* | Lo mismo |
| Lectura 33, 2 | Feynman 13-3: trabajado, *reseña* | Lo mismo |
| Lectura 34, 1 | Feynman 14-1: contado, *reseña* | Lo mismo |
| Lectura 34, 2 | Feynman 14-4: contado, *reseña* | Lo mismo |

### Fase 6

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | D 15.3 a 15.5: trabajado, *abierto* | KK 6.5: trabajado, *índice* (ej. 6.8) |
| Fase, 2 | D 11.2 a 11.4 y 15.2: trabajado, *abierto* | KK 9.2 y 4.4: *curso* e *índice* (ej. 4.5 y 4.7) |
| Fase, 3 | D 15.2 y 15.4: trabajado, *abierto* | KK 6.5: trabajado, *índice* (ej. 6.8) |
| Fase, 4 | D 13 y 15: trabajado, *abierto* | KK 5.3 y 6.5: trabajado, *índice* |
| Lectura 35, 1 | D 10.3 a 10.6: trabajado, *abierto* | KK 4.2 y 4.3: *curso* e *índice* (ej. 4.1 y 4.2) |
| Lectura 35, 2 | D 10.7 a 10.9: trabajado, *abierto* | KK 4.5 y 4.6: trabajado, *índice* (ej. 4.9) |
| Lectura 36, 1 | D 11.3 y 11.4: trabajado, *abierto*, con números | KK 9.2: *curso* e *índice*. Si no te alcanza, D 11.4, 6 páginas |
| Lectura 36, 2 | D 11.2: trabajado, *abierto* | KK 9.2: *curso* e *índice* |
| Lectura 37, 1 | D 15.3: trabajado, *abierto* | KK 6.5: trabajado, *índice* (ej. 6.8) |
| Lectura 37, 2 | D 15.4: trabajado, *abierto* | KK 6.5: trabajado, *índice* (ej. 6.8) |
| Lectura 37, 3 | D 15.2 y 15.4: trabajado, *abierto* | KK 6.5: trabajado, *índice* (ej. 6.8) |
| Lectura 38, 1 | D 12.3: trabajado, *abierto* | KK 4.7 y 4.8: trabajado, *índice* (ej. 4.15 a 4.18) |
| Lectura 38, 2 | D 12.3: trabajado, *abierto*, con números | KK 4.8: *índice* (cuatro ejemplos). Si no te alcanza, D 12.3 |
| Lectura 39, 1 | Feynman 10-2 y 10-3: trabajado, *reseña* | Lo mismo |
| Lectura 40, 1 | Feynman 11-3 y 11-4: trabajado, *reseña* | Lo mismo |

### Fase 7

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | D 16.3 y 16A: trabajado, *abierto* | KK 7.3: trabajado, *índice* (ej. 7.3; ejes paralelos, pág. 249) |
| Fase, 2 | D 19.2 a 19.6: trabajado, *abierto* | KK 7.2 y 7.5: trabajado, *índice* (ej. 7.1 y 7.7) |
| Fase, 3 | D 20.3: trabajado, *abierto* | KK 7.8: trabajado, *índice* (ej. 7.13 y 7.14) |
| Fase, 4 | D 19.8 y 21.6: trabajado, *abierto* | KK 7.5 y 7.8: trabajado, *índice* (ej. 7.14) |
| Fase, 5 | D 22.2: trabajado, *abierto* | KK 8.3: trabajado, *índice* (ej. 8.7) |
| Lectura 41, 1 | D 16.3: trabajado, *abierto* | KK 7.3: trabajado, *índice* (ej. 7.3) |
| Lectura 41, 2 | D 16A: trabajado, *abierto* | KK 7.3: *índice* (pág. 249); D 16A: trabajado, *abierto*, en la misma lectura |
| Lectura 42, 1 | Apostol 13.9 y 13.10: *índice* (págs. 483 a 486). También D 3.4: trabajado, *abierto* | Apostol 13.9 y 13.10: *índice*. También KK 1.4: *índice* (ej. 1.3) |
| Lectura 43, 1 | D 17.3 y 17.4: trabajado, *abierto* | KK 7.4 y 7.6: trabajado, *índice* (ej. 7.10) |
| Lectura 43, 2 | D 17.5: trabajado, *abierto* | No consta en KK. D 17.5, 4 páginas, o el enunciado del problema 8 |
| Lectura 44, 1 | D 19.2: trabajado, *abierto* (ej. 19.1) | KK 7.2: trabajado, *índice* (ej. 7.1) |
| Lectura 44, 2 | D 19.4 y 19.8: trabajado, *abierto* | KK 7.5: trabajado, *índice* (ej. 7.7) |
| Lectura 45, 1 | D 20.3: trabajado, *abierto* (ej. 20.5, con números) | KK 7.8: trabajado, *índice* (ej. 7.13 y 7.14) |
| Lectura 45, 2 | D 20.2 y 21.6: trabajado, *abierto* | KK 7.8: trabajado, *índice* (ej. 7.13 a 7.16) |
| Lectura 46, 1 | D 22.2: trabajado, *abierto* | KK 8.3: trabajado, *índice* (ej. 8.7 y 8.8) |
| Lectura 46, 2 | D 19.7: trabajado, *abierto*. También Feynman 20-4: contado, *reseña* | KK 8.2: trabajado, *índice* (ej. 8.4 a 8.6) |
| Lectura 47, 1 | Feynman 18-2: trabajado, *reseña* | Lo mismo |
| Lectura 48, 1 | Feynman 19-1: contado, *reseña* | Lo mismo |
| Lectura 49, 1 | Feynman 20-4: contado, *reseña* | Lo mismo |

### Fase 8

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | D 25.2: trabajado, *abierto* | KK 10.2: *curso* e *índice*. El enunciado también lo da |
| Fase, 2 | D 25.3 y 25.4: trabajado, *abierto* | KK 10.4 y 10.5: trabajado, *índice* (ej. 10.3 a 10.7) |
| Fase, 3 | De a poco, el problema 5 A. De golpe, D 25.7: trabajado, *abierto* (ej. 25.4) | De a poco, el problema 5 A. De golpe, KK 10.5: trabajado, *índice* (ej. 10.6 y 10.7) |
| Fase, 4 | D 19.8 y 20.3: trabajado, *abierto* (ej. 20.5) | KK 7.5 y 10.3: trabajado, *índice* (ej. 7.7) |
| Fase, 5 | D 19.6, 19.7 y 3.3: trabajado, *abierto* | KK 8.2: trabajado, *índice* (ej. 8.4 a 8.6) |
| Lectura 50, 1 | Apostol 13.18 a 13.20: *índice* (pág. 500). La ecuación polar también está en D 25.3: trabajado, *abierto* | Apostol 13.18 a 13.20: *índice* (pág. 500). También KK nota 10.2: *índice* |
| Lectura 51, 1 | D 25.2: trabajado, *abierto* | KK 10.2: *curso* e *índice* (pág. 375) |
| Lectura 51, 2 | D 25.4: trabajado, *abierto* | KK 10.4: trabajado, *índice* (ej. 10.3) |
| Lectura 52, 1 | D 25.6: trabajado, *abierto* | KK 10.3: *índice* (pág. 377) |
| Lectura 52, 2 | D 25.7: trabajado, *abierto*, con números (ej. 25.4) | KK 10.5: trabajado, *índice* (ej. 10.6 y 10.7) |
| Lectura 53, 1 | Feynman 7-4: contado, *reseña*. El enunciado lo da | KK 9.4: trabajado, *índice* (ej. 9.4 y 9.5) |

### Fase 9

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | Tong 7.2: trabajado, *abierto* | KK 12.8 y 12.11: trabajado, *índice* (ej. 12.4 y 12.5) |
| Fase, 2 | Apostol 7.5 y 7.6: trabajado, *curso*; y Feynman 15-8: trabajado, *reseña* | Lo mismo |
| Fase, 3 | Tong 7.4.3 y 7.4.5: trabajado, *abierto* | KK 13.2 a 13.4: trabajado, *índice* (ej. 13.2) |
| Fase, 4 | Tong 7.1.2 y 7.2.2: trabajado, *abierto* | Lo mismo: la lectura 56 las pide. También KK 14.3: *índice* |
| Lectura 54, 1 | Apostol 7.5 y 7.6: trabajado, *curso* | Lo mismo |
| Lectura 54, 2 | Apostol 7.1 a 7.6: trabajado, *curso* | Lo mismo |
| Lectura 55, 1 | Feynman 15-4: trabajado, *reseña* | Lo mismo |
| Lectura 55, 2 | Feynman 15-3: trabajado, *reseña* | Lo mismo |
| Lectura 56, 1 | Tong 7.1.2 y 7.2.1: trabajado, *abierto* | KK 12.6: trabajado, *índice* (ej. 12.3) |
| Lectura 56, 2 | Tong 7.2.3: trabajado, *abierto* | KK 12.11: *índice* (2 páginas). También Feynman 16-2: contado |
| Lectura 56, 3 | Tong 7.2.5: trabajado, *abierto* | KK 12.9: *índice*, y ej. 14.1 |
| Lectura 57, 1 | Apostol 6.18: *índice* (menos de una página) | Lo mismo |
| Lectura 57, 2 | Apostol 6.20: trabajado, *curso* | Lo mismo |
| Lectura 58, 1 | Tong 7.3.1 y 7.4.1: trabajado, *abierto* | KK 14.4: *índice* |
| Lectura 58, 2 | Tong 7.4.3: trabajado, *abierto* | KK 13.2 y 13.3: trabajado, *índice* (ej. 13.2) |
| Lectura 58, 3 | Tong 7.4.4: trabajado, *abierto* | KK 13.5: trabajado, *índice* (ej. 13.5) |
| Lectura 59, 1 | Feynman 16-4: trabajado, *reseña* | Lo mismo |
| Lectura 60, 1 | Feynman 17-3: *índice*. También Tong 7.2.2: trabajado, *abierto* | Feynman 17-3: *índice*. También KK 14.3: *índice* |
| Lectura 61, 1 | Tong 7.4.6: trabajado, *abierto* | Lo mismo |

### Fase 10

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | King 1: trabajado, *abierto* | Lo mismo |
| Fase, 2 | D 23.5: trabajado, *abierto*. King 2.2 y 2.3: *índice* | Lo mismo |
| Fase, 3 | Simmons § 5 y D 24A: trabajado, *abierto* | Lo mismo |
| Fase, 4 | D 23B: trabajado, *abierto*. Apostol 9: *índice* | Lo mismo |
| Fase, 5 | Simmons § 14 y 15: trabajado, *reseña* | Lo mismo |
| Lectura 62, 1 | King 1.2.6: trabajado, *abierto* | Lo mismo |
| Lectura 62, 2 | King 1.2.5 y 1.3: trabajado, *abierto* | Lo mismo |
| Lectura 62, 3 | King 1.4: trabajado, *abierto* | Lo mismo |
| Lectura 63, 1 | Feynman 21-3: *índice* | Lo mismo |
| Lectura 64, 1 | Feynman 22-1 a 22-5: trabajado, *reseña* | Lo mismo |
| Lectura 64, 2 | Feynman 22-6: trabajado, *reseña* | Lo mismo |
| Lectura 65, 1 | Apostol 9.5 a 9.7: *índice* (págs. 363 a 367). También D 23B: trabajado, *abierto* | Lo mismo |
| Lectura 65, 2 | D 23B: trabajado, *abierto* | Lo mismo |
| Lectura 66, 1 | Simmons § 14 y 15: trabajado, *reseña* | Lo mismo |
| Lectura 66, 2 | Simmons § 17: *índice* y *reseña*. También D 23.5 y 23C: trabajado, *abierto* | Lo mismo |
| Lectura 67, 1 | King 2.2 y 2.3: *índice*. También D 23.5: trabajado, *abierto* | Lo mismo |
| Lectura 67, 2 | King 2.3: *índice*. También D 23.5.1: trabajado, *abierto* | Lo mismo |
| Lectura 68, 1 | Simmons § 5 y D 24A: trabajado, *abierto* | Lo mismo |
| Lectura 68, 2 | D 24A: trabajado, *abierto* | Lo mismo |

### Fase 11

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | D 23.6: trabajado, *abierto*. King 3.2: *índice* | Lo mismo |
| Fase, 2 | El enunciado del problema 11 lo da. King 3.2: *índice* | Lo mismo |
| Fase, 3 | Lo dice la fila de la lectura 70; cuánto tarda, D 23.5: trabajado, *abierto*. King 3.5: *índice* | Lo mismo |
| Fase, 4 | Simmons § 14: *reseña*. Georgi 3.1.2: trabajado, *abierto*. Feynman 25-2: contado, *reseña* | Lo mismo |
| Lectura 69, 1 | Simmons § 14 (*reseña*) y § 18 (*índice*). También D 23D: *abierto* | Lo mismo |
| Lectura 69, 2 | Simmons § 18: *índice* | Lo mismo |
| Lectura 70, 1 | King 3.2: *índice*. También D 23.6: trabajado, *abierto* | Lo mismo |
| Lectura 70, 2 | King 3.6: *índice*. También D 23D: trabajado, *abierto*, y Feynman 23-2: trabajado, *reseña* | Lo mismo |
| Lectura 70, 3 | King 3.3: *índice*. También D 23.6: trabajado, *abierto* | Lo mismo |
| Lectura 71, 1 | Feynman 23-4: contado, *reseña* | Lo mismo |
| Lectura 72, 1 | Feynman 24-1: trabajado, *reseña* | Lo mismo |
| Lectura 73, 1 | Feynman 25-2: contado, *reseña* | Lo mismo |

### Fase 12

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | Georgi 3.1.1: trabajado, *abierto* | Lo mismo |
| Fase, 2 | Georgi 3.3: trabajado, *abierto*. King 4.2: *índice* | Lo mismo |
| Fase, 3 | Georgi 4.1: trabajado, *abierto* | Lo mismo |
| Fase, 4 | Georgi 4.1.1: trabajado, *abierto*. King 4.3: *índice* | Lo mismo |
| Lectura 74, 1 | King 4.2: *índice*, con ejemplo resuelto. También Georgi 3.1.2 y 3.3.2: trabajado, *abierto* | Lo mismo |
| Lectura 74, 2 | King 4.3: *índice*. También Georgi 4.1.1: trabajado, *abierto* | Lo mismo |
| Lectura 75, 1 | Georgi 3.1.1: trabajado, *abierto* | Lo mismo |
| Lectura 75, 2 | Georgi 3.3.1 a 3.3.3: trabajado, *abierto* | Lo mismo |
| Lectura 76, 1 | Georgi 4.1: trabajado, *abierto* | Lo mismo |
| Lectura 76, 2 | Georgi 4.1.1: trabajado, *abierto* | Lo mismo |
| Lectura 77, 1 | Simmons § 54: *índice* | Lo mismo |
| Lectura 77, 2 | Simmons § 56: *índice*. La misma idea, en Georgi 3.3: trabajado, *abierto* | Lo mismo |

### Fase 13

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | Georgi 6.1: trabajado, *abierto*. King 5.3 y 5.4: *índice* | Lo mismo |
| Fase, 2 | Georgi 6.1: trabajado, *abierto*. King 5.4: *índice* | Lo mismo |
| Fase, 3 | Georgi 6.2: trabajado, *abierto*. King 6.4: *índice* | Lo mismo |
| Fase, 4 | Georgi 9.1: trabajado, *abierto*. King 5.7: *índice* | Lo mismo |
| Fase, 5 | Georgi 8.1.1: trabajado, *abierto*. King 6.2: *índice* | Lo mismo |
| Lectura 78, 1 | Apostol 4.22: *índice* (págs. 196 a 201) | Lo mismo |
| Lectura 79, 1 | King 5.2 y 5.3: *índice*. También Georgi 8.1.1: trabajado, *abierto* | Lo mismo |
| Lectura 79, 2 | King 5.4: *índice*. También Georgi 6.1: trabajado, *abierto* | Lo mismo |
| Lectura 80, 1 | Georgi 8.2: trabajado, *abierto* | Lo mismo |
| Lectura 80, 2 | Georgi 9.1.2 y 9.1.3: trabajado, *abierto*. King 5.7: *índice* | Lo mismo |
| Lectura 81, 1 | King 6.1: *índice*. También Georgi 6.2.1: trabajado, *abierto* | Lo mismo |
| Lectura 81, 2 | King 6.2: *índice*. También Georgi 8.1.1: trabajado, *abierto* | Lo mismo |
| Lectura 82, 1 | Georgi 6.2.1 y 6.2.3: trabajado, *abierto*. King 6.4: *índice* | Lo mismo |
| Lectura 82, 2 | Georgi 6.2.2: trabajado, *abierto* | Lo mismo |

### Fase 14

| Punto | Con Dourmashkin | Con Kleppner |
|---|---|---|
| Fase, 1 | Georgi 6.2: trabajado, *abierto*. King 6.4: *índice* | Lo mismo |
| Fase, 2 | Lo da el enunciado del problema 14. King 8.1: *índice* | Lo mismo |
| Fase, 3 | Georgi 10.2.1: trabajado, *abierto*. King 8.2: *índice* | Lo mismo |
| Fase, 4 | Georgi 6.2.1 y 6.2.2, con otros extremos: trabajado, *abierto*. La ecuación nueva la da el enunciado | Lo mismo |
| Fase, 5 | Apostol 11.1 a 11.4: trabajado, *curso* | Lo mismo |
| Lectura 83, 1 | Feynman 47-3: trabajado, *reseña* | Lo mismo |
| Lectura 84, 1 | Georgi 7.3: trabajado, *abierto* | Lo mismo |
| Lectura 85, 1 | Apostol 10.5 a 10.13: trabajado, *curso* | Lo mismo |
| Lectura 85, 2 | Apostol 11.1 a 11.4: trabajado, *curso* | Lo mismo |
| Lectura 85, 3 | Apostol 11.5: *índice* (pág. 427, el criterio de Weierstrass) | Lo mismo |
| Lectura 86, 1 | King 8.1: *índice*. También Georgi 10.2.1: trabajado, *abierto* | Lo mismo |
| Lectura 86, 2 | King 8.2: *índice*. También Georgi 10.2.1: trabajado, *abierto* | Lo mismo |
| Lectura 87, 1 | Feynman 48-4: trabajado, *reseña* | Lo mismo |
| Lectura 88, 1 | Feynman 49-2: *índice* y *reseña*. También Georgi 6.2.1: trabajado, *abierto* | Lo mismo |
| Lectura 89, 1 | Feynman 50-1 y 50-2: contado, *reseña* | Lo mismo |
| Lectura 90, 1 | King 7.1: *índice* (8 páginas) | Lo mismo |
| Lectura 90, 2 | King 7.2: *índice* | Lo mismo |
| Lectura 91, 1 | Feynman 51-1: *índice* | Lo mismo |
| Lectura 92, 1 | Feynman 52-6 a 52-8: contado, *reseña* | Lo mismo |

## Lo que la prueba no pudo cerrar

**Nada se apoya en *memoria*,** pero esto queda flojo:

| Qué | Cómo está | Qué se hizo |
|---|---|---|
| Puntos que sólo tienen *índice* | Feynman 5 (los dos), 7 (el primero), 8, 21 y 51; Apostol 4.22, 6.18, 11.5 y 12.6, y las cónicas con Kleppner; Simmons § 18 y 54; King 7 | Dicen lo que asegura el título de la sección, y nada más. Ningún cierre depende de ellos solos. Hay que mirarlos con el libro |
| Kleppner, casi todo | El texto no se pudo abrir. Consta el *índice* con los 173 ejemplos resueltos, y el *curso* 8.012, que dice qué capítulo toma | Donde un tema no tiene ejemplo, la columna de Kleppner dice qué páginas de Dourmashkin o de Tong lo hacen. Las que un cierre necesita van con «Además» y están contadas; las otras, con «Si te queda corto» o «Con números» |
| Si Kleppner 5.1 llega a $\theta_0^2/16$ | No se sabe | Los dos caminos leen Dourmashkin 24A |
| Cómo se corrige una tabla cuando el paso es grande | Feynman 9, *reseña* de que hay una tabla; no de que discuta el paso | El punto de la fase 3 se practica en el problema, no en la lectura |
| El empujón fuera de tiempo del reloj | Ningún libro | El enunciado da el dibujo. Es lo más exigente de la fase 10 |
| El camino de Kleppner, probado | Los dos estudiantes fueron por el gratis | Falta alguien con el libro en la mano |
| Lo que un estudiante de verdad haría | Los dos eran IA, y dicen dónde sabían de más: el foco de la elipse, el balance de nave y luz, la segunda raíz de la Luna, probar el seno en la cuerda rígida | Ésos son los pasos que hay que mirar con la persona |

## Qué se hizo con los dos estudiantes

Cada punto se controló en el texto antes de aplicarlo. **Casi todo se aplicó como lo proponían.** Lo que se hizo distinto:

| Punto | Qué se hizo, y por qué |
|---|---|
| Fase 4, la varilla | «Tira **o empuja** sólo a lo largo». Una varilla puede empujar; una soga, no |
| Fase 6, Dourmashkin 15.8 | Los errores son más: también (15.6.64), y en (15.6.55) sobra un $m_2$. Como el ejemplo se saltea, alcanza con decir por qué |
| Fase 9, Tong 7.4.2 | No hace falta la primera página de 7.3.2, que está llena de matrices. El intervalo ya viene en 7.3.1, y el mismo Tong dice que (7.30) sale de (7.25) y (7.28) con álgebra |
| Fase 12, las matrices | Entran en la lectura y en la cuenta. Las dos ecuaciones a mano quedan como salida, no como camino |
| Kleppner, Dourmashkin 11.4 | Va como apoyo y no se cuenta: los ejemplos de Kleppner ya suman flechas |

### Los pasos que parecían obvios

Los cuatro huecos de las fases 1 a 4 tenían algo en común: la tabla listaba lo que el problema **nombra**, y no lo que quien resuelve **hace sin decirlo**. Con esa pregunta se recorrieron las catorce soluciones otra vez, renglón por renglón. Aparecieron éstos, que ningún estudiante señaló:

| Problema | Qué se daba por obvio | Dónde quedó |
|---|---|---|
| 2 | Lo que cuenta el detector es proporcional a lo que queda | Enunciado |
| 2 | El margen de la edad achica en proporción con el de la cuenta | Solución |
| 3 | De la punta lejana a la cercana es media vuelta | Enunciado |
| 3 | De dónde sale la unidad de tiempo | Tabla: por las unidades, lectura 5 |
| 4 | El ángulo se acumula como una distancia. La 6.5 de Dourmashkin, donde está, no se pide | Nota |
| 4 | Con el giro cambiando, la fórmula del giro parejo sigue valiendo | Nota |
| 7 | El punto desde donde se cuenta está quieto en la mesa | Pista 1 |
| 8 | La órbita se agranda sin dejar de ser un círculo, y los dos torques son opuestos | Enunciado |
| 9 | $1+u-\sqrt{1+u^2}$ tiene un límite. Nadie enseñó límites en el infinito | Solución: se prueba con números |
| 11 | El peso no aparece en la ecuación del auto | Nota |
| 13 | La serie se deriva término a término, una fase antes de saber cuándo se puede | Nota |
| 14 | La fórmula de los modos vale para cualquier onda, no sólo para las que entran en la cuerda | Tabla: Georgi 8.1.1 |

**Para las etapas que siguen:** la prueba de un cierre se hace sobre la solución, renglón por renglón, preguntando qué permite ese renglón. No sobre el enunciado.

## Páginas y horas

| Fase | Principales | Optativas | Páginas, Dourmashkin | Páginas, Kleppner | Horas de lectura, uno y otro | Horas del problema |
|---|---|---|---|---|---|---|
| 1 | 3 | 1 | 42 | 42 | 3 y 3 | 1 a 2 |
| 2 | 4 | 0 | 48 | 41 | 4 y 4 | 3 a 4 |
| 3 | 11 | 1 | 175 | 140 | 20 y 20 | 4 a 6 |
| 4 | 7 | 0 | 135 | 108 | 14 y 15 | 2 a 4 |
| 5 | 5 | 2 | 81 | 50 | 8 y 8 | 3 a 5 |
| 6 | 4 | 2 | 65 | 43 | 5 y 7 | 3 a 5 |
| 7 | 6 | 3 | 108 | 71 | 10 y 11 | 2 a 4 |
| 8 | 4 | 0 | 38 | 47 | 4 y 8 | 4 a 6 |
| 9 | 6 | 2 | 63 | 92 | 9 y 14 | 5 a 7 |
| 10 | 5 | 2 | 88 | 88 | 11 y 11 | 4 a 6 |
| 11 | 2 | 3 | 40 | 40 | 5 y 5 | 3 a 4 |
| 12 | 4 | 0 | 72 | 72 | 10 y 10 | 3 a 4 |
| 13 | 5 | 0 | 70 | 70 | 10 y 10 | 3 a 5 |
| 14 | 4 | 6 | 86 | 86 | 12 y 12 | 5 a 7 |
| **Total** | **70** | **22** | **1111** | **990** | **124 y 138** | **45 a 69** |

- **De dónde salen las páginas.** Dourmashkin, Georgi y Tong, de los archivos. Kleppner, King, Apostol, Simmons y Feynman, de los índices que citan las fichas, sin contar las páginas de ejercicios cuando se pudo. Cuando sólo se lee una parte de una sección, es a ojo.
- **La fase 3 es la más insegura.** 11 de sus 20 horas son demostraciones de Apostol. MIT lo usa con quien ya cursó cálculo: quien nunca derivó va a tardar más, y el plan se lo dice.
- **De dónde salen las horas.** Feynman, a 15 páginas por hora; Dourmashkin, a 12, porque son páginas sueltas; King y Simmons, a 8; Kleppner, Apostol, Georgi y Tong, a 6. Son una apuesta. Nadie los midió.
- **El camino gratis es más largo en páginas y no tanto en horas.** Los dos quedan cerca.
- **Qué se recortó.** El camino que sumaba la ficha de Dourmashkin tenía unas 530 páginas; acá quedan unas 420. No se piden: casi todo 2.1, la mitad de 2.3 y 2.4, 3.4, 9A, 12.2, 14A, 17.2, 18, casi todo 21, 22.3 en adelante, 23 salvo tres partes, 24 salvo el apéndice, y 26 a 31.
- **Si hay que recortar más,** en este orden: los cohetes (38), el giróscopo (46), la segunda mitad de las series de Apostol (85), y Simmons § 54 a 56 (77), que se pueden leer al llegar a la etapa 4.

## Qué salió del plan anterior

**Ninguna lectura de Feynman se perdió:** 19 pasaron a optativas, y 10 siguen siendo principales.

| Salió | Por qué | Adónde va |
|---|---|---|
| Simmons § 21, los planetas | Tercera deducción de lo mismo, después de Dourmashkin o Kleppner y de Apostol 14 | A ninguna. Era optativa |
| Simmons § 24 y 25, los ceros | Era optativa y ningún problema la usa | La etapa 3 llega a Sturm y Liouville por el § 43 |
| Simmons § 3, familias de curvas | Ningún problema la usa | A ninguna |
| Apostol 2.14, el trabajo | Lo hacen Dourmashkin 13 y Kleppner 5.3, con unidades | A ninguna |
| Apostol 14.6, 14.16, 14.17 y 14.20 | Es la segunda deducción de las órbitas, y le faltaba 14.1 a 14.3 | Optativa, dentro de la lectura 50 |
| **Lo que mantiene unida al agua** | Pide joules, watts, calor de vaporización, energía por superficie y armar un modelo con dos mediciones. Acá nadie lo enseña | **Etapa 5,** ver abajo |
| **La cuerda que frena a un escalador** | Con Dourmashkin 8.11 y 14 ya se podría. Con Kleppner no consta la soga que roza. Se prefirió uno de curso | Queda escrito. Para volver necesita que el enunciado diga que media cuerda es el doble de dura, y la regla de la soga |
| **El auto en el serrucho** | Le faltan pasos que ningún libro da: dos resortes sobre una rueda, y dejar una masa quieta y controlarlo | Su idea central quedó en la pregunta nuestra del problema 11. Para volver, la pista 1 y «el suelo no puede tirar» pasan al enunciado |
| **Dos cuerdas y un puente** | Ningún libro modela el puente que cede | Queda escrito. Para volver necesita las dos ecuaciones y qué es un latido, en el enunciado |

### El problema del agua, en la etapa 5

Va junto a Feynman I, 42. La 42-1 trata de evaporación, según el *índice*; con cuánto número, nadie lo comprobó. Necesita **antes**, y con cuentas:

1. Joules, watts y potencia por tiempo: ya los da la fase 5 de esta etapa.
2. Calor específico: Dourmashkin 14A lo tiene, *trabajado* para gases. Vaporización, no. Hay que encontrar quién la enseña con números: Zemansky o Adkins, sin comprobar.
3. Qué es la energía de una superficie, y que al agrandarla también entra calor. Adkins 8.6, según las notas de la etapa 5, sin comprobar.
4. Que un error de 7 en la cantidad es de 1,9 en el tamaño: se puede preguntar aparte, es la raíz cúbica.
5. Que se junten dos mediciones en un modelo: es el punto del problema. Conviene que la pista 1 sea la primera pregunta.

La lectura 5 de la etapa 5 nombraba el plato de agua, que era el último punto de este problema. Ahora nombra al pájaro. Si el problema va ahí, puede volver a nombrar el plato.

## Quién leyó qué

| Qué | Quién | Resultado |
|---|---|---|
| Las fichas | Otras IA, el mismo día | Cada una dice qué abrió. Este plan las toma como están |
| Los catorce cierres, resueltos sólo con lo que el plan enseña | [Una IA](../../../../odd/research/student-stage-1-phases-1-7.md), los siete primeros; [otra](../../../../odd/research/student-stage-1-phases-8-14.md), los siete últimos | Todos se pueden hacer. Los números coinciden |
| Los enunciados y las soluciones de los diez problemas del MIT que se usan | La IA que escribió el plan, página por página | Se rehicieron las cuentas principales. Aparecieron **dos descuidos que las fichas no tenían** |
| Dourmashkin 7, 19.7, 23.5, 23.6, 25.2 a 25.4 y el final de 24A | La misma, en parte | Coinciden con la ficha. El 7, que figuraba «abierto poco», se leyó entero: es *contado* |
| Georgi 3.1, 3.3, 4.1, 6.1, 6.2, 8.1, 8.2, 9.1.1 a 9.1.3 y 10.2.1 | La misma | Confirmado. El 9.1.3 y su figura 9.2 son el caso del problema 13. No estaba en la ficha |
| Tong, *Dynamics and Relativity*, 7.2.3 y 7.4.4 a 7.4.6, y el índice del 7 | La misma | Confirmado. No tiene ficha |
| Las cuentas nuevas y las de los problemas propios | Un programa, fuera del repositorio | Coinciden con lo escrito. Controla las cuentas, no los planteos |
| Los problemas propios, en su versión anterior | Otras dos IA: [1 a 4](../../../../odd/research/review-stage-1-problems-3.md) y [5 a 11](../../../../odd/research/review-stage-1-problems-2.md), con los números viejos | Sin errores de cálculo. **No leyeron los enunciados nuevos** |

**Descuidos nuevos en las soluciones publicadas,** para sumar a las fichas:

| Dónde | Dice | Va |
|---|---|---|
| 8.012, 2008, examen 2, n.º 5 (b) | $\Delta K=-U(r)=GMm/2r$ | $-E(r)$. El resultado está bien |
| 8.03, final de práctica 1, n.º 5 (c) | $h=av_0/\sqrt{T/\mu}$ | La mitad. Se comprobó sumando los modos con los coeficientes de la misma solución |

**Lo que nadie comprobó**

- Lo que se corrigió después de los dos estudiantes: los agregados a los enunciados 1 a 5, 8, 11, 13 y 14, y a los avisos de los del MIT.
- Cómo es por dentro ningún capítulo de Kleppner, ni King 2 a 8, ni casi todo Apostol y Feynman. Las fichas terminan con las preguntas que una persona puede contestar en minutos.
- Que las lecturas optativas de Feynman se entiendan bien en el lugar nuevo.
- OpenStax 5 del volumen 3 y 13.6 del 1: se vio que las páginas existen. Los errores de la traducción los encontró [otra IA](../../../../odd/research/working-book-stage-1.md). OpenStax no permite usar su texto en productos de IA sin permiso: se enlaza, no se le da al tutor.
- Las ediciones de los libros de la persona.
- Los tiempos.

## Qué toman las etapas que siguen

La etapa 2 empieza donde ésta termina. Se buscó en los planes 2 a 20 y en los hilos todo lo que dan por hecho.

| Lo que piden | Dónde queda ahora |
|---|---|
| Etapa 2: el bloque sobre una cuña que alguien empuja con aceleración constante | El ejemplo 8.10 de Dourmashkin, en la lectura 25. La cuña **suelta**, que el bloque hace retroceder, no la enseña nadie: la etapa 2 no la pide |
| Etapa 2: las fuerzas internas y el centro de masa | Lectura 35 |
| Etapa 2: leer un dibujo de energía potencial | Lectura 31 |
| Etapa 2: integrar por partes | Lectura 22 |
| Etapa 2: momento y velocidad angular que no apuntan igual | Lecturas 46 y 44; optativa, la 49 |
| Etapa 2: una fuerza central conserva el momento angular | Lectura 51: Dourmashkin 25.3, pág. 25-7. La 25.6 ya lo da por sabido |
| Etapas 2 y 3: osciladores acoplados, modos, resonancia, complejos, Taylor | Lecturas 74, 75, 70, 65, 54 |
| Etapa 3: $y''+k^2y=0$; ondas quietas y viajeras; King 5 y 6 | Lecturas 66, 79 y 81 |
| Etapa 4: $\varepsilon$ y $\delta$; convergencia uniforme; Simmons § 55 y 56 | Lecturas 11, 85 y 77 |
| Etapa 5: Feynman 6; Simmons § 8 y 9 sin leer | Lectura 8. Los § 8 y 9 siguen sin leerse acá |
| Etapas 6, 7 y 12: King 7 y 8 | Lecturas 90 y 86 |
| Etapas 8 y 9: Feynman 7, 15, 16 y 17 | La 9 y la 55, principales. La 59 y la 60, ahora optativas: la etapa 8 dice «en repaso», y para quien no las leyó será la primera vez |
| Etapas 10 y 12: Feynman 52 y 51 «otra vez» | Lecturas 92 y 91, optativas |

**No se perdió ningún tema.** Lo que cambia es dónde mirar, y ya está corregido en los hilos H1 a H3, en las etapas 2 y 5 y en la lista de libros.

**Las que nombran la etapa 1 y ya estaban bien:** `h1`, 23; `h2`, 30, 46, 67 y 79; `h3`, 24, 37, 83 y 254; `02`, 97; `05`, 15, 85, 123 y 172. Lo que diga lo mismo en `content/` se corrige junto con esto.

- **[Qué libros conseguir](../books-to-get.md)** nombra a Kleppner como optativo y a los tres textos gratis. El primer consejo sigue siendo Goldstein: sirve en tres etapas; Kleppner, en una.
- **E01, en [01-05](01-05.md):** queda como está, por la [decisión 93](../../../architecture/adr/0093-keep-the-e01-text-and-the-related-map-documents-as-they-are.md), que también deja como están el README del mapa, la bibliografía y coverage.md.

## Qué cambiaría en E01

La tabla de E01, en [01-05](01-05.md#e01-volver-a-leer-física), queda más gruesa que el plan y nombra otros libros, por la decisión 93. Éstas son las diferencias, para cuando se junten:

1. **Feynman I deja de ser el primer bloque y el hilo.** Abre y acompaña. Es principal sólo en 1, 2, 4, 5, 6, 7, 9, 12, 15 y 47. El resto de 1 a 25 y de 47 a 52 es optativo.
2. **Faltan filas:** el hilo de la mecánica, con Dourmashkin o con Kleppner y Kolenkow; Tong, *Dynamics and Relativity*, 7; y Georgi.
3. **Apostol I se reparte entre las fases.** E01 no nombra el logaritmo y la exponencial, los vectores, las cónicas, las funciones hiperbólicas, los números complejos ni las derivadas parciales.
4. **Simmons se recorta** a los § 1, 2, 4, 5, 10, 14 a 18, 20 y 54 a 56. El capítulo 4, sobre Sturm, sale de la etapa.
5. **King se lee desde la fase 10,** intercalado con Georgi. El 7 va después del último problema.
6. **«Ejercicios y evaluaciones: pendientes»** ya no describe la etapa: cada fase tiene su cierre.
7. **[README del mapa](../README.md), fila E01:** faltan Dourmashkin o Kleppner y Kolenkow, Georgi, y Tong, *Dynamics and Relativity*.
8. **[Bibliografía](../bibliography.md):** faltan Dourmashkin, Georgi y *Dynamics and Relativity* para E01; Kleppner–Kolenkow figura sólo para E02, como puente del diagnóstico.
9. **[coverage.md](../coverage.md):** «Mecánica newtoniana» nombra sólo a Feynman I; «Oscilaciones y ondas», sólo a King; «Relatividad especial» no nombra a Tong; y «Ecuaciones diferenciales ordinarias» da Simmons 1–4 para E01 y E04, cuando el capítulo 4 sale de la etapa 1.

## Al pasar a content/

**Ningún progreso se pierde.** Una lectura que ya existía conserva su identificador si es la misma lectura, aunque cambie de fase, de número o de papel.

| Lectura | Identificador | Qué pasa |
|---|---|---|
| 1 | `physics.atoms-in-motion` | El mismo |
| 2 | `physics.basic-physics` | El mismo |
| 3 | `physics.physics-and-other-sciences` | El mismo |
| 4 | `physics.energy-conservation` | El mismo |
| 5 | `physics.units-and-estimates` | Nuevo. Nombre propuesto |
| 6 | `physics.time-and-distance` | El mismo |
| 7 | `math.induction-and-sums` | El mismo |
| 8 | `physics.probability` | El mismo |
| 9 | `physics.law-of-gravitation` | El mismo |
| 10 | `physics.vectors-and-components` | Nuevo. Nombre propuesto |
| 11 | `math.limits-and-continuity` | El mismo |
| 12 | `math.derivative` | El mismo |
| 13 | `physics.velocity-and-acceleration` | Nuevo. Nombre propuesto |
| 14 | `physics.motion` | El mismo Pasa a optativa |
| 15 | `math.integral` | El mismo |
| 16 | `math.fundamental-theorem-of-calculus` | **El mismo,** con otras secciones |
| 17 | `physics.motion-by-integrating` | Nuevo. Nombre propuesto |
| 18 | `physics.circular-and-polar-motion` | Nuevo. Nombre propuesto |
| 19 | `physics.laws-of-motion` | Nuevo. Nombre propuesto |
| 20 | `physics.newtons-laws` | El mismo |
| 21 | `physics.applying-newtons-laws` | Nuevo. Nombre propuesto |
| 22 | `math.integration-by-substitution-and-parts` | El mismo |
| 23 | `math.logarithm-and-exponential` | Nuevo. Nombre propuesto |
| 24 | `math.first-order-equations` | **El mismo,** con otras secciones |
| 25 | `physics.ropes-drag-and-pulleys` | Nuevo. Nombre propuesto |
| 26 | `physics.forces-in-circular-motion` | Nuevo. Nombre propuesto |
| 27 | `physics.characteristics-of-force` | El mismo |
| 28 | `physics.kinetic-energy-work-and-power` | Nuevo. Nombre propuesto |
| 29 | `math.vectors-and-dot-product` | El mismo |
| 30 | `physics.work-along-a-path` | Nuevo. Nombre propuesto |
| 31 | `physics.potential-energy-and-energy-diagrams` | Nuevo. Nombre propuesto |
| 32 | `physics.energy-lost-to-friction` | Nuevo. Nombre propuesto |
| 33 | `physics.work-and-potential-energy` | El mismo Pasa a optativa |
| 34 | `physics.potential-energy-and-fields` | El mismo Pasa a optativa |
| 35 | `physics.momentum-and-center-of-mass` | Nuevo. Nombre propuesto |
| 36 | `physics.relative-velocity` | Nuevo. Nombre propuesto |
| 37 | `physics.collisions` | Nuevo. Nombre propuesto |
| 38 | `physics.rockets` | Nuevo. Nombre propuesto |
| 39 | `physics.momentum-conservation` | El mismo Pasa a optativa |
| 40 | `physics.vectors-in-physics` | El mismo Pasa a optativa |
| 41 | `physics.rotational-energy-and-inertia` | Nuevo. Nombre propuesto |
| 42 | `math.cross-product` | El mismo |
| 43 | `physics.torque` | Nuevo. Nombre propuesto |
| 44 | `physics.angular-momentum` | Nuevo. Nombre propuesto |
| 45 | `physics.rolling-and-spinning` | Nuevo. Nombre propuesto |
| 46 | `physics.gyroscope` | Nuevo. Nombre propuesto |
| 47 | `physics.rotation-in-two-dimensions` | El mismo Pasa a optativa |
| 48 | `physics.center-of-mass-and-inertia` | El mismo Pasa a optativa |
| 49 | `physics.rotation-in-space` | El mismo Pasa a optativa |
| 50 | `math.conics-and-planetary-motion` | **El mismo,** con otras secciones |
| 51 | `physics.planetary-orbits` | Nuevo. Nombre propuesto |
| 52 | `physics.kepler-laws-and-orbit-changes` | Nuevo. Nombre propuesto |
| 53 | `physics.tides` | Nuevo. Nombre propuesto |
| 54 | `math.taylor-polynomials` | El mismo |
| 55 | `physics.special-relativity` | El mismo |
| 56 | `physics.lorentz-transformations` | Nuevo. Nombre propuesto |
| 57 | `math.hyperbolic-functions` | El mismo |
| 58 | `physics.four-momentum` | Nuevo. Nombre propuesto |
| 59 | `physics.relativistic-energy-and-momentum` | El mismo Pasa a optativa |
| 60 | `physics.space-time` | El mismo Pasa a optativa |
| 61 | `physics.accelerated-motion` | Nuevo. En `content/` abre la fase 10: la aplicación pone el problema al final de su fase, y ésta cuenta parte de la respuesta |
| 62 | `physics.springs-pendulums-and-circuits` | El mismo |
| 63 | `physics.harmonic-oscillator` | El mismo Pasa a optativa |
| 64 | `math.from-counting-to-complex-numbers` | El mismo Pasa a optativa |
| 65 | `math.complex-numbers` | El mismo |
| 66 | `math.general-solution-of-linear-equations` | El mismo |
| 67 | `physics.damped-oscillator` | El mismo |
| 68 | `math.pendulum-with-large-swings` | Nuevo. Nombre propuesto |
| 69 | `math.particular-solution-and-resonance` | El mismo |
| 70 | `physics.forced-oscillations` | El mismo |
| 71 | `physics.resonance` | El mismo Pasa a optativa |
| 72 | `physics.transients` | El mismo Pasa a optativa |
| 73 | `physics.linear-systems` | El mismo Pasa a optativa |
| 74 | `physics.coupled-oscillators` | El mismo |
| 75 | `physics.normal-modes-with-matrices` | Nuevo. Nombre propuesto |
| 76 | `physics.modes-from-symmetry` | Nuevo. Nombre propuesto |
| 77 | `math.systems-of-differential-equations` | El mismo |
| 78 | `math.partial-derivatives` | El mismo |
| 79 | `physics.travelling-waves` | El mismo |
| 80 | `physics.waves-at-a-junction` | Nuevo. Nombre propuesto |
| 81 | `physics.standing-waves` | El mismo |
| 82 | `physics.fourier-on-a-string` | Nuevo. Nombre propuesto |
| 83 | `physics.sound-wave-equation` | El mismo |
| 84 | `physics.note-of-a-bottle` | Nuevo. Nombre propuesto |
| 85 | `math.series` | El mismo |
| 86 | `physics.dispersion` | El mismo |
| 87 | `physics.beats` | El mismo Pasa a optativa |
| 88 | `physics.modes` | El mismo Pasa a optativa |
| 89 | `physics.harmonics` | El mismo Pasa a optativa |
| 90 | `physics.interference-and-diffraction` | El mismo |
| 91 | `physics.waves` | El mismo Pasa a optativa |
| 92 | `physics.symmetry-in-physical-laws` | El mismo |

- **Dejan de estar en la ruta:** `math.planetary-orbits-from-the-oscillator` y `math.zeros-of-solutions`. Conviene no borrar los archivos: si alguien las marcó como leídas, esa marca tiene que seguir teniendo nombre.
- **Las que dicen «con otras secciones»** hay que mirarlas una por una. `math.first-order-equations` pierde el § 3 y la parte del péndulo, que pasa a una lectura nueva. `math.fundamental-theorem-of-calculus` pierde la 2.14. `math.conics-and-planetary-motion` deja el capítulo 14 como salteable.
- **Los dos caminos son una sola actividad,** como en la etapa 2: Dourmashkin o Tong es lo que se estudia, y Kleppner lleva el papel `alternative`, con su párrafo «**Si vas con Kleppner,**».
- **Los puntos de cada lectura cambian.** Los de `content/` se escribieron de memoria. Los de este plan son menos y tienen prueba. No hay que conservar los viejos sin buscarles una.
- **Fases.** Conservan identificador `what-everything-is-made-of`, `measuring-the-unseen`, `describing-motion`, `what-a-force-does`, `what-a-collision-keeps`, `what-turns`, `space-and-time-together`, `what-returns-by-itself`, `what-is-driven`, `two-things-oscillating-together` y `from-string-to-sound`. Son nuevas `energy`, `orbits` y `from-masses-to-a-wave`.
- **Problemas que conservan identificador:** `physics.hearth-age`, `physics.stopped-moon`, `physics.jupiter-flyby`, `physics.receding-moon`, `physics.one-g-trip-to-alpha-centauri`, `physics.clock-that-gains-when-dirty` y `physics.stretched-octave`. Son la misma pregunta, con más datos.
- **El problema 9 conserva su identificador.** La regla: uno nuevo sólo si alguien pudo escribir una respuesta que ya no sirve. Acá no puede: los datos, las cinco preguntas y los resultados son los mismos. El enunciado nuevo sólo regala tres pasos, así que quien los dedujo hizo de más, no otra cosa. Vale igual para los otros seis.
- **Las pistas son otra cosa, y hay que mirarlas antes de publicar.** Se guarda **la posición** de la última que se abrió, y algunas dicen algo nuevo: en el 2, la segunda y la tercera; en el 3 y el 10, la segunda. En el 8 y el 10 hay además retoques, y en el 9 las tres. Quien escriba `content/` hace esto, problema por problema:
  1. Mira en el estudio si alguien abrió una pista. Sólo lee.
  2. Si nadie abrió ninguna, reemplaza el texto en su lugar.
  3. Si alguien abrió alguna, o no se puede saber, las buenas van **primero** y las viejas después, con un aviso, sin cambiar cuántas son. Quien abrió las viejas ya las tuvo; quien se traba ahora no puede recibir antes el camino que el enunciado dejó. Así quedaron la 2, la 3 y la 9. Las viejas del 9 siguen siendo ciertas: son el camino de la rapidez, que la solución conserva como otra manera.
- **Problemas nuevos:** el pájaro, y los cierres de las seis fases con problemas del MIT. Al formato le falta decir que el enunciado vive en otra dirección: hay `origin`, y habrá que ver si alcanza. Nunca se copia el enunciado.
- **Problemas que salen de la ruta:** `physics.water-cohesion`, `physics.climbers-rope`, `physics.car-on-a-washboard-road` y `physics.two-strings-and-a-bridge`. Si alguien ya los hizo, su trabajo no se borra.
- **Catálogo.** Faltan Dourmashkin, Kleppner y Kolenkow, Georgi, y *Dynamics and Relativity*, de Tong. A Simmons le hace falta partir el § 5 en dos; a Apostol, el capítulo 6 por secciones y 14.1 a 14.3.
- **La nota de verificación de la etapa** en `program.yaml` se puede acortar: la reemplaza la prueba de arriba.
