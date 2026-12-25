# Hilo H1. Calcular con una computadora: qué leer, libro en mano

El hilo empieza con **una piedra que cae de a pasitos** y termina con **veinte mil electrones que se desordenan solos**. En el medio, la misma pregunta: ¿esto lo hace la naturaleza, o lo hace mi programa? **Se hace entero sin comprar nada.** Son 11 lecturas en seis fases.

- **No es otra etapa.** Es un hilo: acompaña. Cada fase dice desde dónde se puede leer, y **nada del programa depende de ella.**
- **No enseña a programar.** Eso ya lo sabés. Enseña de dónde sale el error, cuándo un cálculo explota y cuándo creerle.
- **Los problemas son programas.** Escribilos en el lenguaje que quieras. Con una página de código alcanza.

Podés empezar hoy, por la [fase 1](#fase-1-de-a-pasitos).

## Qué es firme y qué no

| Qué | Dónde |
|---|---|
| **Matemática** | Cuánto se equivoca un método en cada paso, y desde qué paso explota. Se demuestra, o se hace en una carilla |
| **Oficio** | Achicar el paso y mirar, probar contra un caso conocido, medir algo que se conserva. No prueba que esté bien: encuentra lo que está mal |
| **En discusión** | Si una simulación enseña algo nuevo sobre el mundo, o sólo lo que ya estaba en las ecuaciones |

## Los textos del hilo

| Texto | ¿Lo tenés? | Qué hace acá |
|---|---|---|
| Los trece tuyos | Sí | Ninguno trata el error de un cálculo. Feynman I, 9, hace el primero a mano: ya lo leés en la etapa 1 |
| **Fitzpatrick**, *Computational Physics*, notas de curso | Gratis | El que más aparece: cuatro de las seis fases |
| **Newman**, *Computational Physics*, capítulo 4 | Gratis, en su sitio. El resto del libro, no | Una sección, la primera |
| **Young**, apuntes de su curso | Gratis | Órbitas y sorteos |
| Ambegaokar y Troyer; la enciclopedia de Stanford | Gratis | Una lectura cada uno |

Todo está en inglés:

- **Fitzpatrick:** [un solo archivo, Universidad de Texas](https://farside.ph.utexas.edu/teaching/329/329.pdf). **Salteá el capítulo 2,** que enseña C, y los listados de código.
- **Newman:** [el capítulo 4, Universidad de Michigan](https://websites.umich.edu/~mejn/cp/chapters/errors.pdf).
- **Young:** apuntes de la Universidad de California, enlazados en su lectura. [La lista completa](https://peteryoung.sites.ucsc.edu/teaching/).

**No compres el Newman por este hilo.** Es bueno, y para quien ya programa sobra la primera parte.

## Las seis fases

| Fase | Desde | Lecturas | Qué vas a poder hacer | Problema de cierre (todos por escribir) |
|---|---|---|---|---|
| 1. De a pasitos | Etapa 1, fase 3 | 2 | Decir cuántas cifras de un resultado valen | El programa que empeora al mejorarlo |
| 2. Un año que tenga que cerrar | Etapa 2, fase 7 | 2 | Elegir un método por lo que conserva | La Tierra que se escapa |
| 3. Un campo en una grilla | Etapa 3, fase 4 | 2 | Saber de antemano si un cálculo va a explotar | El invierno que llega tarde al sótano |
| 4. Dos programas buenos que no coinciden | Etapa 4, fase 6 | 2 | Decir qué se puede afirmar si no se puede predecir | El pronóstico que cambia al recompilar |
| 5. Preguntarle al azar | Etapa 5, fase 8 | 2 | Poner una barra de error que no mienta | El aire que no se cae |
| 6. Miles de partículas | Etapa 12, fase 12 | 1 | Separar lo que hace la física de lo que hace la grilla | Los dos chorros que se enroscan |

## Cómo se usa

- **Una fase por vez, cuando llegues a su etapa.** Las seis juntas son para el que termina la 12. No conviene acumularlas.
- **Cada fase abre con lo que tenés que saber al terminar.** Leelo antes y volvé al final, con todo cerrado. No es un examen ni frena nada.
- **Antes de programar, escribí en papel qué esperás.** Un número aproximado, un signo, qué se tiene que conservar. Es la mitad del hilo.
- **Las fases no dependen entre sí,** salvo una cosa: la primera enseña a achicar el paso **y el método de Runge–Kutta**, y los usan la 2, la 4 y la 6.

**La letra que cambia.** $h$ es el paso en Young y en Fitzpatrick 3; más adelante, Fitzpatrick lo llama $\delta t$. Su $C$ es una cosa en el capítulo 6 y otra en el 7.

**Las ediciones.** Los números son de los archivos bajados en diciembre de 2026: el capítulo 4 de Newman, el PDF de Fitzpatrick y los apuntes de Young de 2014 y 2019. Si algo no coincide, buscá por título.

## Fase 1. De a pasitos

**Desde la etapa 1, fase 3.** Continúa Feynman I, 9, donde un planeta avanza de a pasos con lápiz. Nada depende de esta fase.

**Lo que tenés que saber al terminar**

- Nombrar los dos errores de un cálculo paso a paso, y decir cuál crece cuando achicás el paso.
- Estimar cuántas cifras de un resultado valen, sin conocer el resultado exacto.
- Decir qué cuenta sencilla puede tirar casi todas las cifras de golpe.
- Reconocer un cálculo que explota, y distinguirlo de uno que sólo es poco preciso.

| N.º | Texto | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 1 | Newman (gratis) | 4.2, error numérico | Que `0.1 + 0.2` no da `0.3` ya lo sabías. Acá se ve cuándo importa | Lo de no comparar decimales por igualdad |
| 2 | Fitzpatrick (gratis) | 3.1 a 3.5: el método de Euler, los errores, las inestabilidades, Runge–Kutta. Después, de la 3.8, hasta la fórmula que corrige el paso (3.35) | Un error baja con el paso y el otro sube: hay un paso que es el mejor. Y comparar un paso con dos medios pasos dice cuánto creer. Es el corazón de la fase | De la 3.5, la deducción del cuarto orden |

**Sobre la lectura 2.** Usa un desarrollo de Taylor de un renglón. Si no lo viste: reemplaza un pedacito de curva por una recta, y $O(h^2)$ es lo que se pierde al hacerlo.

### Qué buscar

**Newman 4.2.** ¿Por qué restar es más peligroso que sumar?

**Fitzpatrick 3.3.** Supone que los errores de redondeo se suman todos para el mismo lado. ¿Qué cambia si a veces se compensan?

**Fitzpatrick 3.4.** Una solución que se apaga, y un cálculo que crece. ¿Qué dato del problema fija el paso máximo?

**Después del problema.** Fitzpatrick 3.7: los mismos errores, dibujados para los dos métodos. Antes no: el dibujo contesta.

### Problema 1. El programa que empeora al mejorarlo

**Por escribir.** Una piedra cae con el roce del aire. Calculás cuánto bajó en 5 segundos y achicás el paso: mejora, mejora, y de pronto empeora. ¿Cuál es el mejor paso, cuántas cifras le creés, y cómo te habrías dado cuenta sin la fórmula?
Datos: $a=g\,[1-(v/v_t)^2]$, con $g=9{,}8\ \mathrm{m/s^2}$ y $v_t=40$ m/s. Este caso tiene fórmula, y va en el enunciado. Hacelo dos veces: con números de 32 bits y de 64. **Con 64 no lo vas a ver empeorar,** ni con mil millones de pasos: decí por qué.
Junta los dos errores, el mejor paso y contar cifras.

## Fase 2. Un año que tenga que cerrar

**Desde la etapa 2, fase 7,** cuando conocés el espacio de fases y el teorema de Liouville. Nada depende de esta fase.

**Lo que tenés que saber al terminar**

- Decir qué conserva un método que respeta el espacio de fases, y qué no conserva exactamente.
- Elegir entre un método más preciso y uno más estable, según cuánto dure el cálculo.
- Decir qué cantidad vigilarías en una simulación larga, y qué error no te va a mostrar.
- Comprobar un método haciéndolo andar para atrás.

| N.º | Texto | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 3 | Young (gratis) | [*The Leapfrog Method*](https://peteryoung.sites.ucsc.edu/files/2025/03/leapfrog.pdf): I, II, III, V y VI | Correr medio paso la velocidad cambia todo. Es Liouville, adentro de un programa. La III dice cómo arrancar, y cómo tener la energía | De la V.3, las cuentas |
| 4 | Young | [*The Kepler Problem*](https://peteryoung.sites.ucsc.edu/files/2025/03/kepler.pdf): IV y V | La órbita, lista para programar, con unidades cómodas | Sí, si ya sabés elegir las unidades |

### Qué buscar

**Young V.** Tres propiedades. ¿Cuál es la que impide que la energía se vaya para un solo lado?

**Young VI.** Al comienzo, el método que gana a la larga es el que más se equivoca. ¿Por qué no es una contradicción?

**Young, *Kepler*, V.** ¿Por qué una órbita muy alargada pide otro paso cerca del Sol?

**Para ir más a fondo.** El mismo apunte, VII: métodos de más orden que también respetan el espacio de fases.

### Problema 2. La Tierra que se escapa

**Por escribir.** Un programa anuncia que en dos mil años la Tierra va a estar en otra parte. Lo corrés con otro método y se queda. ¿Quién tiene razón, y cómo lo decidís sin mirar por la ventana? ¿Y en qué se equivoca, igual, el que parece estar bien?
Datos: Sol quieto, un solo planeta, distancias en unidades astronómicas y tiempo en años, así que $GM=4\pi^2$. Excentricidad 0,0167. Tres métodos: Euler, el de saltos y Runge–Kutta de cuarto orden, con 50 pasos por año.
Junta lo que se conserva, el largo del cálculo y lo que una sola prueba no ve.

## Fase 3. Un campo en una grilla

**Desde la etapa 3, fase 4,** cuando ya resolviste el calor y la cuerda con lápiz. Nada depende de esta fase.

**Lo que tenés que saber al terminar**

- Convertir una derivada segunda en una cuenta entre vecinos.
- Decir qué límite tiene el paso de tiempo para el calor y cuál para algo que viaja, y por qué no son iguales.
- Probar si un esquema es estable siguiendo una sola onda.
- Decir por qué un cálculo estable puede estar mal.

| N.º | Texto | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 5 | Fitzpatrick | 6.1, 6.2, 6.4 y 6.5: el calor en una barra, un ejemplo que explota, por qué | Más puntos, y el resultado se rompe. Es el corazón de la fase | De la 6.2, los bordes generales |
| 6 | Fitzpatrick | 7.1 a 7.3: algo que viaja, un esquema que nunca anda y uno que anda | La información no puede saltear casillas. Y un pulso que se achata sin ninguna razón física | No |

### Qué buscar

**Fitzpatrick 6.5.** Dice que la onda que más crece mide media casilla. **Hacé vos la cuenta** con su misma condición: da otra cosa. Dibujala sobre la grilla.

**Fitzpatrick 7.3.** Un pulso que se ensancha parece rozamiento. ¿Cómo mostrarías que lo puso la grilla?

**Para ir más a fondo.** Fitzpatrick 6.6: un esquema que no explota nunca, y lo que cuesta. Y Newman, 9, si conseguís el libro en una biblioteca.

### Problema 3. El invierno que llega tarde al sótano

**Por escribir.** Bajo tierra, el frío del invierno llega con meses de atraso y muy suavizado. ¿A qué profundidad hace más calor en julio que en enero, en el hemisferio sur? Tu programa contesta bien con una grilla gruesa. La afinás y aparecen millones de grados. ¿Qué pasó, y cuánto cuesta arreglarlo?
Datos: la superficie sube y baja 12 °C alrededor de 15 °C, una vez por año. El suelo difunde el calor con $D=5\times10^{-7}\ \mathrm{m^2/s}$, un valor típico. Grilla de 10 cm y después de 5 cm, con un paso de una hora.
Junta el calor de la etapa 3, el límite del paso y una solución conocida contra la cual probar.

## Fase 4. Dos programas buenos que no coinciden

**Desde la etapa 4, fase 6.** Nada depende de esta fase. El caos se aprende ahí; acá se ve qué le hace a un cálculo.

**Lo que tenés que saber al terminar**

- Diseñar tres pruebas para un programa que resuelve algo sin fórmula.
- Estimar hasta cuándo vale una trayectoria caótica calculada, si sabés con cuántas cifras trabaja.
- Decir qué resultados de una simulación caótica sobreviven aunque la trayectoria no.
- Explicar por qué una prueba que sale bien no alcanza.

| N.º | Texto | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 7 | Fitzpatrick | 4.1, 4.3 y 4.4: el péndulo forzado, la solución numérica, cómo validarla | Apagar el motor y mirar la energía; achicar los ángulos y mirar la fórmula. Es el corazón de la fase | No |
| 8 | Fitzpatrick | 4.10 y 4.11: sensibilidad a los comienzos, qué es caos | El plazo de una predicción, y por qué comprar una máquina mejor casi no lo estira | Lo que ya leíste en Strogatz 10.5 |

### Qué buscar

**Fitzpatrick 4.4.** Los dos casos de prueba son justo los que no son caóticos. ¿Qué error se les escaparía?

**Fitzpatrick 4.10.** Los comienzos vecinos se separan, y sin embargo todos caen en el mismo dibujo. ¿Qué parte del resultado publicarías?

### Problema 4. El pronóstico que cambia al recompilar

**Por escribir.** Un programa sigue las ecuaciones de Lorenz. Lo recompilás con otra opción, que sólo cambia el orden de unas sumas, y a partir de cierto momento da otra cosa. Los dos están bien escritos. ¿Desde cuándo difieren, podés estirar ese plazo al doble, y qué afirmarías con cualquiera de los dos?
Datos: $\sigma=10$, $r=28$, $b=8/3$, y 64 bits. El ritmo al que se separan lo medís vos.
Junta el error de redondeo, un crecimiento exponencial y lo que no depende del comienzo.

## Fase 5. Preguntarle al azar

**Desde la etapa 5, fase 8,** cuando tenés los pesos de Boltzmann. Si llegaste a la etapa 14, sirve de preparación para su [fase 2](14-reading-plan.md#fase-2-el-modelo-más-simple). Nada depende de esta fase.

**Lo que tenés que saber al terminar**

- Decir por qué no sirve elegir estados al azar parejo, y qué se hace en su lugar.
- Enunciar la condición que le alcanza a una regla de sorteo para dar las probabilidades correctas, y qué más hace falta.
- Decir por qué un gráfico suave puede ser mala señal.
- Calcular una barra de error cuando cada dato se parece al anterior.

| N.º | Texto | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 9 | Young (gratis) | [*Monte Carlo Simulations in Statistical Physics*](https://peteryoung.sites.ucsc.edu/files/2025/03/montecarlo.pdf): I a IV | Por qué sortear parejo casi nunca cae donde importa, y una regla de tres renglones que lo arregla | La I, si la recordás. De la II, alcanza con entender la figura 1 |
| 10 | Ambegaokar y Troyer (gratis) | [*Estimating Errors Reliably in Monte Carlo Simulations of the Ehrenfest Model*](https://arxiv.org/abs/0906.0943): I a V | Pulgas que saltan entre dos perros. El resultado sale prolijo, y falso. Es el corazón de la fase | De la IV.C, los pasos |

**Por qué cambiás de texto.** Young enseña a sortear. Ambegaokar y Troyer, a no creerse el resultado.

### Qué buscar

**Young IV.** Dar vuelta dos imanes vecinos a la vez está mal. Seguí su ejemplo con dos y encontrá qué paso se rompe.

**Ambegaokar y Troyer IV.D.** Agrupar datos de a dos, una y otra vez. ¿Cuándo sabés que ya agrupaste bastante, y qué hacés si no llega nunca?

**Lo que no se repite acá.** Un imán entero, con su temperatura crítica, va en la etapa 14: su lectura 11 y el consejo que la sigue. Lo que casi nunca pasa está en la [rama R3, fase 4](r3-reading-plan.md#fase-4-lo-que-casi-nunca-pasa).

### Problema 5. El aire que no se cae

**Por escribir.** Una molécula de aire salta al azar hacia arriba o hacia abajo, y el peso la frena. Del sorteo sale a qué altura está, en promedio. Un millón de saltos, tres cifras perfectas. Lo corrés otra vez y da otra altura, a decenas de barras de error de la primera. ¿Dónde está la trampa, cuántos datos tenías de verdad, y cuál de las dos se acerca a la teoría?
Datos: nitrógeno a 290 K, sin viento, a temperatura pareja. Empieza en el suelo. Cada salto es de hasta 500 m, y si caería bajo tierra se queda donde está.
Junta la regla del sorteo, la atmósfera de la etapa 5 y una barra de error.

## Fase 6. Miles de partículas

**Desde la etapa 12, fase 12,** cuando sabés qué es un plasma y viste atravesarse dos haces. Nada depende de esta fase.

**Lo que tenés que saber al terminar**

- Decir por qué no se calculan las fuerzas de a pares, y qué se hace en su lugar.
- Comparar el tamaño de una casilla con los largos del problema, y decir qué se pierde si es grande.
- Distinguir dos preguntas: si el programa resuelve las ecuaciones, y si las ecuaciones describen el mundo.
- Diseñar una prueba que separe una inestabilidad de verdad de una del programa.

| N.º | Texto | Qué leer | Para qué | ¿Se puede saltear? |
|---|---|---|---|---|
| 11 | Fitzpatrick; después, Stanford | 8.1 a 8.5, 8.7 y 8.8: partículas que se mueven en un campo que calculan entre todas. Después, [*Computer Simulations in Science*](https://plato.stanford.edu/entries/simulations-science/), 2.2 | Un programa corto que muestra algo que nadie puso. Y las dos preguntas que hay que hacerle | De Stanford, los últimos párrafos |

**Para la 8.5,** usá la transformada rápida de Fourier de una biblioteca: hace las sumas de esa página, y el hilo no la enseña. Mirá si divide por la cantidad de casillas.

### Qué buscar

**Fitzpatrick 8.8.** Dice cuáles son los dos defectos del método. ¿Cuál de los dos se arregla con una máquina más grande?

**Stanford 2.2.** Verificar no es validar. Repasá las fases anteriores: ¿cuáles pruebas eran de una clase y cuáles de la otra?

### Problema 6. Los dos chorros que se enroscan

**Por escribir.** Dos chorros de electrones se atraviesan. En la pantalla aparecen remolinos. ¿Los hizo la física o los hizo la grilla? Calculá con lápiz qué ondulación debería crecer más rápido, y con qué ritmo; medilo en tu programa, y después cambiá lo que no debería importar.
Datos, en las unidades de Fitzpatrick: 20 000 electrones, 1 000 casillas, largo 100, velocidad de los chorros 3, paso 0,1. Los iones, quietos y parejos. La cuenta de lápiz es la de los dos haces, de esa misma fase. Vale para chorros fríos y los tuyos están tibios, así que **da un techo:** no esperes el mismo número.
Junta el plasma, un ritmo de crecimiento y las dos preguntas de la lectura.

## Dónde más conviene la computadora

| Dónde | Qué |
|---|---|
| [Etapa 14, fase 2](14-reading-plan.md#fase-2-el-modelo-más-simple) | Un imán hecho de flechas |
| [Etapa 16, fase 3](16-reading-plan.md#fase-3-más-denso-que-un-núcleo) | Una estrella de neutrones, integrada desde el centro |
| [Rama R3, fase 4](r3-reading-plan.md#fase-4-lo-que-casi-nunca-pasa) | Simular lo que nunca sale en una simulación |

**Lo que este hilo no toca.** El álgebra lineal con matrices enormes, la transformada rápida de Fourier, los elementos finitos y el cálculo en paralelo. Para los dos primeros, Newman, *Computational Physics*, 6 y 7.

---

[Destinos, ramas e hilos](destinations-and-branches.md#hilos) · [Mapa de la carrera](../README.md) · [Qué se comprobó de este plan](threads-notes.md#h1-calcular-con-una-computadora)
