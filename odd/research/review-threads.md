# Revisión de los tres hilos (IA, no una persona experta)

## Veredicto

| Hilo | ¿Sirve? | Qué le falta |
|---|---|---|
| **H1, calcular** | **Sí, con cambios en qué se lee** | Tres lecturas saltean justo lo que después usan. Dos problemas cuentan su propia trampa. |
| **H2, medir** | **Sí, con un hueco en el centro** | Saltea la página que enseña a decidir entre dos medidas. Faltan avisos de seguridad en dos experimentos. |
| **H3, historia** | **Sí** | Millikan está más terco de lo que fue en 1924. Faltaría un episodio: Maxwell. |

**Fitzpatrick 6.5 se equivoca, como dice el plan.** La onda que más crece cumple sen²(kΔx/2) = 1. Entonces k = π/Δx, y mide **dos** casillas, no media. Con su propio caso (C = 0,635) la calculé y da 2,00 casillas. El límite de estabilidad que él saca está bien.

## Qué corregir, por importancia

### Primero

| # | Dónde | Qué está mal | Qué poner |
|---|---|---|---|
| 1 | **H2, lecturas 1 y 2** | El problema 1 pide decidir si dos números son distintos. Eso está en Gil y Rodríguez **1.9, Discrepancia**, y el plan no la pide. | Lectura 2: «**1.9 y 1.10**: cuándo dos resultados no coinciden, y cómo se propaga el margen». |
| 2 | **H2, lectura 1** | Deja saltear «la cuenta del número óptimo». Pero «lo que tenés que saber» y el problema preguntan cuántas veces repetir. | Sacar ese permiso: «No». |
| 3 | **H2, problema 6** | Prohíbe apuntar a un espejo y después propone un disco compacto, que refleja como un espejo. | Ver «Seguridad». |
| 4 | **H2, problema 3** | La guía que enlaza usa **agua hirviendo** y ofrece un **termómetro de mercurio**. El plan no avisa. | Ver «Seguridad». |
| 5 | **H1, lectura 2** | Runge–Kutta (3.5) es optativa, pero la usan el problema 2, Fitzpatrick 4 y Fitzpatrick 8. Comparar un paso con dos medios pasos está en la 3.8, también optativa. Sin eso no se sabe cuántas cifras valen. | «3.1 a 3.5; de la 3.8, hasta la fórmula que corrige el paso». En «Las fases no dependen entre sí», agregar: «la primera enseña a achicar el paso **y el método de Runge–Kutta**». |
| 6 | **H1, lectura 3** | Saltea *Leapfrog* III. Ahí está cómo arrancar y cómo tener posición y velocidad a la vez. Sin eso no se calcula la energía, y la V y la VI usan esas fórmulas. | «I, II, **III**, V y VI». |
| 7 | **H1, lectura 9** | Saltea Young II, pero la IV se apoya en ella para explicar por qué no sirve sortear parejo. | «I a IV. De la II, alcanza con entender la figura 1». |
| 8 | **H3, fase 4** | «Acepta la ecuación y rechaza los granos» no es el Millikan de esa conferencia. Una página después dice que también la idea tiene un «éxito extraordinario», por Compton, y que falta explicar la interferencia. Además, ahí está la respuesta del problema. | Situar el problema: «**Es 1916.** Alguien mide…». En la lectura 9: «**Hacé el problema antes de las dos últimas páginas.** Fijate cuánto cambió de opinión en 1924». |

### Después

| # | Dónde | Qué está mal | Qué poner |
|---|---|---|---|
| 9 | **H3, problema 5** | Los márgenes parecen ser de dos clases. 0,18 es una desviación estándar. 0,30 sería un «error probable», que equivale a unos 0,44. | «1,61 ± 0,44», con una nota. **Comprobarlo antes en el artículo de 1920:** lo deduzco de que 0,12 ÷ 0,67 da 0,18, y el 0,12 es de memoria. |
| 10 | **H3, problema 3** | La carta es de 1909, pero la lista de Perrin es de 1926 y trae medidas de 1910 y 1921. | «Los valores son los que Perrin reunió hasta 1926. En 1909 faltaban varios: prestáselos». |
| 11 | **H3, problema 2** | Acortarse no alcanza para que Lorentz prediga lo mismo. | «…que todo se acorta, y que hay que usar otro tiempo, que él toma como un truco de cálculo». |
| 12 | **H3, fase 6** | «Nadie había mirado» es casi una leyenda. En 1928, Cox y otros vieron una señal, y no se la reconoció hasta 1959. | En «Qué buscar»: «**Una excepción.** Cox, en 1928, vio algo raro con electrones de radio. ¿Por qué nadie lo siguió?». |
| 13 | **H2, lectura 4** | Promete cuánto puede variar la recta. La fórmula está en la 3.3, y el ejemplo del péndulo, en la 3.4. | «3.1 a 3.4». |
| 14 | **H2, fase 7** | Ninguna lectura explica el fondo ni los dos anchos. | «El **fondo** son los pares que no vienen de una misma partícula. Una que dura poco tiene una masa menos definida: $\Gamma=\hbar/\tau$. El detector agrega su propio ancho». |
| 15 | **H2, lectura 12** | La advertencia no está al final de la página. | «La advertencia de la descripción», las dos veces. |
| 16 | **H1, lectura 11** | La 8.5 usa la transformada discreta, que el hilo deja afuera. | «Para la 8.5, usá la transformada de Fourier de una biblioteca». |
| 17 | **H2, problema 1** | En la fase 2 todavía no se vio la caída. La guía tampoco da la fórmula ni el montaje para el oído. | Datos: «$d=\tfrac12 g t^2$. Para el oído, cerrá los ojos y que la otra persona avise al soltar. Alterná ojos y oídos, porque se mejora con la práctica». |
| 18 | **H3, primera frase** | «Un cobalto casi congelado»: es un sólido a centésimas de grado del cero absoluto. | «Un cobalto casi en el cero absoluto». |

