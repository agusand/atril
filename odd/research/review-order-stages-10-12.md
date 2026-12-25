# Revisión de las etapas 10, 11 y 12 (IA, no una persona experta)

## Veredicto

| Etapa | Veredicto | Por qué |
|---|---|---|
| 10 | **Usarla con correcciones chicas** | El orden es bueno. Falla en dos lecturas de Littlejohn, que se saltean lo que después usan. |
| 11 | **Usarla, recortada a 73** | El orden se sostiene. Sobran ocho lecturas y hay que mejorar cuatro «En física». |
| 12 | **Usarla con correcciones chicas** | El orden es el mejor de las tres. Tres problemas parten de algo que no cierra. |

| Pedido | Etapa 10 | Etapa 11 | Etapa 12 |
|---|---|---|---|
| S15, orden | Cumple con las filas 1 a 3 | Cumple con las filas 6 y 7 | Cumple con las filas 4 y 5 |
| S16, problemas | 2 de 10 piden una guía más | Cambia 1 de 12 | Cambian 3 de 12 |
| S19 y S20, libros | Cumplen, sin comprar nada | Lo mismo | Lo mismo |
| S24, «lo que tenés que saber» | Se agregan 2 | Se corrige 1 | Se agregan 3 y se corrige 1 |

El camino sin comprar llega hasta el final en las tres. Las diferencias de signo, unidades y notación entre textos que encontré ya están avisadas.

## Qué corregir, por importancia

"Abierto" es que lo leí en el texto. "Memoria" es que hay que mirarlo en el libro.

| # | Lectura | Qué está mal | Qué hacer |
|---|---|---|---|
| 1 | E10, 60 (Littlejohn 44) | Las secciones 8 y 9 trabajan con D(z), la integral (44) y las funciones f1 y f2. Todo eso se define entre la 3 y la 7, que el plan deja saltear. Abierto. | «1 a 9; de la 3 a la 7, qué son D(z), la (44) y la (55), sin las cuentas». Sin eso no se cumple el último punto de la fase. |
| 2 | E10, 51 (Littlejohn 33) | Se saltea la 2, que es justo el **resumen de Hartree–Fock**. Las siguientes la usan. Abierto. | «2 a 5». Resuelve la duda de las notas sobre leer la 33 sin la 32. |
| 3 | E10, 68 (Preskill 10.8.4) | «Hasta la fórmula del costo de borrar» es ambiguo: el costo aparece enunciado en el primer párrafo y la razón viene después. Abierto. | «Hasta la fórmula (10.337)». El título habla de entropía negativa: avisar que esa parte no hace falta. |
| 4 | E12, 39 (Blandford–Thorne 17.6) | Usa la condición de choque fuerte (17.36b), de una sección no pedida. Abierto. | Avisar: tomarla como dada. Es Tong 4.6 cuando el choque es muy fuerte. |
| 5 | E12, 42 (Tong 5.3) | Da el número de Rayleigh crítico, cerca de 660, para bordes **sin** roce. Entre vidrios son unos 1708. Abierto el primero, memoria el segundo. | Avisarlo en «Qué buscar» y dar el 1708 en el problema 7. |
| 6 | E11, 41 (Teschl 6.2) | Usa el teorema 4.12, que se lee en la 66, y el lema 5.6. Abierto. | De la 6.2, sólo la definición de valores singulares: Axler 10D ya la prepara. Leer la 6.3. |
| 7 | E11, 44, 46, 52 y 69 | La transformada de Fourier se presenta cuatro veces, y Sobolev dos. | Decir qué agrega cada una. De Teschl 7.1 y 7.2, sólo los enunciados. |

**Dudas de las notas que se resuelven, abiertas:**
- Dresselhaus 7.2 empieza definiendo el producto de grupos: no pide el capítulo 6.
- Preskill 3.5.3 se sigue con Tong 5.5.3: usa un solo operador de Lindblad.
- Dyatlov 9.1 cita su capítulo 7 una vez, para algo que se puede tomar como dado.
- Teschl 4.4 justifica el método variacional.

## ¿La formación está completa si se para en la 10?

**Como primera vuelta de física teórica, sí. Como «formación completa», no.** Los documentos ya son más prudentes: `decisions.md` dice «una unidad valiosa», y el mapa llama completa a la E01–E20. Conviene usar esas palabras.

«Si parás acá» es honesta y dice casi todo lo que falta. Cambiaría tres cosas:

1. **«Calcular un átomo»** promete de más. Poner: «Calcular el hidrógeno, aproximar los demás…».
2. **Nombrar dos huecos más:** la fuerza débil, y el análisis de datos y el cálculo numérico, si no se siguieron los hilos H1 y H2. Esos hilos no los revisé.
3. **Ofrecer una despedida optativa** para los huecos grandes. Los números son de memoria:
   - Feynman II, 38, 40 y 41: sólidos y fluidos.
   - Feynman III, 13 y 14: electrones en un cristal.
   - Lo que falta de Tong, *Partículas*.

## Etapa 11: para qué sirve cada fase, y qué sobra

Las doce fases tienen su «En física», pero cuatro no alcanzan:

| Fase | Hoy | Propuesta |
|---|---|---|
| 2 | «Cada vez que sacás una derivada, un límite…» No dice dónde. | Cuando derivás un valor medio respecto del tiempo, la derivada entra en la integral. A veces no se puede. |
| 4 | «Es el lugar donde viven los estados.» | Decir que un estado es una suma infinita de niveles pide saber en qué sentido esa suma llega. |
| 6 | Es una lista. | Por qué un átomo tiene niveles sueltos y también un continuo, y por qué las probabilidades de una matriz densidad suman uno. |
| 7 | «Pasar de la posición al impulso.» | Que la probabilidad total dé lo mismo en posición que en impulso, para cualquier estado. |

