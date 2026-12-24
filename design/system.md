# Sistema de diseño de Atril

**Estado.** Este documento registra los tokens iniciales de la primera dirección visual (Margen, con el nombre Atril) y de `design/atril/`. **Ya existe código de la aplicación: la fuente de color, letra, espacio y movimiento es `packages/web/src/styles/tokens.css`, y donde difieren vale el código.** Los valores de abajo no se sincronizaron con él: describen los artboards. La columna «Origen» nombra el artboard donde se ve cada valor.

Los valores de color usan `light-dark(claro, oscuro)`; el modo lo fija `color-scheme`. Los nombres están en inglés porque van al código.

## Colors

16 tokens. El contraste está calculado con la fórmula de WCAG 2. Texto: mínimo 4,5. Borde de un control: mínimo 3.

| Token | Valor | Uso | Contraste | Origen |
|---|---|---|---|---|
| `--paper` | `light-dark(#f8f9fb, #15171c)` | Fondo de toda la aplicación | No lleva texto | `design/study-space/01-margen-escritorio.html` |
| `--surface` | `light-dark(#ffffff, #1c1f26)` | Campos, diálogos, panel del tutor | No lleva texto | `design/study-space/01-margen-escritorio.html` |
| `--ink` | `light-dark(#191c22, #e6e8ec)` | Voz del programa: títulos, texto y fórmulas | paper: 16.20 claro, 14.62 oscuro | `design/study-space/01-margen-escritorio.html` |
| `--ink-soft` | `light-dark(#575d69, #a4abb8)` | Texto secundario y procedencia | paper: 6.28 claro, 7.77 oscuro | `design/study-space/01-margen-escritorio.html` |
| `--line` | `light-dark(#d5d9e0, #343943)` | Separadores decorativos; nunca el borde de un control | No lleva texto | `design/study-space/01-margen-escritorio.html` |
| `--control` | `light-dark(#7d8491, #747c8b)` | Borde de botones y campos | paper: 3.57 claro, 4.27 oscuro | `design/study-space/01-margen-escritorio.html` |
| `--hover` | `light-dark(#edf0f5, #262a33)` | Fondo de un botón secundario al pasar el puntero | No lleva texto | `design/study-space/01-margen-escritorio.html` |
| `--voice-mine` | `light-dark(#1d3fa6, #a5b9ff)` | Mi voz: notas y preguntas propias | paper: 8.62 claro, 9.38 oscuro; surface: 9.08 claro, 8.63 oscuro | `design/study-space/01-margen-escritorio.html` |
| `--voice-warning` | `light-dark(#a8231c, #ff9f92)` | Avisos, siempre con ícono y una palabra que lo nombra | paper: 6.82 claro, 9.07 oscuro | `design/study-space/01-margen-escritorio.html` |
| `--voice-tutor` | `light-dark(#575d69, #a4abb8)` | Voz del tutor, siempre con su nombre y borde punteado | surface: 6.61 claro, 7.14 oscuro | `design/study-space/01-margen-escritorio.html` |
| `--action` | `light-dark(#1d3fa6, #a5b9ff)` | Acción principal y anillo de foco | paper: 8.62 claro, 9.38 oscuro | `design/study-space/01-margen-escritorio.html` |
| `--action-hover` | `light-dark(#142e7e, #c3d0ff)` | Acción principal al pasar el puntero | No lleva texto | `design/study-space/01-margen-escritorio.html` |
| `--on-action` | `light-dark(#ffffff, #10131a)` | Texto sobre la acción principal | action: 9.08 claro, 9.72 oscuro | `design/study-space/01-margen-escritorio.html` |
| `--ribbon` | `light-dark(#1d3fa6, #2b468f)` | Señalador, barra del teléfono e ícono | No lleva texto | `design/study-space/01-margen-escritorio.html` |
| `--ribbon-button` | `light-dark(#1d3fa6, #1d3fa6)` | Texto del botón blanco sobre el señalador | on-ribbon: 9.08 claro, 9.08 oscuro | `design/atril/01-estudio-escritorio.html` |
| `--on-ribbon` | `light-dark(#ffffff, #ffffff)` | Texto y foco sobre el señalador | ribbon: 9.08 claro, 8.84 oscuro | `design/study-space/01-margen-escritorio.html` |

### Las cuatro voces

La tinta dice quién habla. El color nunca es la única señal: cada voz tiene además un nombre y un borde propio.

| Voz | Tinta | Señal sin color |
|---|---|---|
| Programa | `--ink` | Letra redonda, sin borde |
| Mis notas | `--voice-mine` | Cursiva, «Mi nota», borde simple |
| Aviso | `--voice-warning` en el título | Ícono, la palabra que lo nombra, borde doble |
| Tutor | `--voice-tutor` | «Tutor», borde punteado |