## Seguridad

Los otros dos experimentos, la regla y el péndulo, no tienen peligro: usá una regla de plástico o madera, no de metal.

**Problema 3, café.** Agregar:
> **Cuidado.** El agua caliente quema: apoyá la taza en una mesa firme, lejos del borde. Usá un termómetro de cocina, **nunca uno de mercurio**. De la guía tomá el gráfico, no el montaje: no hace falta agua hirviendo. La tapa va apoyada, no a presión.

**Problema 6, láser.** Agregar al aviso que ya está:
> **El disco refleja como un espejo.** Fijá el puntero y el disco a la mesa antes de encender, y no los muevas con la luz prendida. Mandá el reflejo a una pared, con las manchas lejos de cualquier cara. Sin chicos ni animales, y con una luz tenue en lugar de oscuridad total. Si la etiqueta dice 3R, 3B o más de 1 mW, no lo uses.

## ¿Se pueden hacer en casa?

| Experimento | Qué precisión esperar |
|---|---|
| **Regla** | Son 0,15 s a 11 cm y 0,20 s a 20 cm. Con 10 a 20 intentos por sentido debería alcanzar. |
| **Péndulo** | El 1 % es fácil. El uno por mil es difícil pero posible: 1 mm en 1 m ya se lo come. |
| **Café** | Sirve para ver la forma de lo que sobra, no para un número fino. |
| **Cabello** | Las manchas quedan cada 18,6 mm. Unos pocos por ciento. |

**Un aviso para quien escriba el del cabello:** un pelo no es redondo, así que los dos caminos pueden diferir sin que haya un error. Para medirlo sin luz, se puede enrollar muchas vueltas sobre un lápiz.

## «Lo que tenés que saber» y problemas que se delatan

| Dónde | Qué falla | Propuesta |
|---|---|---|
| **H1, problema 2** | «En qué lugar de la órbita está el planeta» **es la respuesta**: el método de saltos se atrasa diez vueltas. | «Junta lo que se conserva, el largo del cálculo y lo que una sola prueba no ve». |
| **H1, problema 5** | «Datos que se parecen entre sí» **es la trampa**. | «Junta la regla del sorteo, la atmósfera de la etapa 5 y una barra de error». |
| **H3, fase 3, punto 4** | «Si todos se equivocan para el mismo lado» adelanta el problema. | «Decir qué muestra que varios caminos coincidan, y qué no». |

El resto es concreto y no regala nada.

## Las cuentas

**Rehechas, y dan bien:** H1-1, 2, 3 y 5; H2-1, 4, 5 y 6; H3-1, 2 y 4.

| Problema | Qué conviene agregar |
|---|---|
| **H1-1** | Con 64 bits **no se llega a ver que empeore**: con mil millones de pasos el error todavía baja. Decirlo en el enunciado, o se espera algo que no llega. |
| **H1-2** | Runge–Kutta también falla: se **adelanta** unas 17 vueltas. |
| **H1-6** | La cuenta de lápiz da 0,35 para chorros fríos. Con la temperatura del enunciado me da **0,28**, en el tercer modo. Decir que el lápiz da un techo. |

## ¿Falta un episodio en H3?

**Sí, uno: Maxwell.** Es el paso de fuerzas a distancia a un campo, y medio programa vive de eso. Además trae una pregunta que ningún otro episodio hace: ¿cuándo una coincidencia de números es una prueba?

> **Fase nueva. Un número que aparece dos veces.** Desde la etapa 3, fase 7.
> **Lectura:** Maxwell, 1865, *A Dynamical Theory of the Electromagnetic Field*, [parte I](https://en.wikisource.org/wiki/A_Dynamical_Theory_of_the_Electromagnetic_Field/Part_I) y, de la [parte VI](https://en.wikisource.org/wiki/A_Dynamical_Theory_of_the_Electromagnetic_Field/Part_VI), los párrafos 96 y 97.
> **Problema:** con condensadores y bobinas, sin mirar ninguna luz, sale una velocidad de 310 740 km/s. Fizeau midió la de la luz: 314 858. ¿Es casualidad? ¿Qué le pedirías a la naturaleza para convencerte?

**Qué sacar a cambio:** la lectura 15 pasa a optativa. Wu y Garwin ya cuentan la prueba.

**1925 a 1927 puede quedar afuera.** La etapa 6 da la teoría y su discusión, y el plan ya confiesa el hueco.

## Historia: qué es cierto

- **Bien contados:** Galileo sin la torre, Kepler y los ocho minutos, Planck, Michelson y el eclipse.
- **Para corregir:** Millikan (8), Lorentz (11) y «nadie había mirado» (12).

## Lo que no pude comprobar

- **Feynman I, 52:** el sitio no me dejó entrar. De memoria, los espejos empiezan en la 52-4.
- **Cox, 1928:** lo vi sólo en Wikipedia. Conviene buscar el artículo.
- **La pendiente de Millikan:** la constante de Planck sale bien, pero no vi el artículo de 1916.
- **Leídos por partes:** Norton, Stanford, Planck, Lee y Yang, y OPERA. Yang, Garwin y NIST los bajé y no los leí.
- **El archivo del CERN:** vi que existe y que pesa 14 MB. No rehíce los picos.
- **H1-4:** no lo corrí.
- **Ningún experimento se hizo.** Las precisiones son estimaciones mías.
