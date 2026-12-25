# Georgi, *The Physics of Waves*, y los exámenes de MIT 8.03

Qué quieren decir *abierto* y *trabajado*: [README](README.md). El libro es gratis, en inglés: [PDF en el curso 8.03SC](https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/resources/mit8_03scf16_textbook/).

El hilo de ondas es [King](king-vibrations-and-waves.md). De Georgi se suman cuatro lecturas cortas, y conviene una quinta de página y media: 3.3.3. El resto va en una línea. **La etapa 2 usa otra, la 3.5**, sin Goldstein.

| De las 10 fichas | Cuántas | Cuáles |
|---|---|---|
| Se leyó el texto de la sección que se usa | 6 | 3.3.3, 3.5, 4.1, 5.1–5.2, 7.3, 8.2 |
| Se abrió sólo el índice y los problemas | 4 | 1, 2, 3 y 6 |

**Todo el libro.** Más matemático que King. Trabaja con exponenciales complejas y, desde el 3, con **matrices** (las enseña en 3.2, 9 págs.). Cada capítulo abre con un resumen y cierra con una lista de lo que tenés que poder hacer. Trae problemas, **sin soluciones**. Nombra programas de un disco que no vino.

## Las lecturas

### 3.3.3. Dos osciladores cualesquiera (págs. 75–76, página y media) — *abierto*
Dos masas y resortes **distintos**: da las dos frecuencias en una fórmula, (3.96), y cuánto se mueve cada masa en cada modo. **Trabajado**, en letras. De la fórmula se ve que las dos frecuencias no pueden coincidir mientras haya unión; el libro no lo comenta.
**Lo usa el problema 12**, el de las dos masas distintas: King sólo consta con osciladores iguales. **Da por sabido** escribir dos ecuaciones como matriz y pedir que el determinante sea cero (3.2–3.3.1, 12 págs.); con King 4 se puede llegar a la misma fórmula eliminando una incógnita.

### 3.5. Dos osciladores empujados, con rozamiento (págs. 82–86, 5 págs.) — *abierto*
**Para la etapa 2, lectura 46 y problema 6.**
- Prueba $Z=We^{-i\omega t}$, con $W$ un vector de **amplitudes complejas**, y despeja $W$ con la matriz inversa: (3.131) a (3.133). Vale para cualquier rozamiento proporcional a la velocidad. **Trabajado**.
- Ejemplo: dos péndulos iguales con un resorte, rozamiento parejo y una fuerza doble sobre uno. Invierte la matriz a mano y llega a las amplitudes. **Trabajado**.
- La potencia media que se pierde, con dos picos. **Trabajado**. Se rehízo y está bien.

**De (3.135) a (3.139)** supone que el rozamiento es igual para todos y separa los modos: en el problema 6 eso no vale. Se saltea. **Da por sabido** la matriz inversa de 2×2 (3.2) y un oscilador empujado con complejos (cap. 2). No se le encontraron erratas.
**No da** dos masas distintas con un amortiguador **entre** ellas, que es el caso del rascacielos: sólo el método. Tampoco los dos ritmos donde el rozamiento no importa.

### 4.1. Simetrías (págs. 93–104, 11 págs.) — *abierto*
- Dos péndulos iguales con un resorte: halla los modos **sin resolver ecuaciones**, sólo porque el sistema es igual visto en un espejo. **Trabajado**.
- Latidos: la energía pasa entera de uno a otro (4.1.1, 1 pág.). **Trabajado**.
- Seis hojas de sierra en círculo (4.1.2, 5 págs.). **Trabajado**; se puede saltear.

**Da por sabido:** matrices y la idea de autovector, de 3.2–3.3. Sin eso no se sigue. **Después de** King 4. 4 problemas.
**Sirve** para dos cuerdas iguales. **No** para dos con ritmos distintos: ahí la simetría se rompe.

### 5.1–5.2. Traslación y relación de dispersión (págs. 107–117, 10 págs.) — *abierto*
Una fila infinita de péndulos: cada modo es $e^{ikx}$, y las paredes se agregan al final eligiendo qué $k$ entran. De ahí sale $\omega(k)$, la relación de dispersión. **Trabajado**. Es la mejor explicación de **por qué** aparecen ondas en una fila de osciladores. **Da por sabido** el 4.1 y complejos. **Después de** King 4 y antes o junto con King 5.

### 7.3. La velocidad del sonido (págs. 160–166, 6 págs.) — *abierto*
- $v=\sqrt{\gamma p_0/\rho}$ desde comprimir aire rápido, sin que pase calor: **trabajado**; $\gamma=1{,}40$ lo toma dado. Da 332 m/s.
- Caño cerrado en una punta: condiciones de borde y notas: **trabajado**.
- **La nota de una botella**: como caño daría 332 Hz, que está mal; como masa de aire y resorte, da bien. **Trabajado**, con números.

**Da por sabido** el 7.1 (ondas en un resorte con masa, 4 págs.) y que $pV^\gamma$ es constante. Es más corto y más concreto que Feynman 47. 5 problemas en el capítulo.

### 8.2. Fuerza, potencia e impedancia (págs. 175–180, 5 págs.) — *abierto*
Qué fuerza y qué potencia hacen falta para mandar una onda por una cuerda; $Z=\sqrt{T\rho}$; por qué un amortiguador justo no devuelve nada. **Trabajado**. 8.2.1, con asterisco: impedancia compleja.
La fuerza de costado de una cuerda sobre su apoyo es $T\,\partial y/\partial x$. **Lo usa el problema 13**, donde se unen dos cuerdas. **Después de** King 5.5–5.7. 3 problemas en el capítulo.

