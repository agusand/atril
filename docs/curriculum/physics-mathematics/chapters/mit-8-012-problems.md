# Problemas de examen de MIT 8.012

Qué quieren decir *abierto* y *memoria*: [README](README.md). Son de exámenes de 2006, 2007 y 2008, en inglés, gratis. En el examen iban cinco en 90 minutos, sin libros ni calculadora.

| Qué se miró | Cuántos |
|---|---|
| Problemas largos de 2008, con enunciado y solución abiertos, página por página como imagen | 18 |
| Elegidos de 2006 y 2007, igual | 10 |
| Problemas de 2005, 2006 y 2007 de los que se leyó sólo el enunciado | Los demás |
| Entregas semanales (10): sólo enunciados. No hay soluciones publicadas | 10 |

**Cómo se controló.** Una IA rehízo las cuentas principales de las soluciones elegidas. Ahí aparecieron los errores de la tabla del final. Ninguna persona las revisó.

**Todos se responden con letras.** No piden números. Eso es distinto de los problemas nuestros, y hay que avisarlo.

**«Tiempo»** es una estimación nuestra para alguien solo, con el libro al lado. Nadie lo midió.

**«Después de»**: **D** es [Dourmashkin](dourmashkin-classical-mechanics.md); **KK**, [Kleppner y Kolenkow](kleppner-kolenkow-mechanics.md), 2.ª edición.

---

## Los que le daría a esta persona, en orden

