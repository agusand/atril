# Revisión del contenido de la etapa 2

Revisión hecha por una IA; no es una persona experta. Tuve abiertos Cline, Tong y Stewart. Lo que digo de Goldstein, Feynman, Apostol, Marsden–Tromba y Simmons es de memoria. No cambié nada en el repositorio ni corrí pruebas.

## ¿Se puede instalar?

**Sí, después de corregir las filas 1 a 6.** Ninguna obliga a rehacer una lectura. Casi todo lo que falla está en el camino gratis.

De los 217 puntos de las lecturas, dos necesitan otro texto. De los 37 de las fases, uno. Otros cinco están bien, pero el texto gratis asignado no los da o los contradice (filas 1, 2, 3, 5 y 6).

## Qué corregir, en orden de importancia

Los archivos están en `activities/`, salvo que diga otra cosa. «Abierto» quiere decir que lo leí en el texto.

| # | Dónde | Qué está mal | Qué poner |
|---|---|---|---|
| 1 | `hamilton-principle`, recurso de Cline, 6.4 | Abierto. Cline dice que el principio da ecuaciones válidas «for both holonomic and non-holonomic constraints» y para sistemas no conservativos. También dice que la acción es mínima. Contradice los puntos 1 y 2 y la lectura siguiente. | `attention`: «Acá Cline promete de más. La acción es estacionaria, no siempre mínima. Y el principio, como está escrito, pide fuerzas que deriven de un potencial y coordenadas independientes: no vale para cualquier vínculo. La lectura que sigue muestra uno que no entra.» |
| 2 | `hamilton-equations-from-the-action`, puntos 2 y 3; plan, lectura 50 | Abierto. Cline 9.2.2 no dice que $q$ y $p$ se varían por separado, ni qué se fija en los extremos. Además empieza corriendo la llegada, que es la lectura siguiente. Tong 4.1.5 dice las dos cosas en una página. | Primero **Tong 4.1.5**; después, Cline 9.2.1 y 9.2.2, por arriba. En `instructions`: «en lugar de Tong y Cline leé 8.5…». Agregar 4.1.5 al catálogo de Tong y a los recursos de la etapa, y nombrar la fase 7 en su nota. |
| 3 | `symmetries-and-energy`, punto 3; plan, lectura 13 | Abierto. Se saltea Cline 7.4, que es justo la conservación del momento angular por rotación. | «7.2 a 7.10». Agregar `ch07-s4` al catálogo, a la lectura y a la etapa. El ejemplo 7.4, sobre moléculas, se puede saltear. |
| 4 | `exercises/phone-that-flips`, `further`; plan, problema 5 | Abierto. Cline 13.22 cuenta el Explorer 1, con la antena, la causa y el final. Creo que Goldstein 5.6 también, de memoria. | Cambiar la pregunta. El texto está abajo. |
| 5 | `goldstein-constraints` | Quien lee a Cline no tiene la ecuación (2.27) ni el error del que se habla. Cline 6.5.3 sólo suma vínculos holónomos (abierto): los puntos 2 y 3 salen de la sesión, y nadie lo avisa. | Los cambios están abajo. |
| 6 | `action-angle-with-several-frequencies`, punto 2; fase 9, punto 4 | Abierto. Ni Cline 15.5.1 ni Tong 4.5.2 dicen cuándo se repite un movimiento con dos frecuencias. Y «decidir si se cierra» promete lo que el problema 9 muestra que midiendo no se puede. | `attention`: «Ninguno de los dos textos gratuitos lo dice: el movimiento se repite sólo si los cocientes entre las frecuencias son fracciones. Si no, pasa cada vez más cerca de donde estuvo, sin repetirse.» Fase 9, punto 4: «Decir qué tienen que cumplir dos frecuencias para que una órbita se cierre.» |
| 7 | `orbit-equation-and-closed-orbits`, recurso de Cline | Abierto. 11.10 dice que la órbita se cierra si el producto de la frecuencia y el período es un entero. Es falso: con 3/2 se cierra en dos vueltas. El mismo libro lo dice bien en 11.7. | `attention`: «En 11.10 Cline pide un entero. Alcanza con una fracción, como dijo en 11.7: si se acerca y se aleja tres veces en dos vueltas, también se cierra.» |
| 8 | `kepler-with-action-angle`, recurso de Tong | Abierto. Tong dice que las órbitas cerradas son exclusivas del potencial $1/r$. El resorte también las tiene, y el problema 9 lo usa. | `attention`: «Tong dice que sólo $1/r$ da órbitas cerradas. Falta el resorte: ahí el cociente entre las frecuencias es 2.» |
| 9 | `forced-modes-and-damping`, punto 3 | Abierto. Para el rozamiento que mezcla los modos, Cline 14.11 dice que hay que resolver con números. El problema 6 se resuelve a mano. | `attention`, en el recurso de Cline: «Cline manda a la computadora cuando los modos no se separan. Si la fuerza lleva un solo ritmo, no hace falta: proponé que todo lleve ese ritmo, con amplitudes complejas, y quedan dos ecuaciones con dos incógnitas.» |
| 10 | `dissipation-function`, punto 3 | Abierto. En 10.4.2 Cline extiende la función a rozamientos no lineales. Así, el que «queda afuera» depende del libro. | «Decir qué rozamientos salen de una función de Rayleigh cuadrática en las velocidades, y dar uno que quede afuera.» |
| 11 | `noether-theorem`, punto 3 y tabla «Qué dicen los libros» | Abierto. Cline 7.4 demuestra el caso de la rotación en cartesianas, sin coordenada cíclica. La tabla no lo nombra. | Punto 3: «Decir qué simetrías se te escapan si sólo mirás qué coordenadas faltan en $L$.» Fila nueva: «Cline 7.3 y 7.4 \| correr una coordenada; girar \| que $L$ no cambie \| la derivada total: el tren». |
| 12 | `exercises/beam-that-resists-squeezing`, punto 5; plan, problema 8 | Abierto. Tong 4.2.1 cuenta que se puede apretar un haz mirando dónde están las partículas: el enfriamiento estocástico. Es una buena respuesta, y la solución no la acepta. | En `criteria`: «Si en el punto 5 contestaste con el enfriamiento estocástico, que cuenta Tong, está bien. No contradice a Liouville: aprovecha que el haz son puntos sueltos, y mueve los huecos entre ellos.» |
| 13 | `liouville-theorem`, nota de Tong; plan, lectura 59 | «Hasta 4.2.1» no dice si la 4.2.1 entra. Tiene que entrar: da el punto 3. | «4.2 y 4.2.1: el teorema de Liouville y su ecuación. Pará antes de 4.2.2.» |
| 14 | `virial-theorem`, punto 3 | Abierto. El ejemplo del gas usa el teorema de la divergencia, que es de la etapa 3. En Goldstein creo que también. | `attention`: «El ejemplo del gas usa un teorema de la etapa 3. En un recipiente esférico sale sin él: la pared está siempre a distancia $R$, y $R\cdot4\pi R^2=3V$.» |

