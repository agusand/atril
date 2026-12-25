# Problemas de MIT 8.223 y Princeton Ph205

Qué quiere decir *abierto*: [README](README.md). En inglés, gratis, con solución publicada. Van **al lado** de los cierres de la etapa 2, no en su lugar.

| Qué se miró | Cuántos |
|---|---|
| Recomendados: enunciado y solución vistos como imagen, y la cuenta rehecha | 6 |
| De paso, el n.º 17 de 8.223 | 1 |
| Los demás de las hojas 2 y 4 de 8.223 y de las hojas 5, 9 y 10 de Ph205 | Sólo el enunciado, por arriba. Lo que se dice de ellos sale de los informes de la etapa |

**Cómo se controló.** Una IA rehízo las cuentas. Ninguna persona las revisó. **Se responden con letras.** «Tiempo» es una estimación nuestra; nadie lo midió. Las hojas de Ph205 son de Kirk McDonald, para uso personal: se enlazan, no se copian.

---

## Los seis, en orden

| Después de | Problema | Fase | Tiempo |
|---|---|---|---|
| Lectura 6 | [8.223 n.º 16, el regulador de bolas](#8223-nº-16-el-regulador-de-bolas) | 1 | 1 a 2 h |
| Lectura 38 | [Ph205, hoja 9, n.º 3(a), la moneda](#ph205-hoja-9-nº-3a-la-moneda-que-se-bambolea) | 5 | 1 h |
| Problema 5 | [Ph205, hoja 10, n.º 5, la raqueta](#ph205-hoja-10-nº-5-la-raqueta) | 5 | 2 h |
| Lectura 43 | [Ph205, hoja 5, n.º 3, el cono](#ph205-hoja-5-nº-3-una-partícula-en-un-cono) | 6 | 1 a 2 h |
| Lecturas 48 y 55 | [8.223 n.º 39, el carretel](#8223-nº-39-un-hilo-que-se-enrolla) | 7 y 8 | 2 h |
| Lectura 55 | [8.223 n.º 38 (b) y (c)](#8223-nº-38-b-y-c-un-cambio-raro) | 8 | 1 h |

### 8.223 n.º 16, el regulador de bolas
[Hoja 2](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/resources/mit8_223iap17_pset2/) · [solución](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/resources/mit8_223_iap17_pset2_sol_pdf/), págs. 4 y 5.
- **Qué pide.** El lagrangiano y la ecuación del regulador, con el giro fijado desde afuera.
- **Pasos.** Un solo ángulo → posiciones → velocidades → $L$ → ecuación.
- **Qué da.** Es el aparato de la etapa 1, sin nombrar la fuerza de una varilla. Y es un vínculo que depende del tiempo, como la grúa.
- **Errores:** ninguno.

### Ph205, hoja 9, n.º 3(a), la moneda que se bambolea
[Hoja 9](https://kirkmcd.princeton.edu/examples/ph205set9.pdf), pág. 4 del archivo; solución, pág. 16.
- **Qué pide.** Cuánto tiene que girar una moneda sobre sí misma para que, aunque se bambolee, no se dé vuelta.
- **Pasos.** Momentos de un disco → dirección de $\mathbf L$ → el eje dibuja un cono alrededor de $\mathbf L$ → ángulo menor que 45° → $\omega_3>\omega_1/2$.
- **Errores:** ninguno.

### Ph205, hoja 10, n.º 5, la raqueta
[Hoja 10](https://kirkmcd.princeton.edu/examples/ph205set10.pdf), págs. 9 y 10; solución, págs. 27 y 28.
- **Qué pide.** El movimiento exacto que va de un eje intermedio a su opuesto.
- **Pasos.** Energía y momento angular → dos velocidades en función de la tercera → ecuación de Euler → tangente hiperbólica.
- **Qué da.** El tiempo del vuelco, que el problema 5 sólo estima. Dice por qué la media vuelta tarda más cuanto mejor tirás. **El enunciado ya muestra el resultado.**
- **Errores:** dos subíndices en el medio, ver abajo.

### Ph205, hoja 5, n.º 3, una partícula en un cono
[Hoja 5](https://kirkmcd.princeton.edu/examples/ph205set5.pdf), pág. 4; solución, págs. 16 y 17.
- **Qué pide.** El círculo de equilibrio, su ritmo y el de las oscilaciones chicas. Y el dibujo para dos conos.
- **Pasos.** Potencial efectivo → mínimo → derivada segunda → $\omega=\sqrt3\,\Omega\operatorname{sen}\alpha$ → cuándo se cierra.
- **Qué da.** Práctica del punto 5 del problema 9, con masa constante: $r$ se mide **a lo largo** del cono. Ahí está la diferencia con el tazón.
- **Errores:** ninguno.

### 8.223 n.º 39, un hilo que se enrolla
[Hoja 4](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/resources/mit8_223iap17_pset4/), pág. 2 · solución, en la página [Download](https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/download/), hoja 4, págs. 8 y 9.
- **Qué pide.** (a) y (b): el lagrangiano, $H$ y el movimiento de una masa cuyo hilo se enrolla en un carretel. (c): la constante que hace canónico un cambio.
- **Pasos.** Vínculo → $L=ms^2\dot s^2/2R^2$ → $H=R^2p^2/2ms^2$ → $p/s$ constante → corchete igual a 1 → la constante es 2.
- **Qué da.** Un $H$ donde el momento no es masa por velocidad, antes del espejismo; y un ejemplo de «decidir si un cambio es canónico». **(a) y (b) después de la 48; (c), después de la 55.**
- **Errores:** ninguno.

### 8.223 n.º 38 (b) y (c), un cambio raro
La misma hoja; solución, pág. 7.
- **Qué pide.** Mostrar que $Q=\ln(\operatorname{sen}p/q)$, $P=q\cot p$ es canónico, y hallar su función generatriz.
- **Qué da.** El ejemplo que no tiene Stewart 4.2.
- **Errores:** ninguno. **Pero usa el corchete con el signo contrario** al de Stewart y Tong: ahí $[p,q]=1$.

## Los errores

| Dónde | Dice | Va |
|---|---|---|
| Ph205, hoja 10, (78), segundo término | $I_2^2I_2\omega_2^2$ | $I_2^2I_3\omega_2^2$ |
| Ph205, hoja 10, (79), a la izquierda | $I_3-I_2$ | $I_3-I_1$. Desde (80) está bien |
| 8.223 n.º 17, la braquistócrona, integral de $x$ | $\dfrac{h-z}{a+z}$ | Falta la raíz cuadrada. La curva final está bien |

## Los que no van

- **8.223 n.º 22,** el asteroide: da la respuesta del punto 3 del problema 3. Sólo para controlar después.
- **8.223 n.º 15,** péndulo bajo un trineo **libre**: buen contraste con la grúa, que no lo es. Su solución se leyó en parte y no se le encontraron errores.
- **8.223 n.º 30 y 31,** la matriz de un oscilador, y **n.º 35 y 36,** Kepler: los descarta el informe de las fases 6 a 9. En la 35 le falta un cuadrado a un seno. No se revisó acá.
- **Ph205, hoja 3, n.º 4(a):** la misma cadena que Cline 5.8. **Hoja 8, n.º 1:** el ejemplo 10.1 de Cline llevado al final, con un error en una amplitud, según el informe.

## Qué piden los cierres y estos problemas no cubren

- **Números con unidades.** No piden ninguno.
- **Repetir un paso lineal** (problema 8), **las amplitudes de dos masas** con rozamiento (6) y **medir áreas** (9).
- **El eje y el lado de un giro** (4), y la luz que se dobla de a poco (7).
- **Una entrega con ejercicios de fase 4** está en 8.09, la 3: el n.º 1 deduce el ángulo de un giro y da la traza. **Sin solución publicada.**