## Typography

Una sola familia. La jerarquía sale del tamaño, la cursiva y el espacio.

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--font-text` | `"TeX Gyre Pagella","Palatino Linotype",Palatino,"Book Antiqua","Noto Serif",Georgia,serif` | Todo el texto | `design/atril/01-estudio-escritorio.html` |
| `--font-math` | `"STIX Two Math","Cambria Math","Latin Modern Math","Noto Sans Math",math` | Fórmulas de los artboards (MathML). En la aplicación mandan las fuentes de KaTeX | `design/study-space/01-margen-escritorio.html` |
| `--text-xs` | `0.875rem` | Procedencia y ayudas. Es el mínimo fuera de las tapas | `design/study-space/01-margen-escritorio.html` |
| `--text-cover-min` | `0.75rem` | Mínimo dentro de una tapa: autor y edición | `design/atril/05-biblioteca.html` |
| `--text-sm` | `1rem` | Notas al margen, navegación, botones del señalador | `design/study-space/01-margen-escritorio.html` |
| `--text-base` | `1.125rem` | Lectura | `design/study-space/01-margen-escritorio.html` |
| `--text-lg` | `1.25rem` | Libro y edición | `design/study-space/01-margen-escritorio.html` |
| `--text-xl` | `1.5rem` | Títulos de sección, en cursiva | `design/study-space/01-margen-escritorio.html` |
| `--text-2xl` | `2.15rem` | Título de página en el teléfono | `design/study-space/02-margen-telefono.html` |
| `--text-3xl` | `3.35rem` | Título de página en escritorio | `design/study-space/01-margen-escritorio.html` |
| `--text-display` | `clamp(2.6rem, 6vw, 5rem)` | La frase del inicio | `design/atril/03-inicio-escritorio.html` |
| `--text-page` | `4.6rem` | Número de página del señalador | `design/study-space/01-margen-escritorio.html` |
| `--leading-text` | `1.55` | Lectura | `design/study-space/01-margen-escritorio.html` |
| `--leading-tight` | `1.12` | Títulos | `design/study-space/01-margen-escritorio.html` |
| `--measure` | `37rem` | Ancho máximo de lectura | `design/study-space/01-margen-escritorio.html` |
| `--margin-col` | `21rem` | Ancho del margen | `design/study-space/01-margen-escritorio.html` |

## Spacing

Base de 4 px. Dentro de un grupo, 1 a 4; entre grupos, 5 a 8.

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--space-1` | `0.25rem` | Entre ícono y palabra | `design/atril/01-estudio-escritorio.html` |
| `--space-2` | `0.5rem` | Entre botones | `design/atril/01-estudio-escritorio.html` |
| `--space-3` | `0.75rem` | Entre párrafos | `design/atril/01-estudio-escritorio.html` |
| `--space-4` | `1rem` | Interior de una nota | `design/atril/01-estudio-escritorio.html` |
| `--space-5` | `1.5rem` | Entre bloques | `design/atril/01-estudio-escritorio.html` |
| `--space-6` | `2rem` | Entre secciones | `design/atril/01-estudio-escritorio.html` |
| `--space-7` | `3rem` | Entre zonas | `design/atril/01-estudio-escritorio.html` |
| `--space-8` | `4.5rem` | Cierre de página | `design/atril/01-estudio-escritorio.html` |
| `--target` | `44px` | Alto mínimo de un control; 48px con puntero grueso | `design/atril/01-estudio-escritorio.html` |

## Radius

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--radius` | `2px` | Botones, campos, diálogos | `design/study-space/01-margen-escritorio.html` |
| `--radius-cover` | `2px 5px 5px 2px` | Tapas: el lomo queda recto | `design/atril/05-biblioteca.html` |

## Borders

El borde dice quién habla. Por eso cada voz se distingue también sin color.

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--border-control` | `1px solid var(--control)` | Botones y campos | `design/study-space/01-margen-escritorio.html` |
| `--border-line` | `1px solid var(--line)` | Separadores | `design/study-space/01-margen-escritorio.html` |
| `--border-warning` | `4px double var(--voice-warning)` | Aviso: doble, a la izquierda | `design/atril/01-estudio-escritorio.html` |
| `--border-mine` | `2px solid var(--voice-mine)` | Mi nota: simple, a la izquierda | `design/atril/01-estudio-escritorio.html` |
| `--border-tutor` | `1px dashed var(--control)` | Tutor: punteado | `design/study-space/01-margen-escritorio.html` |
| `--border-pending` | `2px dashed var(--control)` | Tapa de un libro sin confirmar | `design/atril/05-biblioteca.html` |
| `--border-ledge` | `3px solid var(--ink)` | La repisa donde se apoyan las tapas | `design/atril/03-inicio-escritorio.html` |

## Focus

