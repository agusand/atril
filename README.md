# Atril

Atril es una aplicación para estudiar una carrera por tu cuenta, durante años, con libros en papel. Te dice qué leer y en qué orden. Cierra cada fase con un problema para resolver en papel, guarda tus notas y por dónde vas, y tiene un tutor al costado.

La hizo una persona para estudiar ella. Se publica tal como está: no es un producto y no promete soporte.

![Pantalla de estudio de Atril: la lectura que toca es el capítulo 1 de Feynman I, con lo que tenés que saber al terminar y, a la derecha, las demás lecturas de la fase y su problema en papel.](docs/images/atril-estudio.png)

## El programa de Física y Matemática

Es el único programa que hay. Va desde volver a leer física hasta campos cuánticos en espacios curvos: 20 etapas en orden, y después siete destinos y siete ramas optativas. El [mapa de la carrera](docs/curriculum/physics-mathematics/README.md) lo muestra entero.

**Lo hizo una inteligencia artificial, y ninguna persona experta lo revisó.** Puede tener errores. Si algo no te cierra, puede que tengas razón vos.

| Parte | Cómo está |
| --- | --- |
| [Etapa 1](docs/curriculum/physics-mathematics/stages/01-reading-plan.md), mecánica, oscilaciones y ondas | En la aplicación: 14 fases, cada una con su problema. Rehecha a partir de cursos universitarios reales |
| [Etapa 2](docs/curriculum/physics-mathematics/stages/02-reading-plan.md), mecánica analítica | En la aplicación: 9 fases, cada una con su problema. También rehecha |
| [Etapa 3](docs/curriculum/physics-mathematics/stages/03-reading-plan.md), electricidad, magnetismo y Fourier | En la aplicación: 9 fases, cada una con su problema. También rehecha |
| Etapas 4 a 20, destinos y ramas | Tienen un [primer plan de lectura](docs/curriculum/physics-mathematics/stages/) que todavía no pasó por ese trabajo. En la aplicación figuran sólo como planeadas |

Los libros no vienen con Atril. En las etapas 1 a 3, el libro principal se puede elegir entre uno gratis, casi siempre en inglés, y uno en papel. Otros libros de esas etapas son en papel.

![Lista de problemas de Atril: uno por fase, con su título, la fase que cierra y el aviso de que faltan lecturas.](docs/images/atril-problemas.png)

## Cómo se controla el contenido

En las etapas 1 a 3:

- **Cada problema se rastrea.** Una tabla dice qué necesita y qué lectura anterior lo enseña: [etapa 1](docs/curriculum/physics-mathematics/stages/01-reading-plan-notes.md#la-prueba-de-los-cierres), [etapa 2](docs/curriculum/physics-mathematics/stages/02-reading-plan-notes.md#la-prueba-de-los-cierres), [etapa 3](docs/curriculum/physics-mathematics/stages/03-reading-plan-notes.md#la-prueba-de-los-cierres).
- **Agentes de IA hicieron de estudiantes.** Resolvieron los problemas antes de mirar las soluciones y anotaron lo que faltaba. Siguieron el camino gratis; el de los libros en papel no lo probó nadie. Un ejemplo es el [informe de las fases 1 a 7](odd/research/student-stage-1-phases-1-7.md).
- **Lo que no se pudo comprobar, se dice.** Muchos libros en papel no se abrieron: se los conoce por índices, cursos y reseñas. Las [fichas de capítulos](docs/curriculum/physics-mathematics/chapters/README.md) aclaran de dónde sale cada dato.

Las correcciones que salieron de esas pruebas no las volvió a leer nadie. Los demás informes están en [`odd/research/`](odd/research/), casi todos en inglés, y las reglas para escribir contenido, en [`content/README.md`](content/README.md).

## Probarlo

Necesitás [Node](https://nodejs.org) 24 o posterior. Desde la carpeta del repositorio:

```sh
npm ci
npm run dev:study
```

Abrí <http://127.0.0.1:5187>. Se termina con `Ctrl C`. El estudio es temporal y empieza vacío cada vez. Para conservarlo, elegí una carpeta fuera del repositorio:

```sh
npm run dev:study -- --data ../estudio-de-prueba
```

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Abre la aplicación sin guardar nada |
| `npm test` | Corre las pruebas del código. Tarda unos minutos |
| `npm run typecheck` | Revisa los tipos |
| `npm run check:content` | Revisa que el contenido esté bien formado y avisa qué falta comprobar |
| `npm run check:solutions` | Vuelve a hacer las cuentas de algunas soluciones de la etapa 2 |
| `npm run coverage:content` | Muestra qué tiene cada etapa y qué está sólo planeado |

**Para usarlo todos los días** hay una instalación, sólo para Windows, con copias de seguridad y actualización: [`deploy/README.md`](deploy/README.md).

**El tutor** necesita Windows, Gentle Shell y una suscripción a Claude. Con los comandos de arriba está apagado. Lo que le preguntás sale de tu computadora: [qué se manda y qué queda](packages/tutor/README.md#what-goes-out-and-what-stays). Todo lo demás anda sin él.

## Cómo está organizado

La documentación técnica está en inglés.

| Carpeta | Qué hay |
| --- | --- |
| [`content/`](content/README.md) | Los programas y el catálogo de libros, en archivos YAML |
| [`packages/academic-content/`](packages/academic-content/README.md) | El formato de esos archivos y su validador |
| [`packages/web/`](packages/web/README.md) | La aplicación, en React |
| [`packages/server/`](packages/server/README.md) | El servicio local que guarda el estudio, y sus copias |
| [`packages/tutor/`](packages/tutor/README.md) | El tutor |
| [`deploy/`](deploy/README.md) | La instalación en Windows |
| [`docs/curriculum/`](docs/curriculum/physics-mathematics/README.md) | El plan de la carrera, con sus fuentes y sus dudas |
| [`docs/architecture/`](docs/architecture/README.md) | Las decisiones de arquitectura |
| `odd/` | El pedido original, las tareas y los informes de revisión |
| `design/`, `spikes/` | Prototipos y pruebas anteriores |

## Escribir otro programa

Un programa son archivos de texto: no hace falta tocar el código, y puede ser de cualquier materia. [`START.md`](packages/academic-content/START.md) lleva de cero a un programa abierto en la aplicación.

## Licencia

**Todavía no tiene licencia.** Que el repositorio sea público no te da permiso para reutilizar ni redistribuir el código o el contenido.

Lo que es de otros conserva la suya: la letra Geist, [SIL OFL 1.1](packages/web/public/licencias/geist.txt), y los íconos de Lucide, [ISC](packages/web/public/licencias/lucide.txt).
