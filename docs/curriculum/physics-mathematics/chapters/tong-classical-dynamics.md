# Tong, *Classical Dynamics*

Qué quieren decir *abierto* y *trabajado*: [README](README.md). Notas de Cambridge, gratis, en inglés: [página del curso](https://davidtong.org/teaching/classical-dynamics/). La página del PDF es la del texto más 6.

**Se leyó, como imagen:** todo lo que pide la etapa 2, unas 25 páginas. *Abierto*. Del resto, sólo el índice.

**Todo el texto.** Corto, claro y con humor. Supone un curso anterior de mecánica. Desde 2.2, un índice repetido **se suma** sin avisar en cada renglón. Trae pocas cuentas con números y **ningún ejercicio** en el PDF; hay cuatro hojas de problemas aparte, en la misma página, sin soluciones a la vista. No se leyeron.

---

| Lectura | Sección | Págs. | Qué enseña | Profundidad |
|---|---|---|---|---|
| 11 | 2.1 | 10–12 | De la acción a las ecuaciones de Lagrange, con varias coordenadas. Dice que el camino verdadero **nunca** es un máximo: es un mínimo o una silla | **trabajado**; lo último, **contado** |
| 40 | 3.6.4 | 72–74 | La precesión de los equinoccios. No la calcula: hace un chiste con los signos del zodíaco y da el valor real, 25 700 años | **contado** |
| 50 | 4.1.5 | 87–88 | El principio con posiciones y momentos por separado. Sólo las posiciones quedan fijas en las puntas | **trabajado** |
| 59 | 4.2 | 88–90 | El volumen no cambia: el determinante de un paso chico es $1+O(dt^2)$. Primero con una pareja, después con todas | **trabajado** |
| 59 | 4.2.1 | 90–91 | La ecuación de Liouville. Achicar una dirección agranda la otra. Con rozamiento no vale, y a un haz de verdad se lo puede enfriar | **trabajado** la ecuación; **contado** lo demás |
| 56 | 4.3 | 93–95 | Corchetes, sus reglas y $\dot f=\{f,H\}$. La identidad de Jacobi queda sin probar | **trabajado** |
| 57 | 4.3.1, primera parte | 95 | $\{L_1,L_2\}=L_3$ | **trabajado** |
| 58 | 4.3.1, segunda parte | 96 | El vector de Runge–Lenz: da los corchetes y no los deduce. Nombra la simetría escondida | **contado** |
| 64 | 4.5.2 | 107–108 | Qué es un sistema integrable, y los toros | **contado** |
| 63 | 4.5.3 | 108–111 | El área dividida por $2\pi$ da $\omega$, con la prueba. Explica por qué se puede derivar aunque los extremos se corran | **trabajado** |
| 65 | 4.5.4 | 111–112 | Kepler: $E$ depende de la **suma** de las dos áreas, y por eso las dos frecuencias son iguales. La integral difícil la da hecha | **trabajado** |
| 51 | 4.7, hasta (4.185) | 121–122 | $\partial W/\partial q=p$ y $\partial W/\partial T=-H$, moviendo la llegada | **trabajado** |

**4.5.1** (págs. 105–107, dos páginas). La pide la lectura 55, después de Stewart 4.2. Comprueba de **dos maneras** que un cambio es canónico: con el corchete y con la matriz. Es el ejemplo que le falta a Stewart 4.2 para «decidir si un cambio de coordenadas y momentos conserva la forma de las ecuaciones».

**Da por sabido:** el potencial magnético en 4.1.3 y 4.3.2, que no se piden.

## Erratas y letras

| Dónde | Dice | Va |
|---|---|---|
| 3.6.4 | El eje de la Tierra a 23,5° **del plano** de la órbita | De la **perpendicular** al plano |
| (4.35) | $\dot p_q=\partial H/\partial q$ | Falta un menos. Da cero igual |
| 4.5.3 | «El período $\omega$» | La frecuencia |
| 4.5.4 | Las órbitas cerradas son exclusivas de $1/r$ | El resorte también las cierra todas |
| 4.5.4 | La variable angular es el ángulo $\phi$ | Sólo en un círculo. En una elipse, $\phi$ no avanza parejo. Las frecuencias están bien |
| 4.7 | Llama $W$ a la acción | Es la $S$ de Cline, Stewart y Goldstein. La $W$ de ellos es acá $W^0$ |

El corchete tiene el mismo signo que en Stewart: $\{q,p\}=1$.

## Qué piden los cierres y Tong no sostiene

- **Problema 8:** que la matriz de un paso con una sola pareja es canónica cuando su determinante vale 1. Se ve en (4.47), pero no lo dice. Repetir un paso: nada.
- **Problema 9, punto 3:** la prueba de 4.5.3 usa $p=m\dot q$. Acá la masa depende de $r$: hay que rehacerla o usar $\dot\theta=\partial H/\partial I$, que vale igual.
- **Problema 9, punto 4:** cuándo se cierra una órbita con dos frecuencias. Sólo da el caso de Kepler.
- **Problema 2, punto 5:** no enseña a decidir si una curva es mínimo.