Siempre visible. Sobre el señalador el anillo usa --on-ribbon.

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--focus-ring` | `3px solid var(--action)` | outline de todo control | `design/study-space/01-margen-escritorio.html` |
| `--focus-offset` | `3px` | outline-offset | `design/study-space/01-margen-escritorio.html` |

## Shadows

La identidad no usa sombras: la profundidad la dan la repisa y los bordes.

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--shadow-none` | `none` | Único valor permitido | `design/atril/01-estudio-escritorio.html` |

## Motion

Sólo aparece y desaparece; nada se desplaza ni se encadena.

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--motion-duration` | `160ms` | Aparición de mensajes | `design/study-space/01-margen-escritorio.html` |
| `--motion-ease` | `ease-out` | Curva única | `design/study-space/01-margen-escritorio.html` |
| `--motion-duration-reduced` | `0ms` | Con prefers-reduced-motion: reduce | `design/study-space/01-margen-escritorio.html` |

Los artboards ajustan a ojo algunos espacios internos. En el código usá siempre el escalón más cercano de la escala.

Con `prefers-reduced-motion: reduce`, `--motion-duration` toma el valor de `--motion-duration-reduced`. Nada depende del movimiento para entenderse.

## Fonts to ship

| Fuente | Para | Licencia | Qué se comprobó |
|---|---|---|---|
| TeX Gyre Pagella | Todo el texto | [GUST Font License 1.0](https://www.gust.org.pl/projects/e-foundry/licenses/GUST-FONT-LICENSE.txt), basada en la LaTeX Project Public License 1.3c | Se leyó el texto de la licencia el 23 de diciembre de 2026 y se vio el espacio de estudio con la fuente real en Chrome: el ancho y el carácter coinciden con Palatino Linotype |
| Fuentes de KaTeX | Fórmulas | [MIT](https://raw.githubusercontent.com/KaTeX/katex-fonts/master/LICENSE) | Se leyó la licencia. KaTeX está fijado por la [decisión 3](../docs/architecture/adr/0003-local-first-application-react-and-vite-a-small-hono-service.md) |

- **Por qué Pagella.** El desarrollador eligió Margen viéndola en Windows con Palatino Linotype. Pagella es de la misma familia de formas, así que Android y iPad van a verse como lo que eligió. Reemplaza a STIX Two Text, propuesta en la exploración: se parece más a Times.
- **Sin la fuente incluida:** Windows usa Palatino Linotype; iPad, Palatino; Android, Noto Serif.
- **Ajuste conocido.** En botones, Pagella queda unos 2 px más arriba que Palatino Linotype. Corregilo con `ascent-override` al incluirla.
- **Sin verificar:** si convertirla a WOFF2 o recortarla cuenta como obra derivada. La licencia pide, sin obligar, cambiar el nombre en ese caso. Tampoco se vio KaTeX al lado de Pagella: los artboards usan MathML con la fuente matemática del sistema, y las fórmulas van a cambiar de forma.

## Component rules

### Page marker (señalador)
- Fondo `--ribbon`, texto `--on-ribbon`. Un solo botón lleno: «Guardar dónde quedé», blanco con `--ribbon-button`.
- **Escritorio:** cinta fija a la izquierda. La página se escribe.
- **Tableta** (hasta 1179 px): la misma cinta, con − y +.
- **Teléfono:** barra al pie de una línea: − página +, guardar, tutor. Con texto muy grande pasa a dos líneas.
- Cambiar la página no la guarda, y el mensaje lo dice. Con menos de 600 px de alto la cinta deja de estar fija.

### Tutor
- Siempre al pie y a la derecha. En escritorio ocupa el pie del margen; en tableta, en el inicio y en la biblioteca, una franja; en el teléfono, el último botón de la barra.
- Empieza cerrado. Se abre hacia arriba y su botón no se mueve de lugar.
- Si el foco del teclado queda debajo del panel abierto, el panel se pliega y conserva lo escrito.
- Mientras el motor arranca (la [decisión 1](../docs/architecture/adr/0001-run-gentle-shell-as-the-tutor-engine-over-rpc-behind-a-local.md) midió de 7 a 14 segundos): «Preparando el tutor. Puede tardar unos segundos.» El texto escrito no se pierde.
- Si no está disponible, decí qué sigue funcionando y ofrecé guardar la pregunta.

### Note
- `--voice-mine`, cursiva, borde `--border-mine`. Encabezado: «Mi nota, página N».
- En escritorio va en el margen, a la altura del párrafo; en pantallas angostas, después de él.

### Warning
- Ícono, más una palabra que lo nombra («Aviso», «Sin conexión»), más `--border-warning`. El cuerpo va en `--ink`: sólo el título lleva `--voice-warning`.
- Orden: qué mirar primero, qué hacer, hasta dónde alcanza, de dónde sale y qué está sin verificar.

### Question list
- Numerada, tres como máximo, en `--text-base`. Sin casillas: no son tareas.

### Formula
- Centrada, en su propia región. Si no entra, se desplaza sólo esa región, que recibe foco y tiene nombre accesible.
- En línea, el signo de puntuación que sigue no se separa de la fórmula.

### Buttons
- Uno lleno (`--action`) por zona, para el paso siguiente. Los demás, con `--border-control`.
- Alto mínimo `--target`. El texto dice qué pasa: «Guardar dónde quedé», no «Aceptar».
- Un botón que ya no sirve se reemplaza por una frase; no queda deshabilitado.

### Messages
- Confirmaciones y errores breves aparecen arriba, seis segundos, con `role="status"`. Dentro de un diálogo abierto, el mensaje va adentro.
- Un error al guardar queda junto al campo hasta que se resuelve, con `role="alert"`, y nunca borra lo escrito.

### Cover (tapa)
- Dibujo propio con título, autor y edición. No imita la tapa real.
- Proporción 2:3, renglón de margen al 10 %, un signo grande del tema en el fondo y tres composiciones. El tamaño del título depende de su largo.
- Se apoya siempre en una repisa (`--border-ledge`).
- Sin identificar: fondo `--surface`, `--border-pending`, autor entre signos de pregunta y «Por confirmar».
- El signo del fondo es decorativo y queda oculto para lectores de pantalla.

| Libro | Fondo | Texto | Contraste | Signo |
|---|---|---|---|---|
| Goldstein, Poole, Safko, *Classical Mechanics* | `#20304f` | `#f7f7f5` | 12.26 | L |
| Feynman, Leighton, Sands, *Lecciones de Física* I | `#6b3a2a` | `#f7f7f5` | 8.65 | F |
| Tom M. Apostol, *Calculus* I | `#1f4d46` | `#f7f7f5` | 8.87 | ∫ |
| Tom M. Apostol, *Calculus* II | `#b9d3c8` | `#12302a` | 8.92 | ∂ |
| Marsden, Tromba, *Cálculo Vectorial* | `#3b3f6b` | `#f7f7f5` | 9.28 | ∇ |
| Zill, Shanahan, *Introducción al Análisis Complejo con Aplicaciones* | `#5a3560` | `#f7f7f5` | 9.27 | z |
| George C. King, *Vibrations and Waves* | `#bcd3dc` | `#15323d` | 8.67 | ω |
| George F. Simmons, *Ecuaciones Diferenciales con Aplicaciones y Notas Históricas* | `#dccf9f` | `#352c0a` | 8.88 | y′ |
| Halliday, Resnick, Krane, *Física* II | `#3f4a53` | `#f7f7f5` | 8.45 | E |
| Mark W. Zemansky, *Calor y Termodinámica* | `#83450f` | `#f7f7f5` | 6.93 | T |
| Alonso, Finn, *Física. Campos y Ondas* II | `#4a5a2a` | `#f7f7f5` | 7.02 | λ |

