# Stewart, notas de MIT 8.09 (*Classical Mechanics III*)

Qué quieren decir *abierto* y *trabajado*: [README](README.md). Notas del curso de 2014, editadas en 2016, gratis, en inglés: [página del curso](https://ocw.mit.edu/courses/8-09-classical-mechanics-iii-fall-2014/pages/lecture-notes/). La página del PDF es la del texto más 3.

**Se leyó, como imagen:** 2.1 y 2.2 hasta (2.24), y el capítulo 4 entero. *Abierto*. Del resto, sólo el índice.

**Todo el texto.** Preciso y seco. Es para alguien que ya hizo mecánica analítica: los capítulos 1 y 4 empiezan recordando el curso anterior, 8.223. Casi sin números. No trae ejercicios adentro; las [entregas del curso](https://ocw.mit.edu/courses/8-09-classical-mechanics-iii-fall-2014/pages/assignments/) están publicadas **sin soluciones**.

---

### 2.1. Coordenadas de un cuerpo rígido (págs. 29–33)
- Seis números fijan un cuerpo: **trabajado**. Ángulos de Euler, con tres dibujos y sus matrices: **trabajado**.
- $U^{\mathsf T}U=1$, el determinante $\pm1$ y por qué $-1$ no es un giro: **trabajado**.
- **Teorema de Euler:** todo giro tiene un eje, $U\mathbf r=\mathbf r$; los otros dos autovalores son $e^{\pm i\Phi}$. **Trabajado**.

**No dice** hacia qué lado es el giro. **Tampoco la traza**: está en el enunciado de la [entrega 3](https://ocw.mit.edu/courses/8-09-classical-mechanics-iii-fall-2014/resources/mit8_09f14_pset3/), n.º 1, $\operatorname{tr}U=1+2\cos\Phi$, dada sin prueba. Ese ejercicio la deduce en tres pasos y sirve para el problema 4.
**Da por sabido:** autovalores, complejos y matriz conjugada. **Ojo:** sus matrices giran los **ejes**, no el vector.

### 4.1. Funciones generatrices (págs. 60–65) — *no la pide el plan*
Las cuatro clases en una tabla, y tres ejemplos: dos cambios inventados y el oscilador. **Trabajado**. Más ordenado que Cline 15.3. Prueba que un cambio **es** canónico hallando su función.

### 4.2. Corchetes y condición simpléctica (págs. 66–69)
Un cambio es canónico si, y sólo si, conserva los corchetes, o su matriz cumple $MJM^{\mathsf T}=J$. **Trabajado**, para cambios que no dependen del tiempo. De ahí, el volumen no cambia. **Sin ningún ejemplo.** No dice que con una sola pareja la condición es $\det M=1$.

### 4.3. Conservación (págs. 69–72)
- $\dot u=\{u,H\}$: **trabajado**.
- Cada cantidad **genera** un movimiento: $p$, correrse; $L_z$, girar; $H$, dejar pasar el tiempo. **Trabajado**.
- Lo que hace un sistema en un rato largo es canónico, porque es una cadena de pasos chicos: **contado**. Es la razón que pide el punto 1 del problema 8.

### 4.4. Hamilton–Jacobi (págs. 73–79) — *no la pide el plan*
La ecuación, el oscilador completo y **cuándo se separa**: si una coordenada no aparece, siempre. **Trabajado**. Respalda «decidir si un problema se separa» mejor que Cline.

### 4.5. El problema de Kepler (págs. 79–83)
Con un potencial $V(r)$ **cualquiera**, en el plano y en el espacio. **Trabajado**. De (4.162) sale el giro como derivada respecto de $l$: es lo que usa el problema 9.

### 4.6. Acción-ángulo (págs. 83–91) — *la piden las lecturas 63 y 64, hasta Kepler*

| Parte | Págs. | Qué enseña |
|---|---|---|
| Hasta (4.179) | 83–85 | Ir y venir, o dar vueltas. $J=\oint p\,dq$ y $\nu=\partial H/\partial J$: **trabajado** |
| El péndulo | 85–86 | La frecuencia, desde tres **gráficos**: $J$, su derivada y la inversa. **Contado**. Es lo que hace el problema 9 con números |
| Oscilador | 86–87 | $\nu=\Omega/2\pi$: **trabajado** |
| Varias variables | 87–88 | Dos resortes repiten sólo si $\nu_1/\nu_2$ es una fracción: **contado**, una línea |
| Kepler | 88–91 | Las tres frecuencias iguales. **Trabajado**; una integral la da hecha. Se puede saltear |

## Erratas y letras

| Dónde | Dice | Va |
|---|---|---|
| (4.13), primera igualdad | $p_i=\partial F_1/\partial Q_i$ | $\partial F_1/\partial q_i$. La tabla de la pág. 64 está bien |
| (4.32) | $\partial f_i/\partial q_j$ | $\partial f_j/\partial q_i$ |
| (4.68) | $M^{\mathsf T}JM$ | $MJM^{\mathsf T}$. No cambia la conclusión: son equivalentes |
| Después de (4.199), $W_r$ | Sin el signo de integral | Lleva $\int$ |
| (4.213), paso del medio | $4\pi^2k^2(\dots)^{-3}$ | Falta la masa: $4\pi^2k^2m$. El resultado final está bien |

- **El área va sin dividir por $2\pi$**: la derivada da $\nu$, las vueltas por segundo.
- **$\omega$ es el ángulo**, no la frecuencia. Lo avisa después de (4.174). La frecuencia es $\nu$.
- $k>0$ cuando atrae, al revés que Cline.

## Qué piden los cierres y Stewart no sostiene

- **Problema 4:** hacia qué lado es el giro, y girar un vector alrededor de un eje inclinado.
- **Problema 8:** un ejemplo con una matriz de números y qué pasa al repetirla. El primero está en [MIT 8.223 n.º 38 y 39](mit-8-223-princeton-ph205-problems.md) y en Tong 4.5.1. El segundo, en ningún lado.
- **Problema 9:** derivar un área con medidas de cada lado. El péndulo lo hace con gráficos, sin números.