## Los otros capítulos que usa 8.03, en una línea

| Capítulo | Qué cubre | ¿King? |
|---|---|---|
| 1. Oscilación armónica (36) | Linealidad, complejos, LC, un oscilador no lineal | 1 y 3.6 |
| 2. Forzadas (16) | Amortiguado, resonancia, ancho y vida media, fase | 2 y 3 |
| 3. Modos normales (40) | Matrices, autovalores, condiciones iniciales | 4, con menos matemática |
| 5.3–5.6 | Cuerda con cuentas, puntas libres, forzar una punta | No consta |
| 6. Fourier (14) | Límite continuo, extremos fijos y libres, pulsar una cuerda | 6 |

Los capítulos 8.3 en adelante son luz, reflexión, señales, dos dimensiones, polarización e interferencia: etapa 7.

---

## Problemas de 8.03 con solución publicada

Las diez entregas y los exámenes verdaderos **no** tienen soluciones. Los exámenes de práctica, sí. El final de práctica 3 es de luz y electromagnetismo: no va en esta etapa, y su solución es un escaneo que no se miró. Están en la página [Download](https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/download/) del curso.

### Dos maneras de empujar un oscilador
Examen de práctica 1, n.º 2. **Tiempo:** 2 h (estimado).
- **Qué pide.** La respuesta de una masa cuando se mueve la punta del amortiguador y cuando se mueve la del resorte.
- **Pasos.** Escribir las fuerzas con la diferencia de posiciones → pasar a complejos → amplitud → máximo → qué pasa muy lento y muy rápido.
- **Después de.** King 1 a 3, con 3.6.
- **Es el problema 11 de la etapa.** En un auto, el suelo mueve las dos puntas a la vez: es la suma de estos dos casos, y el plan lo pregunta.
- **¿Alcanza?** Sí, con dos errores: ver abajo.

### Un pulso chico en una cuerda con una punta libre
Examen de práctica 2, n.º 3. **Tiempo:** 2 h.
- **Qué pide.** Los modos, los coeficientes de Fourier y la forma de la cuerda media vuelta después.
- **Pasos.** Condiciones de borde → modos con $m-\tfrac12$ → integral de Fourier → serie con el tiempo → ver el resultado con pulsos que rebotan.
- **Después de.** King 5 y 6. La punta libre no consta en King: está en Georgi 5.4 y 6.2.2.
- **¿Alcanza?** Sí. Prepara el problema 14, punto 3.

### Un pulso que cruza de una cuerda a otra
Examen de práctica 2, n.º 4. **Tiempo:** 1 a 2 h.
- **Qué pide.** Qué vuelve y qué pasa cuando un triángulo llega a la unión de dos cuerdas, y el dibujo.
- **Pasos.** Dos condiciones en la unión → coeficientes $\tfrac13$ y $\tfrac43$ → rebote en la pared → dibujar.
- **Después de.** King 5.7 y Georgi 8.2.
- **¿Alcanza?** Sí para las cuentas.

### Aire en un caño
Final de práctica 2, n.º 3. **Tiempo:** 1 a 2 h.
- **Qué pide.** Los modos de presión en un caño abierto en una punta y cómo evoluciona un escalón de presión.
- **Después de.** King 6 y Georgi 7.3.
- **¿Alcanza?** Sí. Es el único de sonido.

**De reserva:** final de práctica 1, n.º 2, dos masas distintas unidas por una banda tensa. Completo. Las dos tienen igual frecuencia propia. Es la primera parte del problema 12 de la etapa.

### Errores en esas soluciones

| Dónde | Dice | Va |
|---|---|---|
| Práctica 1, n.º 1 (e) | $E=\left[(1-\alpha)Mg\right]^2/k$ | Dividido por $2k$: es la suma de los dos renglones de arriba |
| Práctica 1, n.º 2 (c) | $\omega_d=\sqrt{\omega_0^2-\Gamma/2}$ | $\sqrt{\omega_0^2-\Gamma^2/2}$ |
| Práctica 1, n.º 2 (d) | La amplitud tiende a $\omega_0^2s_0$ | A $s_0$: muy lento, la masa sigue a la punta |

---

## Qué aporta a la etapa 1

Dos osciladores distintos unidos, usar la simetría para hallar modos, por qué una fila de osciladores da ondas, la nota de una botella y la fuerza de una cuerda sobre su apoyo.

## Qué no enseña, y la lista de requisitos lo pide

La lista es de mecánica: Georgi no la toca. De los problemas de oscilaciones y ondas de la etapa, no da:
- **Problema 10, el reloj**: período con amplitud. Está en [Dourmashkin 24A](dourmashkin-classical-mechanics.md). El empujón fuera de tiempo, en ninguno: lo da el enunciado.
- **Problema 14, la octava**: la cuerda rígida. El enunciado da la ecuación; Georgi 5.2 enseña qué hacer con ella.

**De la etapa 2,** el problema 6 pide además comparar dos ritmos y elegir el resorte que iguala los picos. Nadie lo enseña: lo dan la pista 3 y la solución.

## Fuentes

- [Lecturas por clase de 8.03SC](https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/pages/resource-index/): qué capítulo va con cada clase.