Origen de las tapas: `design/atril/05-biblioteca.html`.

### Installed application
- Ícono: `design/atril/icono.svg`, apto para recorte. Nombre: «Atril».
- Arranque: oscuro en los dos modos, por decisión del desarrollador («Oscura siempre»). Fondo: el valor oscuro de `--paper`; nombre y frase: el valor oscuro de `--ink` (contraste 14.62). El ícono sigue azul.
- Valores para el manifiesto web, que no puede leer los tokens y lleva una copia literal:

  | Campo | Valor | Por qué |
  |---|---|---|
  | `background_color` | `#15171c` | Es el fondo que dibuja el sistema antes que Atril. Hay un solo valor para los dos modos, y el oscuro no encandila de noche |
  | `theme_color` | `#15171c` | La barra del sistema queda igual que el arranque |

  Si cambia el valor oscuro de `--paper`, cambiá también estos dos. Una vez abierta, la aplicación ajusta la barra al `--paper` del modo en uso con `<meta name="theme-color">`.
- Paso a la aplicación: en modo claro se salta de oscuro a claro. Suavizalo desvaneciendo el arranque, sólo con opacidad, en `--motion-duration` y `--motion-ease`. Empieza cuando la primera pantalla ya está lista y nunca la demora. Con `prefers-reduced-motion: reduce` el cambio es inmediato.
- Sin verificar: cómo dibuja el arranque cada sistema. No se probó en un teléfono, y en iPhone puede necesitar imágenes propias.
- La frase «Sostiene el libro abierto mientras anotás al margen.» aparece sólo en la primera pantalla que dibuja Atril.
- Sin conexión: decí que falta la computadora, que Atril todavía no funciona sin ella y que el libro sí. Nunca muestres como guardado algo que no se guardó.