### Fila 4: la pregunta nueva del problema 5

Va también en el plan.

> **Pregunta.** ¿Y si el teléfono fuera cuadrado, de 11 cm de lado y 8 mm de espesor? Lo tirás alrededor de una línea paralela a un borde, con el eje corrido 1°. ¿Da lo mismo hacia dónde está corrido?
>
> **Respuesta.** No. Dos momentos de inercia son iguales, así que cualquier línea de la pantalla que pase por el centro es un eje principal. Si el error está dentro de la pantalla, no pasa nada. Si apunta hacia afuera de ella, el eje de giro se pasea por la pantalla unos 6° por vuelta. Crece parejo, no se multiplica: tarda unas 14 vueltas en apartarse 90°. El rectangular ya se apartó muchísimo en la primera.

Lo controlé integrando las ecuaciones de Euler: 6,3° en la primera vuelta y 90° a las 14,5.

### Fila 5: `goldstein-constraints`

- **`summary`:** «Cuándo se puede sumar un vínculo a la acción y cuándo no.»
- **`motivation`, el final:** «…hay que tener cuidado: averiguar por qué obliga a precisar qué es una variación.»
- **`instructions`, párrafo nuevo para todos:** «Cline suma a la acción sólo vínculos holónomos, y ahí está bien. Qué pasa con los que atan velocidades lo contestan las preguntas y la explicación de esta sesión, no el libro.»
- **`missing-term`, pregunta:** «…¿el segundo miembro es sólo $-\mu\,a_k$?» Sacar «como dice Goldstein en (2.27)».
- **`missing-term`, respuesta:** cambiar «Él escribe $-\mu\,a_k$ en el segundo miembro» por «Goldstein, en (2.27), escribe sólo $-\mu\,a_k$».
- **`rolling-hoop`, respuesta:** «el segundo término de la pregunta anterior», en lugar de «el término que falta en (2.27)».
- **`velocities-but-holonomic`, `revisit`:** poner `activity:physics.constraints-and-lagrange-equations` en lugar de Goldstein 1.3.
- **`understandingCriteria`, el primero:** «Podés mostrar, con la cuenta delante, qué término sobra al sumar a la acción un vínculo que ata velocidades.»

## Tus cinco preguntas

1. **Los puntos.** Ninguno de las fases regala su problema. El único repetido es `principal-axes` 4: la comparación entre ejes paralelos ya estaba en la etapa 1. Dejalo, porque el problema 5 trabaja con ejes.
2. **Las tres sesiones.**
   - `hamilton-principle` y `symmetries-and-energy` se sostienen con el texto gratis una vez hechas las filas 1 y 3. `goldstein-constraints` necesita la fila 5.
   - En `knows-the-end` conviene agregar: «Tong dice que uno solo de los caminos es el verdadero; a veces hay varios.»
3. **Los dos caminos.**
   - Comparé las lecturas 5, 12, 17, 28, 30, 38, 46, 50, 59 y 63. Las secciones coinciden con el plan en las diez.
   - Lo que falla está en las filas 2, 5, 7, 9, 10 y 13. Las filas 2, 3 y 13 también cambian el plan.
4. **`whyHere` de las etapas 3 a 7.** Los cinco son ciertos con los planes de hoy, que revisé por partes.
5. **Cline 13.22.**
   - Es la fila 4.
   - El ejemplo 13.10, la raqueta, también dice que el eje del medio es inestable. No molesta: el problema pide cuánto crece el error, y eso no está ahí.

## Qué no pude comprobar

- **Feynman 26.** Creo que cuenta el espejismo de la ruta como el camino que tarda menos. El problema 7 muestra que ese camino es sólo estacionario. Si lo confirmás, agregá al final del punto 5: «Feynman lo cuenta como tiempo mínimo; más adelante, en el mismo capítulo, lo corrige.»
- **Los libros en papel.** No los abrí, así que sus puntos los juzgué por si son ciertos, no por si el libro los da.
- **La aplicación.** Varias preguntas apuntan a páginas de Goldstein con `where`. No miré cómo las ve quien lee a Cline.
- **Los problemas.** No los volví a resolver. Sólo calculé la pregunta nueva del 5.
