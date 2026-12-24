# Prototipo de Atril

**Para abrirlo:** doble clic en `01-atril.html`. Es un solo archivo, sin servidor ni conexión. Guarda lo que hacés en ese navegador; en el lienzo de diseño empieza siempre de nuevo.

## Qué hay que saber en los primeros cinco segundos

Se escribió antes de dibujar, y cada pantalla sale de su línea.

- **Inicio:** tengo un programa, voy por la fase 5, y con este botón sigo.
- **Estudio:** agarrá Feynman I, abrilo en el capítulo 12; cuando termines, tocá acá.
- **Programa:** esto es toda la carrera, y estoy en este renglón.
- **Problema:** esto se resuelve en papel; las pistas están al lado y la solución, cuando la pida.
- **Tutor:** le pregunto por lo que tengo en pantalla; el libro no lo ve.

## Qué es ejemplo y qué es real

**Es ejemplo:** el progreso (qué se leyó y cuándo, los resultados de tres problemas, las notas y las dudas), en `fuente/ejemplo.ts`, y las conversaciones del tutor, en `fuente/tutor.tsx`. El tutor no existe: contesta sólo las preguntas sugeridas. Lo que se escribe a mano muestra qué pasa cuando no puede contestar: la pregunta se guarda como duda.

**Es real:** todo el programa, que `construir.ts` lee de `content/` y deja en `fuente/datos.json`. Los libros marcados como propios son los de L18 que están en el catálogo.

En Ctrl K, el grupo «Prototipo» vuelve al ejemplo, muestra el primer día vacío o deja al tutor sin conexión.

## Color, letra e íconos

Los valores están al comienzo de `fuente/estilos.css`. Reemplazan a los de `design/system.md`, que son de la apariencia anterior (S21). El color vivo es `#ff6a3d` y marca dos cosas: lo que se hace y dónde se está. Cambiarlo son cinco valores en cada modo.

| Pieza | Versión | Origen | Licencia |
|---|---|---|---|
| Geist, normal y cursiva, latín | 5.3.1 | `@fontsource-variable/geist`, en registry.npmjs.org | `letras/OFL.txt` |
| Lucide, los íconos usados | 1.96.0 | `lucide-static`, en registry.npmjs.org | `iconos/LICENSE.txt` |

KaTeX, React y Vite son los del repositorio.

## Para rehacerlo

```text
node design/prototipo/construir.ts
npx tsc -p design/prototipo/tsconfig.json
```
