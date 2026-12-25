# Revisión de las siete ramas (IA, no una persona experta)

## Veredicto

**Las siete se pueden usar.** R3, R6 y R7 casi como están. En R1, R2, R4 y R5 hay que corregir la entrada de alguna fase, porque el texto pide algo que esa entrada no da.

| Pedido | Ramas |
|---|---|
| S15, orden | Cumple con las filas 1 a 5 |
| S16, problemas | Cambia 1 de 40, y a otro se le suma una pregunta |
| S19 y S20, libros | Cumplen, sin comprar nada |
| S24, «lo que tenés que saber» | Cambian 2: **los dos adelantan su problema** |

## ¿Se puede entrar a cada rama desde donde dice?

| Rama | Dice | ¿Es cierto? | Qué poner |
|---|---|---|---|
| R1 | Final de la 14; la última lectura, la 17 | **Sí** | — |
| R2 | Final de la 10 | **Menos la fase 3 y la lectura 1** | La fase 3 escribe la ecuación de Fokker y Planck (Steck 5.8.6), que es de la **12**. La lectura 1 supone correlaciones de un ruido, también de la 12. Las demás fases, desde la 10. |
| R3 | Final de la 14; las fases 4 y 6, la 12 | **La 6, a medias** | Su lectura 33 y su repaso usan la 14. Poner la **14**. La 4, sí desde la 12. |
| R4 | Según la fase | **Falta algo en tres** | Ver las filas 2 a 4 de abajo. La 5 termina en Navier y Stokes: conviene la **12**. |
| R5 | Final de la 8 | **Sólo las fases 3 y 5** | La 1, la 2 y la 4 siguen los capítulos 7 a 10 de Blandford y Thorne. Ellos piden sus 7.2, 7.3 y 6.4, que se leen en la **12**. |
| R6 | Final de la 16; la fase 6, la 20 | **Sí** | — |
| R7 | Final de la 18; ayuda la 19 | **Sí** | El repaso manda a Tong, *Estándar*, 2.3.2, que pasó a optativa: alcanza con la 2.3.1. |

## ¿R2 sostiene sola el problema de los cúbits?

**Sí.** El artículo de Google, que R2 lee, trae todo lo que hace falta: cómo baja el error al agrandar el código, cuántos cúbits pide cada tamaño y el piso de errores que llegan juntos.

Tres cosas para que quede mejor:

1. **Sumar Preskill 7.18.4 a 7.18.6 a la lectura 33.** Hoy se corta en la 7.18.3, justo antes del umbral y del costo en cúbits.
2. **Traer la pregunta de D7:** ¿qué conviene más, el doble de cúbits o que fallen la mitad? Con la fórmula del artículo, para llegar a $10^{-10}$ hacen falta unos 5 200. Si fallan la mitad, unos **1 460**. Es la mejor parte.
3. **Corregir la primera frase de la rama:** «una máquina que se equivoca todo el tiempo y calcula bien». Lo que se demostró fue **guardar** un dato, no calcular con él.

## Qué corregir, por importancia

Todo está abierto en el texto, salvo lo que sale de comparar los planes.

| # | Lectura | Qué está mal | Qué hacer |
|---|---|---|---|
| 1 | R2, 13 (Steck 5.8.6 a 5.8.8) | Además de Fokker y Planck, usa fórmulas de las secciones 5.8.1 a 5.8.5, que no se piden. | Sumarlas por arriba. Quien no llegue, se queda con la cuenta de la 12: frenar y sacudir. |
| 2 | R4, 23 (Robbin y Salamon 6.1.2) | El teorema se enuncia con «desarrollos», que están en la 3.5. | Sumar la 3.5.1 a la 3.5.4: rodar una superficie sobre otra. |
| 3 | R4, 1 (Goodman 6.1) | Da por vistos los enteros, los restos, los polinomios y los anillos del capítulo 1. La etapa 10 los salteó. | Agregar antes Goodman 1.6 a 1.9 y 1.11. |
| 4 | R4, 13 y 14 (Goodman 10) | La 10.6 usa un resultado de la 10.4, no pedida. | Sumar la 10.4, el enunciado. |
| 5 | R5, fases 1, 2 y 4 | Ver la entrada. La 4 usa además la 7.7.1, que está en la fase 1. | Una lectura 0: Blandford–Thorne 7.2 y 7.3, y 6.4 para la fase 2. Decir que la 4 pide la lectura 6. |
| 6 | R4, 25 | La geometría hiperbólica de la etapa 15 pasó a optativa. | Mandar a Hitchin, *Superficies*, 5.1 a 5.4, si hace falta. |
| 7 | R1, R2, R6 y R7 contra D7 | Las mismas secciones se leen dos veces, sin aviso: R1, 31; R2, 35 y 36; R6, 34 y 35; R7, 38, 39 y 41. | Una línea en cada una: «si ya la leíste en D7, repasala». |

