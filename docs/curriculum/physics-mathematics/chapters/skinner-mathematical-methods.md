# Skinner, *Mathematical Methods*

Qué quieren decir *abierto* y *trabajado*: [README](README.md). Notas de Cambridge, gratis, en inglés: [PDF](https://www.damtp.cam.ac.uk/user/dbs26/1BMethods/All.pdf). La página del PDF es la del texto más 5.

**Qué se leyó, y cómo.** *Abierto*, unas 80 páginas:
- **Como imagen,** lo que pide el plan, y además 1.6 (págs. 16–17), 1.7 (17–18), 3.3.3 (42–44), 3.3.4 (44), 7.4 (91–93) y 4.5 (59).
- **Sólo en texto,** donde las fórmulas salen desarmadas: el comienzo de 4.5 (58) y 5.5 (72–73). Sus resultados se rehicieron.
- **No se leyó** el final de 1.7 (19) ni la última página de 10.4 (142). De la 14, el final de 1.4.3, y de 8.5, sólo el comienzo.

**Todo el texto.** Rápido, exacto y con historias. Demuestra lo que puede y avisa lo que no. Pocos ejemplos, casi siempre con letras. Las hojas de problemas que cita no están en el PDF.

**Da por sabido:** complejos, álgebra lineal, y su propio capítulo 2 (operadores autoadjuntos y Sturm–Liouville), que **el plan no pide**. Aparece en 3.3.1, 4.2 y 7.4. Simmons § 43 lleva ese título, **pero no se leyó**: que alcance no consta. Lo que 3.3.1 necesita, la ortogonalidad, lo prueba ahí mismo sin esa teoría.

---

| Fase | Sección | Págs. | Qué enseña | Profundidad |
|---|---|---|---|---|
| 3 | 1.3 | 4–6 | Series con exponenciales; extender como par o impar | **trabajado** |
| 3 | 1.4 | 7–13 | El promedio en un salto; onda cuadrada; derivar e integrar término a término; **los coeficientes caen según la suavidad** | **trabajado** |
| 3 | 1.6, 1.7 | 16–19 | El exceso junto al salto, 18 %, **contado**; Parseval, con la onda sierra de ejemplo, **trabajado**. La prueba cuidadosa termina en la 19, no leída | La 1.7 está en la lectura 19. **La 1.6, después del problema 3:** cuenta parte |
| 4 | 3.3, 3.3.1 | 36–41 | Laplaciano en esféricas; Legendre desde una serie, con ortogonalidad | **trabajado** |
| 4 | 3.3.3, 3.3.4 | 42–44 | La solución general $A_\ell r^\ell+B_\ell r^{-\ell-1}$; el desarrollo de $1/\lvert\mathbf r-\mathbf r'\rvert$ | **trabajado**. 3.3.4 desarrolla sólo una carga **más lejos** del centro que el punto; el problema 4 usa el otro caso |
| 9 | 4.1 | 50–52 | La campana que se ensancha, por cambio de escala | **trabajado** |
| — | 4.2 | 53–55 | El calor alisa | **trabajado**, muy abstracto. El plan ya no la pide |
| 9 | 4.2.1 | 55 | El cable de 1858 y $T\sim L^2$ | **contado**. Cuenta el problema 9 |
| 9 | 4.5 | 58–59 | Un borde que **oscila**: cada frecuencia penetra $e^{-x\sqrt{\omega/2K}}$, y las rápidas mueren antes | **trabajado**. Es el punto 4 del problema 9, en un suelo sin fin |
| 7 | 5.5 | 72–73 | Una onda llega a la **unión de dos cuerdas**: cuánto vuelve, cuánto sigue, y con qué signo | **trabajado**. Es la cuenta de los ecos del problema 7 |
| 9 | 6.1, 6.2 | 75–82 | La delta como regla sobre funciones; la derivada de un salto | **trabajado**. No la une con la carga en una superficie |
| 9 | 7.1 a 7.3 | 85–91 | Función de Green; una cuerda con un peso | **trabajado**. 7.2 es lo más claro del capítulo |
| 9 | 7.5 | 93–94 | Lo mismo en el tiempo: el efecto viene después | **trabajado** |
| 9 | 8.1, 8.2 | 96–100 | Transformada, convolución, inversión, Parseval | **trabajado** |
| 9 | 8.3, 8.4 | 100–108 | La transformada de la delta; sistemas lineales, con el oscilador amortiguado | **trabajado**. 8.3, por arriba |
| — | 9.2.1, el ejemplo | 121 | $b^2-ac$ separa los tres tipos | **trabajado**. El plan ya no lo pide |
| 9 | 10.1 | 126–128 | El calor por Fourier. **Llega a todos lados enseguida** | **trabajado** |
| 9 | 10.3 | 133–137 | La fuente puntual y Green con borde | **trabajado** |
| 9 | 10.4 | 137–142 | Imágenes: signo contrario si el borde vale cero, **igual si no deja pasar** (la chimenea). Dos bordes: infinitas imágenes, **contado** | **trabajado** |

**La simetría** entre donde golpeás y donde mirás, que «Qué buscar» pide en 7.2, está dicha en **7.4**, que se saltea. En 7.2 se ve en la fórmula (7.31), sin comentario.

## Erratas

| Dónde | Dice | Va |
|---|---|---|
| (1.17) | $e^{in\theta}$ en la suma sobre $k$ | $e^{ik\theta}$ |
| (1.31) | $(\theta-\pi)\hat f_0$ | $(\theta+\pi)\hat f_0$ |
| (1.35) | Un $\tfrac1{2\pi}$ en cada suma | Sobra |
| Pág. 18, la energía cinética de la cuerda | La tensión delante de la integral | La masa por metro |
| Pág. 38 | $\lambda=(2\pi n)^2$ en $[-1,1]$ | $(\pi n)^2$ |
| (3.39) a (3.41) | Signos que no cierran | El resultado, (3.42), está bien |
| Pág. 44, $F_\ell$ | Integral de $-\pi$ a $\pi$ | De 0 a $\pi$ |
| (3.51), pág. 44 | Vale «en cualquier lugar» | Sólo si $r<1$. Más lejos, $\sum r^{-\ell-1}P_\ell(\cos\theta)$ |
| Pág. 52 | En un punto fijo, el calor «se va a cero exponencialmente» | Como $1/\sqrt t$ |
| Pág. 59, el atraso | $(\omega/K)^{1/2}x$ | $(\omega/2K)^{1/2}x$, como en (4.35) |
| (6.22) | $1+2\pi\sum\delta(x-n\pi)$ | $1-2\pi\sum\delta\big(x-(2n+1)\pi\big)$. En (6.21), los mismos lugares |
| (7.10) | El salto, con el signo cambiado | (7.11) está bien |
| Después de (7.20) | «El segundo» y «el primero» | Al revés |
| (7.30), segundo renglón | $C(\xi)(1-x)$ | $C(\xi)(x-L)$ |
| (8.1) | $\tfrac1{2L}$ delante de la suma | Sobra: ya está en (8.2) |
| (8.18), primera integral | $dx$ | $dk$ |
| (8.27), en el medio | $\tfrac1{2\pi}$ | Sobra |
| (8.43) | $\mathcal F[e^{-i\ell x}]=2\pi\delta(k-\ell)$ | $e^{+i\ell x}$ |
| Pág. 105, $\tilde R(\omega)$ | $e^{i\omega t}$ | $e^{-i\omega t}$ |
| (10.44), una dimensión | $\lvert x-y\rvert$ | $\tfrac12\lvert x-y\rvert$ |
| Pág. 138 | $\nabla^2G_3=-\delta$ | $+\delta$, como lo definió en (10.39) |
| (10.68) | Divide por $(4\pi D(t-\tau))^{3/2}$ | Ya estaba adentro de $S_3$ |
| Pág. 141, la chimenea | $\phi=0$ en el suelo | $\partial\phi/\partial z=0$ |

**La que más confunde** es (7.10): quien arme una función de Green con ella tendrá el signo al revés. Una IA rehízo las cuentas; ninguna persona las revisó.

## Qué piden los cierres y Skinner no sostiene

- **3, punto 3:** dónde está la primera raya y cuánto mide. 1.6 dice el 18 % sin deducirlo. Lo dan las pistas.
- **3, punto 5:** ocho puntos, ocho **cosenos**. 8.5 lo hace con exponenciales, y el plan la deja «para quien va a programar».
- **4:** el borde que no deja pasar corriente. 3.3.3 fija el valor, no la derivada: hay que cambiar un paso. Y la fuente adentro: hay que rehacer 3.3.4.
- **7:** 5.5 es una cuerda. Pasar a voltaje y corriente queda a cargo de quien resuelve. **Una resistencia en el medio**, en ningún lado.
- **9:** una punta cerrada **y** otra en cero, a la vez. 10.4 da cada una; las dos juntas, sólo contado. Y 4.5 no tiene la otra punta.
- **1, 2, 5, 6 y 8:** no son suyos.