**De 81 a 73 lecturas:**

| Qué hacer | Lecturas |
|---|---|
| Pasar a «Para ir más a fondo» | 33 (Montel y Riemann), 57 (Friedrichs), 21 (sólo sirve a la 57), 75 (Trotter) y 81 (Giulini) |
| Juntar con otra | 15 con 16; 28 con 30; 45 con 47, para mirar si hace falta |

**No sacar,** aunque tiente:
- **11:** la pide Teschl 2.7.
- **32:** la usa el final de la etapa 12.
- **60 y 61:** sin ellas no se entienden los tipos de espectro.

Quien sólo quiera lo que toca a la física puede parar al final de la fase 10.

## Problemas

Los tamaños de las fases (5 a 8 lecturas) y los nombres están bien. Los problemas que no nombro se sostienen, con los datos que ya piden las notas.

| Problema | Qué cambiar |
|---|---|
| **E12-1, el elefante** | **La premisa no cierra.** Con medidas de memoria, el fémur de un ratón agrandado a cinco toneladas soporta unos 3,5 MPa, contra más de 100 que aguanta el hueso, y está unas 50 veces lejos de pandearse. Quieto, se sostiene. Preguntar **qué le pasa al correr o tropezar**, cuando el hueso se dobla, y qué tamaño sería el límite. |
| **E12-6, el meteorito** | La altura sale: 140 segundos dan unos 45 km como máximo. **La energía no:** la explosión deja de ser fuerte a unos 12 km del estallido y no fue en un punto. Dar la energía y preguntar hasta dónde vale la fórmula, y qué llegó al suelo. |
| **E12-10, la mancha** | Un campo de 0,3 T aprieta con unos 36 000 Pa, unas tres veces la presión del gas en la superficie visible (memoria). A esa altura el equilibrio **no da**. Preguntar a qué profundidad puede darse, y dar una tabla de presiones. |
| **E11-11, la caída al centro** | Mezcla dos límites, y uno pide una desigualdad que no se leyó. Quedarse con la caída: con $1/r^2$, achicar la onda multiplica las dos energías por lo mismo. Si hay una energía negativa, no hay piso. Es el argumento de Teschl 10.2. Dar la fuerza límite como dato. |
| E10-5, las piedras | Nadie muestra cómo una representación de los giros se parte al quedarse sólo con los del cubo. Guiar ese paso. |
| E10-7, ocho y diez | Falta partir tres copias según las permutaciones. Guiarlo con la tabla del triángulo, de la fase 3. |

Comprobaciones que dieron bien, para quien los escriba:

- **E10-2:** con dos o tres cambios, el hexágono da 3 y 3. El prisma también, si se cuentan juntos los reflejos; si no, 4 y 4. El octaedro queda descartado con 2 y 2.
- **E10-4:** con la mitad de lugar hacen falta unas cuatro veces más maniobras.
- **E10-8:** 0,25 T corren una línea de hierro muy sensible (6302,5 Å) unos 0,12 Å.
- **E11-2:** por cubos, la suma oscila cada vez menos alrededor de −1,75. Por esferas salta entre −8 y 5: no se acerca a nada.
- **E12-4:** una gota de 10 micrones cae a 1,2 cm/s.
- **E12-5:** a 5 000 km, la frecuencia sube unos 13 mHz por día.
- **E12-7:** la separación da cerca de 1 cm.

## Lo que tenés que saber al terminar

Cumplen las reglas y son mejores que en las etapas 8 y 9. **Ninguno regala un problema.** Los que las notas marcaban como dudosos (E11, fases 2 y 9; E12, fases 7 y 9) dan la herramienta, no la respuesta.

### Los que cambiaría

| Dónde | Qué falla | Propuesta |
|---|---|---|
| E11, fase 11, punto 2 | Kato–Rellich alcanza, pero no es obligatorio. | Decir qué **alcanza** con pedirle a un potencial para sumarlo… |
| E12, fase 7, punto 3 | «Qué tres cantidades» suena a dato de memoria. | Explicar cómo la convección en un aro se reduce a unas pocas cantidades, y qué se tiró para lograrlo. |

### Los que faltan, porque el problema los pide

| Fase | Punto para agregar |
|---|---|
| E10, 3 | Decir qué le puede pasar a un empate cuando el sistema pierde parte de su simetría. |
| E10, 7 | Separar los estados de varias cosas iguales según qué les pasa al intercambiarlas. |
| E12, 1 | Decir cómo cambian el peso y la resistencia de un cuerpo al agrandarlo sin cambiarle la forma. En lugar del punto sobre la varilla comprimida, para no pasar de cinco. |
| E12, 3 | Decir qué velocidad le da un remolino recto a lo que tiene alrededor. En lugar de «Escribir la ley de Newton…». |
| E12, 8 | Estimar cuánto tiembla algo en equilibrio, sabiendo su temperatura y qué frecuencias se miran. |

## Lo que no pude comprobar

- **Feynman, Zill, Simmons y Zwiebach II:** no los abrí.
- **Orloff, Giulini, Fitzpatrick, Rothman y Arovas:** no los abrí por dentro esta vez.
- **Lo que sí abrí, por partes:** los demás textos gratis. Miré comienzos y de qué fórmulas dependen, no cada página.
- **Los números de los problemas:** son cuentas mías, varias con datos de memoria (huesos, presión del Sol, Cheliábinsk). Hay que darlos con fuente. No resolví los problemas enteros.