**Dudas de las notas que se resuelven:**
- Tong, *Gauge*, 7.5.6 usa sólo el diccionario de la 7.5.3.
- Srednicki 94 pide su sección 83. La reemplaza la simetría quiral de la etapa 18.

## Problemas

Los tamaños (5 a 8 lecturas) y los nombres están bien. Los que no nombro se sostienen, con los datos que ya piden las notas.

| Problema | Qué cambiar |
|---|---|
| **R7-6, el pico** | Es casi el mismo de D7, fase 1: un exceso en un gráfico con muchas columnas. Dejar eso en D7. Acá, preguntar lo propio de la rama: **si el fondo calculado se mueve un poco, ¿sigue habiendo pico?** |
| **R2-6, los cúbits** | Sumar la pregunta de D7, como dije arriba. |

**Comprobaciones que dieron bien:** los números marcados en las notas para R2-6, R3-4, R5-2, R5-3, R7-1, R7-3, R7-5 y R7-6. En R2-3, el túnel da unas $3\times10^{-8}$ veces el peso. En R6-2, mi cuenta da 0,24 masas solares y la nota dice 0,15: depende del radio que se use. Dar el radio.

## Lo que tenés que saber al terminar

| Dónde | Qué falla | Propuesta |
|---|---|---|
| R3, fase 4, punto 3 | «Por qué puede extinguirse aunque en promedio crezca» **es la respuesta** del brote. | Decir qué hay que calcular para saber cuánto dura una población, y por qué no alcanza con el promedio. |
| R4, fase 5, punto 5 | «Qué lo impide en un borde con esquinas» **es la respuesta** del tambor. | Decir de qué depende cuán suave termina siendo una solución. |

**Lo firme, el modelo y lo abierto** están bien separados en las siete. La única frase que promete de más es la de R2.

## Lo que no pude comprobar

- **No los abrí:** Kardar y Mirny, Arovas fuera del equilibrio, Baumann avanzado, Pols y Verbunt, la guía de LIGO, Reall 7, Likharev, Fitzpatrick 8, las revisiones y los artículos con fecha. De R3 y R6 miré casi sólo el plan.
- **Lo que sí abrí, por partes:** Steck, Preskill 7, Google, Goodman, Robbin y Salamon, Blandford y Thorne 7 a 10, Tong y Srednicki. Miré de qué dependen, no cada página.
- **Rubakov** sigue sin índice a la vista: no lo recomendaría en papel hasta verlo.


## El programa entero, de una mirada

**Lo que ninguna parte da:**
- **Calcular con una computadora.** `coverage.md` lo da por incluido como hilo H1, pero ningún plan lo pide: sólo hay consejos sueltos en la 4, la 14 y la 16. Es el hueco más grande.
- **Medir.** La 5 enseña a leer datos, pero falta un texto de errores, y no hay laboratorio. Los documentos lo admiten.
- **Que la fuerza débil rompe el espejo, contado como descubrimiento.** Las notas de la 18 dicen que no tiene lectura propia.
- **Historia de la física** (hilo H3): tampoco tiene un texto.

**Lo que sólo da una rama optativa:** la probabilidad con demostraciones, las ecuaciones en derivadas parciales con rigor y el álgebra más allá de los grupos. Para una formación completa **en matemática**, las fases 1, 3 y 5 de R4 no son un gusto.

**Lo que se enseña dos veces sin una razón:** D7 y las ramas R1, R2, R6 y R7 (fila 7). Las otras repeticiones que vi avisan que vuelven, y para qué.

**Lo que ningún plan de lectura arregla:** resolver problemas nuevos con soltura. El mapa ya lo dice, y los problemas de cierre, casi todos por escribir, son la única práctica prevista.