| Orden | Problema | Fase | Tiempo |
|---|---|---|---|
| 1 | [2007, examen 1, n.º 5: el regulador de bolas](#a-el-regulador-de-bolas) | Fuerzas | 1 a 2 h |
| 2 | [2008, examen 1, n.º 4: no resbalar](#b-no-resbalar-en-un-disco-que-acelera) | Fuerzas | 1 h |
| 3 | [2006, examen 2, n.º 2: una fuerza rara](#c-una-fuerza-rara) | Energía | 1 a 2 h |
| 4 | [2008, examen 2, n.º 5: el planeta que cae de a poco](#d-el-planeta-que-cae-de-a-poco) | Energía | 1 a 2 h |
| 5 | [2008, final, n.º 3: el cohete en una nube](#e-el-cohete-en-una-nube) | Choques y momento | 2 h |
| 6 | [2008, final, n.º 4: discos que se pegan](#f-discos-que-se-pegan) | Lo que gira | 1 a 2 h |
| 7 | [2006, final, n.º 8: la soga en órbita](#g-la-soga-en-órbita) | Lo que gira, cierre | 2 h |
| 8 | [2007, final, n.º 6: la bola en el tazón](#h-la-bola-en-el-tazón) | Entrada a lo que vuelve solo | 1 a 2 h |

Para cerrar una fase con algo de varias horas, juntá dos: 1 y 2, 3 y 4, 6 y 7.

### A. El regulador de bolas
[Enunciado](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/2007-midterm-exam-1/), n.º 5 · [solución](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/2007-midterm-exam-1-solutions/), págs. 16–17 del PDF.
- **Qué pide.** Cuánto sube un collar pesado al girar más rápido el eje al que cuelgan dos bolas.
- **Pasos.** Tres diagramas de fuerzas → aceleración hacia el eje → equilibrio vertical → eliminar dos tensiones → despejar la altura → derivarla respecto del tiempo.
- **Después de.** D 6.3, 8.4–8.5, 9.1 y ejemplo 9.5. KK 2.9–2.10 y ejemplo 2.10.
- **¿Alcanza para corregirse solo?** Sí. Dice hasta qué velocidad vale la respuesta.

### B. No resbalar en un disco que acelera
[Enunciado](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/exam1/), n.º 4 · [solución](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/exam-1-solutions/), pág. 12.
- **Qué pide.** Cuándo resbala alguien parado en un disco que gira cada vez más rápido.
- **Pasos.** Aceleración en polares con sus dos partes → el rozamiento da las dos → sumarlas como flechas → igualar al máximo → despejar el tiempo.
- **Después de.** D 6.3, 8.3.2, 9.1 y ejemplo 9.6, que es el caso de giro parejo. KK 1.11, 2.10 y 3.4.
- **¿Alcanza?** Sí, con un **error de escritura** en el último renglón: ver la tabla.

### C. Una fuerza rara
[Enunciado](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/2006-exam-2/), n.º 2 · [solución](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/2006-exam-2-solutions/), págs. 6–7.
- **Qué pide.** De una fuerza dada, los puntos de equilibrio, el ritmo de las oscilaciones chicas y una velocidad.
- **Pasos.** Integrar la fuerza → dibujar la energía potencial → equilibrios y cuál es estable → derivada segunda como «resorte» → período → conservación de la energía.
- **Después de.** D 14.3–14.6 y **23.7**, que está muy adelante: hay que leer esas 6 páginas acá, o dar la fórmula. KK 5.4–5.7 y 6.2.
- **¿Alcanza?** Sí. Un detalle: pone $U(\infty)=0$ donde corresponde $U_0$.

### D. El planeta que cae de a poco
[Enunciado](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/exam2/), n.º 5 · [solución](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/exam-2-solutions/), págs. 14–15.
- **Qué pide.** La energía de una órbita circular, cuánta falta para escapar, y qué le hace un roce leve en cada vuelta.
- **Pasos.** Integrar $1/r^2$ → órbita circular da la energía cinética → $E=-GMm/2r$ → trabajo del roce en una vuelta → pasar de $\Delta E$ a $\Delta r$ → dividir por el período.
- **Después de.** D 9.2, 13.9, 14.4.3, 14.7. KK 5.3–5.8 (ejemplos 5.3 y 5.5) y 3.3.
- **¿Alcanza?** Sí. El enunciado olvida la masa $m$ en la lista de datos; la solución lo dice. Lo más rico queda sin comentar: el roce hace que el planeta vaya **más rápido**. Es una buena pregunta para agregar.

### E. El cohete en una nube
[Enunciado](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/final/), n.º 3 · [solución](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/final-exam-solutions/), págs. 10–11.
- **Qué pide.** La ecuación de un cohete frenado por una nube, el empuje para no frenar y qué pasa al quedarse sin combustible.
- **Pasos.** Momento en $t$ y en $t+dt$ → quedarse con lo de primer orden → caso sin aceleración → separar variables con $v^2$ → como extra, contar partículas que rebotan.
- **Después de.** D 12.3 y ejemplo 8.6. KK 4.7–4.10 y 3.5.
- **¿Alcanza?** Sí, los cuatro puntos.

### F. Discos que se pegan
[Enunciado](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/final/), n.º 4 · [solución](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/final-exam-solutions/), págs. 13–14.
- **Qué pide.** Cómo queda moviéndose y girando un par de discos que se tocan de costado y se pegan.
- **Pasos.** Momento → centro de masa del conjunto → momento angular respecto de ese punto, de giro y de traslación → ejes paralelos → energía antes y después.
- **Después de.** D 16.3, 19.8, 20.3 y ejemplo 21.6, que es muy parecido. KK 7.3–7.5, 7.8 y ejemplo 7.14.
- **¿Alcanza?** **No del todo.** El punto (c) está resuelto sólo cuando al final no giran. El caso general falta.

### G. La soga en órbita
[Enunciado](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/2006-final-exam/), n.º 8 · [solución](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/2006-final-exam-solutions/), págs. 25–26.
- **Qué pide.** A qué velocidad gira una soga larga que orbita derecha, dónde tira más, y qué haría falta para un ascensor espacial.
- **Pasos.** Un pedacito de soga → gravedad, tensión y giro → integrar la tensión → los extremos están sueltos → máximo con una derivada → discusión.
- **Después de.** D 8.5.2, 9.2 y ejemplo 9.4. KK ejemplos 3.3 y 3.6, y 3.3. La solución usa la fuerza centrífuga (D 31, KK 9.5), pero se puede hacer sin ella: masa por aceleración hacia el centro.
- **¿Alcanza?** Sí. No pide nada de «lo que gira» como cuerpo rígido: también puede cerrar la fase de fuerzas.

### H. La bola en el tazón
[Enunciado](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/2007-final-exam/), n.º 6 · [solución](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/resources/2007-final-exam-solutions/), págs. 20–22.
- **Qué pide.** El movimiento de una bola que rueda en un tazón, su ritmo y desde dónde empieza a resbalar.
- **Pasos.** Fuerzas en polares → torque → condición de rodar, con $L-R$ y no $L$ → una sola ecuación → ángulo chico → límite del rozamiento.
- **Después de.** D 20.2, 21.3 y 23.2–23.3. KK 7.6–7.9.
- **¿Alcanza?** Sí, y lo hace de dos maneras.
- **Ojo:** el capítulo 1 de King resuelve, por energía, casi los puntos (a) y (b). Dalo **antes** de King 1.3.

---

## De reserva

| Problema | Qué trabaja | Después de | Observación |
|---|---|---|---|
| 2008, examen 1, n.º 2: bloques y polea que acelera | Vínculos y rozamiento | D 8.4–8.5 y 8.7 | Solución con un error: ver abajo |
| 2008, examen 1, n.º 5: un agujero negro que cae en la Tierra | Gravedad adentro de una esfera, movimiento armónico | D 9A y 23.2; KK nota 3.1 y 3.7 | Completa. Lindo para el oscilador |
| 2006, examen 1, n.º 3: saltar justo antes del golpe | Velocidad relativa y momento | D 4.5, 10.7, ejemplo 11.3 | Completa. Corto: 1 h |
| 2006, examen 2, n.º 5: bloque, émbolo y resorte en un tubo curvo | Choque, energía y pérdidas juntos | D 10.7, 13.9, 14.4–14.7 | Completa. Buen reemplazo del escalador |
| 2008, examen 2, n.º 4: cohete sobre una mesa | Cohete con rozamiento | D 8.3 y 12.3 | Completa. Pide $\ln$ |
| 2007, examen 2, n.º 5: cohete que tira su cáscara | Cohete distinto del del libro | D 12.3 | Completa. Compara al final con el cohete común |
| 2008, examen 3, n.º 3: barra que cae girando | Energía, torque, fuerza en el eje | D 16.4, 17.4; KK ej. 7.17 | Completa |
| 2006, examen 2, n.º 4: aro sobre disco | Torque del rozamiento repartido | D 17.4, 19.8 | Completa, salvo un signo. Pide una integral en polares |
| 2007, final, n.º 3: bola de billar | Golpe, giro para atrás | D 19.5, 20.2, ej. 21.5 | Solución con un error: ver abajo |
| 2008, examen 3, n.º 5: moneda que rueda en círculo | Giróscopo | D 22.1–22.2; KK 8.3–8.4 | Completa, difícil |

**Para la Luna que se aleja.** Princeton Ph205 (McDonald), [entrega 6, n.º 2](http://kirkmcd.princeton.edu/examples/ph205set6.pdf), es el mismo tema, resuelto entero en cinco páginas: momento angular total, energía, el día y el mes finales iguales. Le da unos 48 días de hoy. Se leyó el enunciado y el comienzo de la solución. Es más difícil que el nuestro: usa derivadas de una función de dos variables ligadas.

## Los que no daría

| Problema | Por qué |
|---|---|
| 2008, examen 2, n.º 3: bloque sobre una esfera | **Es el ejemplo 14.6 de D.** Ya está resuelto en la lectura |
| 2008, final, n.º 7: fuerza como $r^3$ | El ejemplo 25.3 de D da su punto (a) |
| 2007, final, n.º 7: asteroides, punto (a) | Es el ejemplo 19.4 de D y el 7.7 de KK. El punto (b) sirve solo, es corto |
| 2007, examen 2, n.º 2: bola de bowling | Casi el ejemplo 21.5 de D |
| 2008, final, n.º 6: cuenta en una varilla que gira | Solución equivocada y sistemas que giran |
| 2008, final, n.º 5: cilindro golpeado | Trompo, demasiado para esta etapa |
| 2008, examen 1, n.º 3; examen 2, n.º 2; examen 3, n.º 2 y 4; final, n.º 2 | Cortos: son práctica, no cierre. Bien resueltos, salvo un signo en el examen 3, n.º 2 (b): ver abajo |

## Errores en las soluciones publicadas

Quien se corrige solo tiene que saberlos.

| Dónde | Dice | Va |
|---|---|---|
| 2008, examen 1, n.º 2 (d), primera condición | $F>2M_1g(\mu+1)$ | $F>2M_1(\mu g+a)$. Las otras dos están bien |
| 2008, examen 1, n.º 2 (b), última igualdad | Denominador $M_1+M_2$ | $M_2-M_1$, y sólo en el límite de resbalar |
| 2008, examen 1, n.º 4 (c) | $\mu g^2/r$ | $(\mu g/r)^2$ |
| 2008, examen 3, n.º 2 (b) | Energía $+\tfrac16Mv^2$ | Se **pierde** $\tfrac16Mv^2$: falta el signo |
| 2008, final, n.º 6 (c) | Coriolis sin el 2 | $N=2m\omega\dot r$, el doble de lo que dice. Su propia ecuación del punto (b) lo confirma |
| 2006, examen 2, n.º 4 (a) | Los dos torques con el mismo signo | Son opuestos |
| 2007, final, n.º 3 (c) | $\Delta p/4\mu M^2g$ | $(\Delta p)^2/4\mu M^2g$ |

## Las entregas semanales

Citan problemas de la 1.ª edición de Kleppner, que cambiaron de número, y agregan unos quince propios. **Ninguna tiene solución publicada.** De los propios, los que sirven para hacer sin red: dos trenes y una abeja (entrega 1), puente de vigas (2), pelotas que rebotan apiladas y cadena que cae (4), energía solar de una ciudad (5, es una estimación), pelota que rebota girando (7).

## Qué enseñan estos problemas que hoy no pide la etapa

Plantear con letras, elegir el sistema, revisar un caso límite y juntar dos ideas (momento **y** energía, giro **y** traslación).

## Qué no cubren, y la lista de requisitos lo pide

Números y unidades, potencia, calor y evaporación, medir con incerteza, relatividad. **Ninguno pide un número con unidades**, salvo la parte optativa del agujero negro. Para eso hay que sumar los ejemplos de D 13 o un problema nuestro.

## Fuentes

- [Exámenes de 2008](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/pages/exams/), [exámenes de 2005 a 2007](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/pages/related-resources/) y [entregas](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/pages/assignments/). El examen 3 publicado como de 2008 lleva «2007» en el encabezado.
