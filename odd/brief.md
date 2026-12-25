# Product brief (verbatim)

The messages of the developer, copied byte for byte from the session. Do not edit: later requirements are appended as new entries.

<!-- L1 Original request | 2026-12-23T21:26:40.284Z -->

Te paso el detalle, vos completas:

# Proyecto — Plataforma personal de formación académica autodidacta asistida por IA

Quiero que diseñes y desarrolles una aplicación web, preferentemente una PWA, que funcione como mi plataforma personal de formación académica autodidacta a largo plazo.

La plataforma debe permitir gestionar múltiples carreras o programas académicos independientes, correspondientes a diferentes disciplinas del conocimiento, con una experiencia de aprendizaje personalizada y asistencia contextual mediante inteligencia artificial.

Este es un proyecto personal que pretendo utilizar durante muchos años, potencialmente durante el resto de mi vida.

El proyecto tiene tres grandes componentes:

1. Diseñar y desarrollar una plataforma de aprendizaje multidisciplinaria, extensible y mantenible.
2. Integrar un tutor inteligente contextual mediante Gentle Shell, aprovechando mi infraestructura existente.
3. Investigar, diseñar, construir y cargar el primer programa académico completo, dedicado a Física y Matemática.

Quiero que asumas los roles de arquitecto de software, desarrollador, diseñador de producto, especialista en aprendizaje autodidacta, diseñador curricular y asesor académico.

Tenés autonomía para investigar, cuestionar mis supuestos, tomar decisiones fundamentadas y proponer mejoras.

Quiero que entiendas profundamente mi intención y diseñes la mejor solución posible, incluso cuando eso implique mejorar o modificar algunas de mis ideas iniciales.

---

# PARTE I — VISIÓN GENERAL DEL PRODUCTO

## 1. Motivación

Tengo 31 años. Trabajo profesionalmente como Senior Software Engineer y tengo estudios universitarios incompletos en Física y Ciencias de la Computación.

Tengo muchos intereses intelectuales y disfruto particularmente de estudiar disciplinas complejas, comprender sus fundamentos y construir planes de formación ambiciosos.

A lo largo de mi vida quiero estudiar diferentes áreas del conocimiento con profundidad, rigor y autonomía.

Actualmente tengo interés particular en:

- Física.
- Matemática.
- Ciencias de la Computación.
- Ingeniería de Software.
- Arquitectura de Software.
- Inteligencia Artificial.

Eventualmente podría querer estudiar:

- Filosofía.
- Historia.
- Economía.
- Psicología.
- Sociología.
- Literatura.
- Lingüística.
- Neurociencias.
- Astronomía.
- Música.
- Arte.
- Otras disciplinas.

Quiero centralizar todas estas posibilidades de formación en una única plataforma personal.

Mi intención es poder diseñar mis propias carreras, contar con programas académicos de excelente calidad, acceder a bibliografía seleccionada, estudiar a mi ritmo, evaluar mi comprensión y mantener un registro de los conocimientos que voy adquiriendo.

Quiero que esta plataforma se convierta en mi entorno personal de aprendizaje a largo plazo.

---

## 2. Principios fundamentales del producto

La plataforma debería respetar los siguientes principios:

- Multidisciplinaria.
- Personalizable.
- Académicamente rigurosa.
- Centrada en el aprendizaje autónomo.
- Orientada al largo plazo.
- Flexible respecto de las modalidades de estudio.
- Independiente de una disciplina particular.
- Asistida por inteligencia artificial.
- Local-first cuando sea razonable.
- Visualmente excelente.
- Fácil de mantener y extender.
- Independiente de servicios externos innecesarios.
- Con datos bajo mi control.
- Sin mecanismos artificiales de presión o productividad.

No tengo una necesidad de obtener certificaciones ni títulos.

Puedo querer estudiar por placer intelectual, por desarrollo profesional, por curiosidad o por una combinación de estos motivos.

Cada programa académico podrá responder a objetivos diferentes.

Quiero que la plataforma sea capaz de acompañar esas diferencias.

---

# PARTE II — MÚLTIPLES PROGRAMAS ACADÉMICOS

## 3. Concepto de carrera o programa académico

La entidad principal de la plataforma será el programa académico, que también podemos denominar carrera.

Cada carrera representará un proyecto de formación intelectual independiente, potencialmente de varios años de duración.

Ejemplos:

- Física y Matemática.
- Software Engineering, Technical Leadership, Architecture & AI.
- Ciencias de la Computación.
- Filosofía Occidental.
- Historia Universal.
- Economía.
- Psicología y Comportamiento Humano.

El sistema debe permitir tener distintas carreras simultáneamente.

Cada una podrá encontrarse en un estado diferente:

- En diseño.
- Planificada.
- Activa.
- Pausada.
- Completada.
- En revisión.
- Archivada.

Quiero poder comenzar, pausar y retomar carreras sin perder información.

Puedo estar estudiando dos carreras simultáneamente o concentrarme exclusivamente en una durante meses.

No debe existir una limitación artificial sobre la cantidad de programas activos.

La plataforma debe separar claramente la estructura general del producto del contenido particular de cada carrera.

No hardcodees las características de Física y Matemática dentro del funcionamiento general de la aplicación.

---

## 4. Configuración individual de cada carrera

Cada programa académico debe poder tener su propia configuración pedagógica.

Por ejemplo:

- Nombre.
- Descripción.
- Identidad visual.
- Disciplina o disciplinas.
- Motivación personal.
- Objetivos generales.
- Objetivos particulares.
- Perfil de ingreso.
- Conocimientos previos.
- Nivel de profundidad deseado.
- Competencias que se buscan desarrollar.
- Modalidad de aprendizaje.
- Idiomas de estudio.
- Importancia de la práctica.
- Importancia de la teoría.
- Estrategia de evaluación.
- Reglas de progresión.
- Preferencias bibliográficas.
- Criterios de selección de contenido.
- Restricciones personales.
- Alcance académico.
- Horizonte temporal, si corresponde.
- Instrucciones específicas para el tutor inteligente.

Ejemplo:

En mi carrera de Física y Matemática quiero priorizar la comprensión teórica, la lectura rigurosa, las demostraciones y el formalismo matemático, con ejercicios opcionales.

En una carrera de Ingeniería de Software podría querer priorizar la lectura de código, el análisis de arquitecturas, la toma de decisiones, los proyectos prácticos y la experiencia profesional.

En una carrera de Filosofía podría querer priorizar la lectura de fuentes originales, la discusión argumentativa, la escritura de ensayos y el análisis crítico.

La aplicación debe ser capaz de soportar estas diferencias sin requerir cambios arquitectónicos importantes.

No quiero que el producto imponga una única filosofía educativa.

---

## 5. Estructura académica flexible

Diseñá un modelo de dominio capaz de representar programas académicos complejos.

Considerá entidades como:

- Programa académico.
- Plan de estudios.
- Versión del programa.
- Etapa.
- Área de conocimiento.
- Disciplina.
- Materia.
- Unidad.
- Módulo.
- Bloque de aprendizaje.
- Actividad.
- Lectura.
- Capítulo.
- Sección.
- Concepto.
- Competencia.
- Prerrequisito.
- Recurso.
- Ejercicio.
- Evaluación.
- Proyecto.
- Nota.
- Conversación.

Esta enumeración es orientativa. Diseñá el modelo que consideres más adecuado.

No fuerces una jerarquía rígida si resulta contraproducente.

Quiero poder representar tanto carreras extremadamente extensas como programas pequeños y especializados.

Por ejemplo, necesito poder definir una carrera de Física y Matemática que abarque décadas y, eventualmente, un programa específico de pocas semanas sobre algún tema profesional.

Debe existir una separación entre:

- Organización académica.
- Orden recomendado de aprendizaje.
- Dependencias conceptuales.
- Recursos bibliográficos.
- Estado y progreso del estudiante.
- Evidencias de comprensión.

El orden de lectura de un programa puede atravesar distintas materias e intercalar contenidos de diferentes libros.

Una misma materia puede aparecer en diferentes momentos del recorrido, con distintos niveles de profundidad.

Una misma obra puede utilizarse en varias etapas y en varias carreras.

---

## 6. Múltiples formas de visualizar una carrera

Cada programa debería poder explorarse desde distintas perspectivas.

### 6.1. Recorrido principal

Una secuencia lineal y ordenada de actividades de aprendizaje.

Esta será probablemente mi vista de uso cotidiano.

Quiero poder abrir una carrera y saber inmediatamente qué corresponde estudiar a continuación.

Ejemplo:

1. Leer determinado capítulo de un libro.
2. Leer otro capítulo.
3. Introducir una herramienta matemática.
4. Volver al libro anterior.
5. Realizar una evaluación opcional.
6. Continuar hacia la siguiente unidad.

La aplicación debe recordar exactamente mi posición.

### 6.2. Plan de estudios

Una vista académica organizada por etapas, materias, módulos y unidades.

Quiero poder entender la estructura general de la carrera y explorar sus contenidos independientemente del orden lineal.

Inspirate en la claridad de un buen plan de estudios universitario.

### 6.3. Mapa de dependencias

Una representación visual e interactiva de los prerrequisitos y relaciones entre contenidos.

Debería permitirme explorar:

- Qué conocimientos necesito para estudiar determinado tema.
- Qué temas habilita un conocimiento particular.
- Qué dependencias todavía no satisfice.
- Qué materias se relacionan entre sí.
- Qué caminos alternativos tengo.
- Qué conceptos estoy en condiciones de estudiar.

Evitá generar un grafo gigantesco e ilegible.

Diseñá mecanismos de navegación progresiva, filtros, niveles de abstracción y exploración contextual.

### 6.4. Biblioteca del programa

Una vista de todos los libros y recursos utilizados dentro de esa carrera.

### 6.5. Mapa de conocimientos

Una vista centrada en lo que efectivamente estoy aprendiendo.

Me gustaría poder explorar conocimientos individuales, sus relaciones, su nivel de comprensión y la evidencia disponible sobre mi aprendizaje.

### 6.6. Vista de progreso

Una vista que muestre el avance de la carrera desde diferentes dimensiones.

Debe distinguir entre avance de lectura, actividades realizadas y conocimientos comprendidos.

---

# PARTE III — CONOCIMIENTO COMPARTIDO ENTRE CARRERAS

## 7. Bibliografía global

La biblioteca debe existir a nivel global de la plataforma.

Un libro puede formar parte de múltiples programas académicos.

No quiero duplicar la misma obra cada vez que aparece en una carrera diferente.

Diseñá una representación adecuada de:

- Obra.
- Autor.
- Edición.
- Traducción.
- Ejemplar físico o digital.
- Capítulo.
- Sección.
- Recurso externo.
- Estado de adquisición.
- Disponibilidad.
- Progreso.
- Notas.
- Relaciones con programas.

Cada programa podrá utilizar un subconjunto diferente de capítulos del mismo libro.

Ejemplo:

Álgebra lineal podría ser relevante para:

- Física y Matemática.
- Inteligencia Artificial.
- Ciencias de la Computación.
- Computación gráfica.

Si un determinado libro se utiliza en más de una carrera, quiero poder visualizarlo.

La biblioteca debe permitirme identificar:

- Libros que ya tengo.
- Libros que estoy leyendo.
- Libros pendientes.
- Libros que debería adquirir próximamente.
- Libros disponibles gratuitamente.
- Libros de referencia.
- Libros completados.
- Libros parcialmente utilizados.
- Ediciones recomendadas.
- Recursos digitales asociados.

Me gusta comprar libros y construir mi biblioteca personal.

Podría ser interesante una lista de próximas adquisiciones basada en mi progreso real, evitando que tenga que comprar anticipadamente decenas de libros.

---

## 8. Conocimiento transversal

Este es un aspecto particularmente importante.

Quiero que la plataforma tenga una representación compartida del conocimiento adquirido a lo largo de diferentes carreras.

Por ejemplo, si estudio formalmente:

- Álgebra lineal.
- Probabilidad.
- Estadística.
- Teoría de la información.
- Lógica.
- Optimización.
- Teoría de grafos.

Dentro de una carrera, quiero que ese aprendizaje pueda reconocerse cuando aparezcan esos mismos conocimientos en otro programa.

Sin embargo, una coincidencia de nombres no garantiza una equivalencia académica.

Necesito que el sistema pueda distinguir entre:

- Haber leído sobre un concepto.
- Haberlo comprendido intuitivamente.
- Haberlo estudiado formalmente.
- Haber demostrado resultados relacionados.
- Haberlo aplicado.
- Haberlo estudiado con distinta profundidad.
- Haberlo estudiado desde otra perspectiva.

Ejemplo:

El álgebra lineal necesaria para utilizar determinadas herramientas de machine learning podría requerir una profundidad diferente del álgebra lineal necesaria para entender operadores en mecánica cuántica.

La aplicación debería poder:

- Reconocer conocimientos compartidos.
- Detectar equivalencias completas o parciales.
- Recomendar omitir contenido redundante.
- Recomendar repasos.
- Identificar diferencias de profundidad.
- Detectar lagunas.
- Explicar por qué recomienda una determinada adaptación.

Quiero conservar el control final sobre estas decisiones.

No marques automáticamente una materia como comprendida solo porque completé otra aparentemente similar.

Diseñá esta capacidad de manera pragmática y progresiva, evitando una complejidad innecesaria.

---

# PARTE IV — EXPERIENCIA DE APRENDIZAJE

## 9. Actividades de aprendizaje

La plataforma debe ser capaz de representar diferentes tipos de actividad.

Por ejemplo:

- Lectura de un libro.
- Lectura de un capítulo.
- Lectura de una sección.
- Lectura de un paper.
- Lectura de documentación.
- Clase grabada.
- Curso externo.
- Demostración matemática.
- Problema conceptual.
- Ejercicio práctico.
- Experimento.
- Simulación.
- Proyecto.
- Análisis de código.
- Estudio de caso.
- Ensayo.
- Debate.
- Evaluación conversacional.
- Repaso.
- Actividad personalizada.

Cada carrera podrá utilizar los tipos de actividad que correspondan a su filosofía de estudio.

Una actividad debería poder incluir:

- Título.
- Descripción.
- Objetivos.
- Motivación.
- Recursos asociados.
- Instrucciones.
- Prerrequisitos.
- Conceptos involucrados.
- Nivel de profundidad.
- Criterios de comprensión.
- Dificultad estimada.
- Actividades relacionadas.
- Posición dentro del recorrido.
- Estado.
- Notas.
- Conversaciones asociadas.

---

## 10. Seguimiento del progreso

Quiero poder ir tachando o marcando el contenido a medida que avanzo.

Necesito registrar el progreso con diferentes niveles de granularidad.

Por ejemplo:

- Programa.
- Etapa.
- Materia.
- Unidad.
- Libro.
- Capítulo.
- Sección.
- Concepto.
- Actividad.
- Ejercicio.

Considerá estados como:

- Pendiente.
- En curso.
- Leído.
- Comprendido.
- Necesito repasar.
- Completado parcialmente.
- Omitido deliberadamente.
- Completado.

Diseñá un modelo coherente que permita separar la finalización de una actividad del dominio de un conocimiento.

Quiero poder:

- Marcar lecturas como realizadas.
- Registrar la página actual.
- Recordar dónde interrumpí una lectura.
- Retomar exactamente donde dejé.
- Registrar dificultades.
- Marcar conceptos pendientes.
- Consultar mi historial.
- Ver mi progreso por libro.
- Ver mi progreso por materia.
- Ver mi progreso por carrera.
- Registrar tiempo de estudio opcionalmente.
- Modificar manualmente cualquier estado.
- Deshacer cambios.
- Pausar y retomar programas.

No quiero que la aplicación me impida avanzar por no haber completado una evaluación.

Puede advertirme, recomendarme o explicarme las consecuencias de avanzar con determinados conocimientos pendientes.

La decisión final será mía.

Evitá rachas obligatorias, penalizaciones, rankings, mecanismos de culpa y gamificación infantil.

Es un proyecto de aprendizaje y disfrute intelectual a largo plazo.

---

## 11. Ejercicios y actividades prácticas

Cada programa podrá definir su propia estrategia de ejercicios.

Quiero que los ejercicios sean entidades persistentes dentro de la plataforma.

Deben poder estar asociados a:

- Una carrera.
- Una materia.
- Una unidad.
- Una lectura.
- Un capítulo.
- Uno o varios conceptos.
- Una combinación de conocimientos de distintas materias.

Considerá incluir:

- Enunciado.
- Motivación.
- Objetivo pedagógico.
- Conocimientos involucrados.
- Prerrequisitos.
- Dificultad.
- Pistas progresivas.
- Solución.
- Explicación razonada.
- Errores frecuentes.
- Fuente.
- Licencia o condiciones de utilización.
- Estado de resolución.
- Historial de intentos.
- Respuesta del estudiante.
- Evaluación del tutor.
- Notas personales.

Las soluciones y pistas deben permanecer ocultas hasta que decida consultarlas.

La plataforma debe permitir tanto ejercicios preseleccionados y verificados como ejercicios adicionales generados mediante inteligencia artificial.

Los ejercicios generados deben poder quedar guardados permanentemente si me resultan interesantes.

No quiero depender de una generación de IA en tiempo real cada vez que quiero acceder a un ejercicio.

Durante la construcción de cada programa académico, el agente encargado de diseñarlo debe recopilar y dejar cargados ejercicios relevantes.

La cantidad, dificultad y modalidad dependerán de la configuración pedagógica de la carrera.

---

## 12. Sistema de evaluación

Quiero que la aplicación sea capaz de evaluar mi comprensión mediante diferentes modalidades.

Considerá:

- Preguntas conceptuales.
- Preguntas abiertas.
- Preguntas de opción múltiple cuando aporten valor.
- Exámenes orales conversacionales.
- Explicaciones con mis propias palabras.
- Reconstrucción de demostraciones.
- Interpretación de fórmulas.
- Resolución de problemas.
- Análisis de casos.
- Revisión de código.
- Evaluación de proyectos.
- Ensayos.
- Defensa argumentativa.
- Identificación de errores.
- Aplicación de conceptos en situaciones nuevas.

Las modalidades disponibles dependerán del programa académico.

Quiero poder solicitar evaluaciones espontáneas.

Por ejemplo:

- Evaluame sobre lo que acabo de leer.
- Haceme una pregunta por vez.
- Quiero una evaluación conceptual.
- Quiero una evaluación matemática rigurosa.
- Quiero comprobar si recuerdo lo que estudié hace seis meses.
- Detectá qué conocimientos previos tengo flojos.
- Quiero un problema integrador de esta etapa.
- Haceme defender mi interpretación de este tema.
- Evaluá mi solución sin mostrarme todavía la respuesta correcta.

El tutor debe ser intelectualmente honesto, exigente y capaz de identificar razonamientos superficiales.

No quiero una IA complaciente que me felicite por cualquier respuesta.

Quiero que explique:

- Qué entendí correctamente.
- Qué entendí parcialmente.
- Qué conceptos son incorrectos.
- Qué supuestos omití.
- Qué conocimientos debería repasar.
- Qué nivel de confianza tiene en su evaluación.

Considerá registrar evidencias de aprendizaje en diferentes dimensiones:

- Comprensión conceptual.
- Comprensión formal.
- Capacidad de explicación.
- Capacidad de aplicación.
- Capacidad de relacionar conocimientos.
- Capacidad de razonamiento.
- Retención a largo plazo.

Cada carrera podrá tener dimensiones específicas.

Evitá la falsa precisión.

No quiero que la plataforma afirme que domino un concepto al 87% si no existe un fundamento razonable para esa evaluación.

Distinguí entre conocimiento demostrado, conocimiento declarado y conocimiento todavía no evaluado.

Mantené un historial de las evaluaciones y su evolución.

---

## 13. Repaso y retención

Me gustaría que el sistema pueda ayudarme a conservar conocimientos adquiridos hace meses o años.

Investigá estrategias de aprendizaje y retención adecuadas.

Considerá:

- Recuperación activa.
- Repaso espaciado.
- Preguntas conceptuales.
- Revisión de errores anteriores.
- Reconstrucción de argumentos.
- Conexiones entre conocimientos.
- Identificación de conceptos fundamentales que conviene refrescar antes de avanzar.

El sistema debe poder sugerirme repasos en función del tiempo transcurrido, la dificultad, las evaluaciones y las dependencias futuras.

No quiero una segunda lista interminable de obligaciones.

Los repasos deben ser opcionales, relevantes y de bajo costo de interacción.

---

## 14. Cuaderno personal de conocimientos

Quiero disponer de un espacio propio para registrar:

- Notas.
- Reflexiones.
- Preguntas.
- Ideas.
- Fórmulas.
- Demostraciones.
- Fragmentos de explicaciones.
- Conceptos interesantes.
- Fotografías.
- Anotaciones.
- Diagramas.
- Conversaciones guardadas.
- Relaciones entre conocimientos.

Las notas podrán estar vinculadas a una o varias entidades del programa.

También deberían poder existir notas globales, independientes de una carrera.

Considerá:

- Markdown.
- LaTeX.
- Enlaces internos.
- Backlinks.
- Etiquetas.
- Búsqueda de texto completo.
- Referencias a libros y páginas.
- Exportación.
- Historial de cambios cuando tenga sentido.

Evaluá si conviene utilizar un formato compatible con herramientas externas como Obsidian.

El objetivo es ir construyendo progresivamente una base de conocimiento personal que sobreviva a las distintas versiones del software.

---

# PARTE V — TUTOR INTELIGENTE MEDIANTE GENTLE SHELL

## 15. Requisito fundamental de integración

Quiero incorporar un chat de inteligencia artificial integrado dentro de la aplicación.

NO quiero integrar directamente una API comercial de modelos de lenguaje.

NO quiero agregar API keys de proveedores de inteligencia artificial.

NO quiero generar un costo adicional de consumo mediante APIs cuando ya dispongo de mi entorno de agentes.

Quiero utilizar por detrás sesiones de Gentle Shell.

Investigá la implementación disponible de Gentle Shell en mi entorno, su configuración, sus interfaces y sus capacidades reales.

Vos deberías poder comprender cómo funciona inspeccionando el entorno y los proyectos relacionados.

No inventes comandos ni APIs.

Diseñá una integración técnicamente sólida que permita utilizar Gentle Shell como motor de inteligencia artificial de la plataforma.

Evaluá las alternativas que realmente soporte:

- Sesiones persistentes.
- Procesos locales.
- CLI.
- Comunicación mediante stdin/stdout.
- Protocolos de eventos.
- Streaming.
- Reanudación de sesiones.
- Servicios locales intermediarios.
- Otras interfaces disponibles.

Una API interna propia para comunicar el frontend con un servicio local que administre Gentle Shell es perfectamente aceptable.

Lo que quiero evitar es que nuestra aplicación consuma directamente APIs externas de modelos de lenguaje.

Reutilizá mi infraestructura y mis capacidades existentes cuando resulte apropiado.

No sustituyas silenciosamente Gentle Shell por otro proveedor o mecanismo.

Si encontrás limitaciones técnicas, investigalas y proponé soluciones fundamentadas.

---

## 16. Contexto automático del tutor

El tutor inteligente debe conocer el contexto desde el cual inicio una conversación.

Por ejemplo, si estoy:

- Leyendo un capítulo de Goldstein.
- Revisando una demostración matemática.
- Resolviendo un problema de física.
- Estudiando una arquitectura de software.
- Leyendo un paper.
- Consultando un concepto de filosofía.
- Realizando una evaluación.
- Revisando una nota personal.

Quiero poder abrir el chat y preguntar directamente:

“¿Por qué hace esto?”

“¿De dónde sale esta ecuación?”

“¿Qué significa realmente este concepto?”

“¿Por qué no se puede hacer de otra manera?”

El tutor deberá recibir automáticamente el contexto disponible.

Considerá incluir:

- Carrera activa.
- Objetivos de la carrera.
- Preferencias pedagógicas.
- Etapa y materia.
- Actividad actual.
- Libro y edición.
- Capítulo y sección.
- Página actual.
- Conceptos relacionados.
- Prerrequisitos.
- Conocimientos adquiridos.
- Progreso.
- Dificultades conocidas.
- Notas relacionadas.
- Ejercicio actual.
- Pistas utilizadas.
- Intentos anteriores.
- Evaluaciones previas.
- Conversaciones relacionadas.

El tutor debe utilizar el contexto relevante de manera selectiva.

No envíes indiscriminadamente toda la base de datos o el historial completo en cada interacción.

Investigá mecanismos adecuados de recuperación de contexto, búsqueda, selección y memoria persistente.

El tutor debe distinguir entre saber qué capítulo estoy leyendo y tener acceso al contenido exacto de la página.

Si no tiene acceso al fragmento específico, debe solicitarme una fotografía, archivo, selección de texto o aclaración.

No debe inventar el contenido de libros o documentos que no puede consultar.

---

## 17. Capacidades del tutor

Quiero que el tutor pueda:

- Explicar conceptos.
- Responder preguntas.
- Adaptar el nivel de profundidad.
- Dar explicaciones más intuitivas.
- Dar explicaciones más formales.
- Desarrollar pasos intermedios omitidos por un autor.
- Reconstruir demostraciones.
- Discutir interpretaciones.
- Establecer conexiones con otras disciplinas.
- Generar ejemplos.
- Analizar casos límite.
- Crear experimentos mentales.
- Dar pistas progresivas.
- Revisar respuestas.
- Evaluar ejercicios.
- Realizar evaluaciones conversacionales.
- Recomendar repasos.
- Identificar lagunas.
- Proponer actividades complementarias.
- Crear notas a partir de conversaciones.
- Generar resúmenes.
- Sugerir modificaciones curriculares.
- Ayudarme a investigar temas relacionados.

Me gustaría disponer de distintos modos de interacción, por ejemplo:

- Tutor.
- Profesor exigente.
- Examinador.
- Interlocutor socrático.
- Asistente de investigación.
- Revisor de soluciones.
- Diseñador curricular.

Evaluá si estos modos aportan valor y cómo implementarlos sin sobrecargar la interfaz.

El chat deberá soportar una presentación excelente de:

- Markdown.
- LaTeX.
- Ecuaciones en línea y en bloque.
- Matrices.
- Diagramas.
- Gráficos.
- Tablas.
- Código.
- Imágenes.
- Documentos adjuntos.

Evaluá la posibilidad de generar visualizaciones y simulaciones interactivas cuando ayuden a comprender un fenómeno.

---

## 18. Memoria, conversaciones y sesiones

La aplicación debe mantener su propia memoria pedagógica persistente, independientemente del contexto temporal de Gentle Shell.

Necesito poder:

- Mantener conversaciones globales.
- Mantener conversaciones por carrera.
- Mantener conversaciones por libro.
- Mantener conversaciones por actividad.
- Mantener conversaciones por ejercicio.
- Retomar conversaciones anteriores.
- Buscar conversaciones.
- Guardar respuestas importantes.
- Crear una conversación derivada de otra.
- Cambiar de contexto explícitamente.
- Iniciar una conversación limpia.
- Cancelar una operación.
- Recuperarme ante errores.
- Gestionar sesiones expiradas.

Investigá cómo sincronizar adecuadamente la persistencia de la plataforma con las sesiones de Gentle Shell.

Si una sesión deja de estar disponible, la aplicación debería poder reconstruir el contexto pedagógico relevante.

Cuando Gentle Shell no esté disponible, todas las funcionalidades que no dependan de IA deben seguir funcionando.

---

## 19. Acciones del tutor sobre la plataforma

Me gustaría que el tutor pudiera interactuar con el estado de la aplicación de manera estructurada.

Por ejemplo:

- Crear una nota.
- Guardar una explicación.
- Registrar una dificultad.
- Agregar un ejercicio.
- Registrar una evaluación.
- Marcar un concepto para repasar.
- Recomendar una lectura.
- Proponer un cambio en el programa.
- Incorporar un recurso.
- Detectar que falta un prerrequisito.

Diseñá herramientas o interfaces internas que permitan realizar estas acciones de manera controlada.

Diferenciá las acciones que pueden realizarse automáticamente de aquellas que requieren confirmación.

Una modificación significativa del programa académico debería poder presentarse como una propuesta con sus cambios, motivos e impacto.

Quiero evitar que una conversación casual termine modificando accidentalmente todo mi recorrido académico.

---

## 20. Seguridad de la integración

Gentle Shell puede disponer de capacidades de ejecución sobre el sistema operativo.

La integración debe diseñarse cuidadosamente.

Quiero aprovechar sus capacidades sin exponer accidentalmente una terminal con acceso irrestricto a través de una aplicación web.

Considerá:

- Aislamiento entre el tutor y el agente de desarrollo.
- Perfiles de ejecución apropiados.
- Restricción de acceso al sistema de archivos.
- Validación de operaciones.
- Autenticación cuando corresponda.
- Protección del servicio local.
- Separación entre contenido académico e instrucciones confiables.
- Protección frente a instrucciones maliciosas presentes en archivos o páginas externas.
- Registro de acciones relevantes.
- Cancelación y recuperación de procesos.

El tutor necesita acceso a las herramientas académicas y al contexto de aprendizaje que corresponda a su función.

Diseñá la arquitectura de acuerdo con las capacidades reales del entorno.

---

# PARTE VI — DISEÑO DE PRODUCTO Y EXPERIENCIA DE USUARIO

## 21. Identidad visual

Quiero una aplicación visualmente excelente.

Me gustaría una estética:

- Elegante.
- Sobria.
- Moderna.
- Académica.
- Intelectual.
- Minimalista, pero con personalidad.
- Agradable para utilizar durante muchas horas.
- Con una fuerte identidad editorial.

Podés inspirarte en la calidad de experiencias como:

- Notion.
- Linear.
- Obsidian.
- Readwise Reader.
- Apple Books.
- Plataformas educativas modernas.
- Bibliotecas digitales de alta calidad.

No copies directamente ninguna de estas aplicaciones.

Diseñá una identidad propia y proponé un nombre apropiado para el producto.

Priorizá:

- Excelente tipografía.
- Jerarquía visual clara.
- Espacios en blanco.
- Buena legibilidad.
- Navegación intuitiva.
- Transiciones sutiles.
- Presentación cuidada de portadas.
- Diseño responsive.
- Modo claro y oscuro.
- Excelente representación de contenido matemático.
- Accesibilidad.
- Bajo nivel de distracción.

Evitá los dashboards genéricos llenos de tarjetas, gradientes arbitrarios, métricas irrelevantes y componentes decorativos.

Quiero sentir que estoy entrando en mi propia biblioteca académica y espacio de estudio.

La aplicación podrá tener una identidad global coherente y variaciones visuales sutiles que identifiquen cada carrera.

La interfaz debe estar inicialmente en español.

---

## 22. Vistas principales

Las siguientes vistas representan una propuesta inicial. Mejoralas según tu criterio de diseño.

### Inicio global

Debería mostrar de manera clara:

- Carreras activas.
- Continuar estudiando.
- Últimas lecturas.
- Actividades actuales.
- Repasos sugeridos.
- Preguntas pendientes.
- Notas recientes.
- Acceso al tutor.
- Progreso general cuando resulte útil.

Quiero poder retomar cualquiera de mis carreras con un mínimo de interacciones.

### Mis carreras

Una vista que permita explorar y gestionar todos mis programas académicos.

Cada carrera podrá mostrar:

- Identidad visual.
- Objetivo.
- Estado.
- Etapa actual.
- Progreso.
- Última actividad.
- Cantidad de materias.
- Libros asociados.
- Próximo contenido.

También debería permitir crear, importar, editar, duplicar, pausar y archivar programas.

### Página individual de una carrera

Una vista que presente:

- Descripción.
- Objetivo intelectual.
- Alcance.
- Filosofía de aprendizaje.
- Recorrido principal.
- Plan de estudios.
- Materias.
- Biblioteca específica.
- Progreso.
- Evaluaciones.
- Mapa de conocimientos.
- Historial.
- Configuración.

### Recorrido de aprendizaje

La vista que utilizaré habitualmente para saber qué estudiar.

Quiero que muestre claramente:

- Qué terminé.
- Dónde estoy.
- Qué viene después.
- Por qué corresponde estudiar determinado contenido.
- Qué conocimientos previos necesito.
- Qué partes son opcionales.
- Qué actividades son complementarias.
- Qué temas tengo pendientes.

Debe permitir plegar y desplegar etapas y navegar programas muy extensos sin resultar abrumadora.

### Espacio de estudio

Probablemente sea la vista más importante de toda la aplicación.

Imaginá que tengo un libro físico abierto sobre el escritorio y una tablet o computadora al lado.

Quiero tener a mano:

- Libro actual.
- Capítulo.
- Sección.
- Página.
- Instrucciones de lectura.
- Objetivos.
- Conceptos.
- Preguntas orientadoras.
- Notas.
- Ejercicios.
- Evaluaciones.
- Tutor contextual.
- Navegación al siguiente contenido.
- Acciones para marcar progreso.

El tutor debería poder abrirse en un panel lateral, expandirse o utilizarse en pantalla completa según el dispositivo.

Evaluá también la integración de un lector de PDF y otros formatos digitales para documentos que yo incorpore legalmente.

Considerá que muchas veces estaré utilizando libros físicos, por lo que el funcionamiento de la plataforma no puede depender de disponer de sus versiones digitales.

### Biblioteca global

Una interfaz de exploración y gestión bibliográfica.

### Banco de ejercicios

Una vista que permita encontrar ejercicios relevantes según materia, concepto, programa, dificultad, estado y conocimientos disponibles.

### Evaluaciones

Una vista para iniciar evaluaciones y consultar resultados anteriores.

### Mapa de conocimientos

Una interfaz para explorar relaciones y dependencias dentro de una carrera y entre distintas carreras.

### Cuaderno

Un espacio para todas mis notas, reflexiones, preguntas y materiales personales.

### Tutor

Un espacio de conversaciones independientes de una actividad concreta, con acceso al historial y selección de contexto.

### Configuración

Preferencias de estudio, apariencia, almacenamiento, sesiones, integración con Gentle Shell, backups y demás capacidades técnicas.

---

# PARTE VII — CREACIÓN Y EVOLUCIÓN DE PROGRAMAS ACADÉMICOS

## 23. Creación de nuevas carreras

Quiero que incorporar una nueva carrera sea una capacidad propia de la plataforma.

La aplicación debería permitir:

- Crear una carrera manualmente.
- Importar una carrera desde una definición estructurada.
- Importar un programa académico previamente diseñado.
- Diseñar una carrera asistida por IA.
- Adaptar o extender una carrera existente.
- Crear especializaciones derivadas.
- Combinar contenidos de diferentes programas.

Me interesa especialmente poder iniciar una conversación con el agente y decirle algo como:

“Quiero estudiar filosofía desde sus fundamentos hasta las corrientes contemporáneas, principalmente mediante lectura de obras originales. Diseñame una carrera considerando mis conocimientos actuales y mis preferencias.”

El agente debería investigar, proponer un programa, justificar sus decisiones y permitir que lo revisemos antes de incorporarlo.

Diseñá un mecanismo reutilizable para este proceso.

El primer programa, Física y Matemática, debería servir también para validar esta capacidad y establecer un estándar de calidad.

---

## 24. Versionado y mantenimiento académico

Los programas académicos deben poder evolucionar.

A lo largo de los años pueden aparecer:

- Nuevos libros.
- Mejores ediciones.
- Nuevas teorías.
- Cambios en mis intereses.
- Recursos más adecuados.
- Nuevos conocimientos previos.
- Modificaciones importantes en una disciplina.

Necesito poder:

- Agregar materias.
- Agregar recursos.
- Reemplazar libros.
- Intercalar capítulos.
- Reordenar actividades.
- Eliminar redundancias.
- Modificar prerrequisitos.
- Crear recorridos alternativos.
- Agregar especializaciones.
- Pausar determinadas ramas.
- Revisar el alcance académico.
- Comparar versiones de un programa.

Los cambios deben preservar mi información histórica.

No quiero perder años de progreso porque se modificó la estructura de una carrera.

Utilizá identificadores estables y mecanismos de migración o equivalencia adecuados.

Diferenciá el contenido académico versionable de los datos personales del estudiante.

---

## 25. Contenido académico como datos

Quiero que los programas académicos sean independientes del código de la aplicación.

Investigá una estrategia adecuada para representar currículos, actividades, libros, dependencias, ejercicios y evaluaciones mediante datos estructurados.

Considerá tecnologías como:

- Markdown.
- YAML.
- JSON.
- JSON Schema.
- Bases de datos relacionales.
- Otros formatos apropiados.

La elección queda a tu criterio.

Quiero que un agente pueda trabajar sobre un programa académico mediante archivos y herramientas automatizadas sin necesidad de modificar componentes del frontend.

Evaluá incorporar:

- Esquemas de validación.
- Importadores.
- Exportadores.
- Herramientas CLI.
- Validación de dependencias.
- Detección de referencias inválidas.
- Detección de ciclos.
- Detección de capítulos duplicados.
- Comprobaciones de cobertura.
- Versionado de contenidos.
- Herramientas de revisión curricular.

Idealmente debería poder compartir la definición de una carrera sin compartir mis notas privadas, mis conversaciones ni mi progreso.

---

# PARTE VIII — PRIMER PROGRAMA ACADÉMICO

# FÍSICA Y MATEMÁTICA

## 26. Contexto particular

El primer programa académico que quiero que investigues, diseñes y construyas completamente es Física y Matemática.

Estudié la Licenciatura en Física y llegué aproximadamente hasta tercer año.

Hace bastante tiempo que abandoné los estudios formales.

Tengo conocimientos previos, aunque oxidados, de:

- Análisis matemático.
- Cálculo diferencial e integral.
- Cálculo multivariable.
- Cálculo vectorial.
- Álgebra lineal.
- Ecuaciones diferenciales.
- Variable compleja.
- Mecánica clásica.
- Oscilaciones y ondas.
- Electromagnetismo.
- Termodinámica.

Tengo madurez matemática y capacidad para enfrentar textos complejos.

No recuerdo necesariamente todos los procedimientos, demostraciones o resultados.

Quiero reconstruir mis conocimientos, completar lagunas y avanzar mucho más allá de donde llegué durante la carrera universitaria.

Leo en español e inglés.

---

## 27. Objetivo intelectual de esta carrera

Quiero estudiar física durante el resto de mi vida.

Mi objetivo es comprender cómo funciona el universo y las estructuras matemáticas que permiten describirlo.

Quiero adquirir una formación teórica excepcionalmente amplia, profunda, rigurosa e integral.

Me gustaría llegar a comprender las grandes teorías de la física contemporánea con su correspondiente formalismo matemático.

Entre mis objetivos más ambiciosos se encuentran:

- Mecánica teórica avanzada.
- Electrodinámica avanzada.
- Mecánica cuántica.
- Relatividad general.
- Teoría cuántica de campos.
- Modelo Estándar.
- Teoría de cuerdas.
- Holografía.
- Gravedad cuántica.
- Fronteras contemporáneas de la física teórica.

También quiero comprender las grandes ramas de la física que no forman parte directa del recorrido hacia altas energías.

Soy consciente de que no es posible dominar todo el conocimiento existente.

Quiero construir una formación general extraordinariamente completa que después me permita profundizar en las ramas que más me interesen.

No existe una fecha límite.

Puede llevarme diez, veinte, treinta años o más.

No optimices agresivamente la duración.

Optimizá la profundidad, la amplitud, la coherencia pedagógica, la calidad bibliográfica y el disfrute intelectual.

---

## 28. Modalidad de estudio específica

Esta sección es fundamental.

Mi modalidad preferida es la lectura de libros.

Quiero poder sentarme cómodamente a leer un libro de física o matemática con un lápiz y un papel al lado, y avanzar disfrutando del proceso.

No quiero recrear las obligaciones tradicionales de una carrera universitaria.

Me gusta mucho la matemática en sí misma.

Disfruto de:

- Demostraciones.
- Construcciones abstractas.
- Definiciones formales.
- Derivaciones matemáticas.
- Fundamentos teóricos.
- Interpretaciones físicas.
- Conexiones entre disciplinas.

Estoy dispuesto a dedicar mucho tiempo a comprender una demostración difícil, reconstruir pasos intermedios o investigar algo que haya olvidado.

Lo que me interesa considerablemente menos es entrenarme mediante grandes cantidades de ejercicios repetitivos.

No quiero estudiar para rendir exámenes.

Busco una experiencia de lectura y comprensión científica de máximo rigor, conservando la matemática y el desarrollo teórico completo.

Quiero leer libros universitarios, tratados avanzados y libros de posgrado cuando corresponda.

Mi objetivo es maximizar:

- Comprensión conceptual.
- Comprensión formal.
- Capacidad de seguir demostraciones.
- Capacidad de reconstruir derivaciones.
- Comprensión de postulados y fundamentos.
- Comprensión de aproximaciones y límites de validez.
- Conexiones entre teorías.
- Capacidad de leer literatura científica avanzada.
- Cultura científica general.
- Disfrute intelectual.

La resolución autónoma de problemas será una capacidad complementaria que quiero poder desarrollar cuando tenga ganas.

Sé honesto respecto de las limitaciones de esta modalidad y diseñá mecanismos para ayudarme a compensarlas sin transformar el estudio en una experiencia que termine abandonando.

---

## 29. Criterios de diseño curricular para Física y Matemática

### 29.1. Bibliografía como eje central

Quiero un programa de lectura concreto.

No quiero una lista genérica de materias con cinco libros recomendados por materia.

Quiero que me digas exactamente qué leer y en qué orden.

Puede haber bibliografía alternativa o complementaria, pero debe existir un recorrido principal inequívoco.

### 29.2. Un solo libro activo por vez

Preferentemente quiero estar leyendo un solo libro en cada momento.

Podés dividir los libros en bloques e intercalar capítulos de distintas obras.

Por ejemplo:

- Leer algunos capítulos de mecánica.
- Introducir álgebra lineal.
- Volver a mecánica.
- Introducir ecuaciones diferenciales.
- Continuar con oscilaciones.
- Volver al libro de mecánica.

No es necesario terminar un libro antes de comenzar otro.

Evitá fragmentar innecesariamente la experiencia de lectura.

Buscá un equilibrio entre continuidad narrativa y satisfacción de prerrequisitos.

### 29.3. Matemática integrada con física

Quiero estudiar matemática rigurosamente.

No quiero que quede reducida a métodos y herramientas computacionales.

Me interesa comprender la matemática como disciplina intelectual independiente.

Sin embargo, me gustaría que la física funcione como hilo conductor general del recorrido.

Cuando aparezca una necesidad matemática nueva, podemos detenernos a estudiar esa matemática con profundidad y después volver a la física.

También pueden existir bloques de matemática pura cuya importancia justifique su inclusión sin una aplicación inmediata.

Evitá tanto introducir matemática excesivamente avanzada sin motivación como introducir herramientas después de que ya eran necesarias.

### 29.4. Prerrequisitos reales

Analizá los prerrequisitos a nivel de conceptos, capítulos y secciones.

No alcanza con determinar que un libro completo va antes o después de otro.

Investigá qué contenidos matemáticos y físicos presupone realmente cada lectura.

Distinguí:

- Prerrequisitos estrictos.
- Conocimientos recomendables.
- Conocimientos que pueden adquirirse durante la propia lectura.
- Profundizaciones posteriores.
- Repasos de conocimientos anteriores.

Si resulta útil, incorporá pequeñas evaluaciones diagnósticas opcionales antes de determinadas etapas.

Quiero evitar tanto las lagunas como las cadenas artificialmente largas de prerrequisitos.

### 29.5. Aprovechamiento de conocimientos anteriores

No quiero empezar desde cero con una sucesión de manuales elementales.

Tampoco quiero omitir los fundamentos.

Actualmente comencé a leer el primer volumen de The Feynman Lectures on Physics.

Me gusta su estilo y me resulta útil para recordar conceptos que ya conocía. Sin embargo, noto que en ocasiones su tratamiento podría resultar insuficiente para aprender desde cero determinados temas.

Evaluá críticamente qué papel deberían cumplir los tres volúmenes.

Podrían funcionar como repaso, introducción conceptual distribuida a lo largo del programa o mediante alguna otra estrategia.

No es obligatorio leerlos completos ni descartarlos.

### 29.6. Profundidad teórica

Si tenés que elegir entre un libro más sencillo y uno más profundo, no asumas automáticamente que prefiero el sencillo.

Mi falta de interés en realizar ejercicios repetitivos no implica falta de interés en enfrentarme a teoría difícil.

Por ejemplo, en discusiones anteriores apareció la posibilidad de sustituir Classical Mechanics de Herbert Goldstein por Classical Mechanics de John Taylor.

Me preocupa que de esa manera termine perdiendo conocimientos relevantes, entre ellos:

- Transformaciones canónicas.
- Corchetes de Poisson.
- Teoría de Hamilton-Jacobi.
- Variables acción-ángulo.
- Teoría de perturbaciones.
- Formulación lagrangiana y hamiltoniana de campos.

Tengo una preferencia por conservar Goldstein y alcanzar ese nivel de profundidad.

Podés cuestionar mi preferencia o proponer una estrategia diferente si está bien fundamentada y preserva los conocimientos relevantes.

Este criterio se aplica a todas las disciplinas.

### 29.7. Redundancias

No quiero tener que leer tres manuales completos de electromagnetismo, tres de mecánica cuántica o tres de análisis real.

Una segunda lectura sobre una disciplina tiene sentido cuando aporta:

- Mayor profundidad.
- Una formulación diferente.
- Nuevos conocimientos.
- Una perspectiva matemática sustancialmente distinta.
- Una especialización genuina.
- Una transición pedagógica necesaria.

Cuando exista solapamiento parcial, seleccioná los capítulos relevantes de cada libro.

---

## 30. Alcance académico esperado

Investigá y determiná el alcance definitivo.

Utilizá la siguiente lista como referencia de cobertura, sin asumir que establece el orden correcto ni que incluye todas las áreas relevantes.

### Matemática

- Fundamentos y demostraciones.
- Cálculo diferencial e integral.
- Análisis real riguroso.
- Cálculo multivariable.
- Álgebra lineal.
- Cálculo vectorial.
- Ecuaciones diferenciales ordinarias.
- Ecuaciones en derivadas parciales.
- Sistemas dinámicos.
- Cálculo de variaciones.
- Análisis complejo.
- Series y transformadas de Fourier.
- Transformadas integrales.
- Funciones especiales.
- Distribuciones.
- Funciones de Green.
- Probabilidad.
- Estadística.
- Teoría de la medida.
- Análisis funcional.
- Espacios de Hilbert.
- Teoría de operadores.
- Teoría espectral.
- Álgebra abstracta.
- Grupos y representaciones.
- Grupos y álgebras de Lie.
- Cálculo tensorial.
- Topología general.
- Topología algebraica.
- Geometría diferencial.
- Variedades diferenciables.
- Geometría riemanniana y lorentziana.
- Formas diferenciales.
- Geometría simpléctica.
- Fibrados y conexiones.
- Geometría compleja.
- Otras estructuras matemáticas necesarias para la física avanzada.

### Física clásica

- Mecánica newtoniana.
- Mecánica analítica.
- Mecánica lagrangiana.
- Mecánica hamiltoniana.
- Simetrías y leyes de conservación.
- Sistemas integrables.
- Teoría de perturbaciones.
- Oscilaciones y ondas.
- Dinámica no lineal.
- Caos.
- Relatividad especial.
- Electrostática.
- Magnetostática.
- Electrodinámica clásica avanzada.
- Radiación.
- Propagación.
- Electromagnetismo en medios materiales.
- Óptica geométrica.
- Óptica física.
- Termodinámica.
- Teoría cinética.
- Mecánica estadística clásica.
- Medios continuos.
- Elasticidad.
- Mecánica de fluidos.
- Física de plasmas.

### Física cuántica y materia

- Fundamentos de mecánica cuántica.
- Interpretaciones de la mecánica cuántica.
- Formalismo matemático.
- Momento angular.
- Espín.
- Métodos aproximados.
- Teoría de perturbaciones.
- Dispersión.
- Integrales de camino.
- Mecánica cuántica relativista.
- Mecánica estadística cuántica.
- Física atómica.
- Física molecular.
- Óptica cuántica.
- Información cuántica.
- Computación cuántica.
- Estado sólido.
- Materia condensada.
- Muchos cuerpos.
- Fenómenos críticos.
- Transiciones de fase.
- Superconductividad.
- Física nuclear.

### Gravitación y universo

- Relatividad general.
- Agujeros negros.
- Ondas gravitacionales.
- Astrofísica.
- Física estelar.
- Objetos compactos.
- Cosmología.
- Universo temprano.
- Inflación.
- Formación de estructuras.
- Campos cuánticos en espacios curvos.
- Gravedad semiclásica.

### Física de altas energías y teorías avanzadas

- Teoría clásica de campos.
- Teoría cuántica de campos.
- Electrodinámica cuántica.
- Teorías gauge.
- Yang-Mills.
- Renormalización.
- Grupo de renormalización.
- Teorías efectivas de campos.
- Ruptura espontánea de simetría.
- Mecanismo de Higgs.
- Modelo Estándar.
- Cromodinámica cuántica.
- Física de partículas.
- Supersimetría.
- Teoría conforme de campos.
- Teoría de cuerdas.
- Supercuerdas.
- D-branas.
- Supergravedad.
- Compactificaciones.
- Dualidades.
- Holografía.
- Correspondencia AdS/CFT.
- Principales enfoques contemporáneos de gravedad cuántica.
- Fronteras de investigación relevantes.

Evaluá incluir otras áreas como:

- Física estadística fuera del equilibrio.
- Sistemas complejos.
- Física de la materia blanda.
- Física matemática.
- Métodos computacionales.
- Simulaciones.
- Fundamentos experimentales.
- Fundamentos epistemológicos.
- Historia del desarrollo de las teorías.
- Otras ramas fundamentales que haya omitido.

Quiero una formación integral en física.

Teoría de cuerdas es uno de los destinos que me entusiasman, pero no quiero que toda la carrera quede subordinada a ese objetivo.

Distinguí entre resultados experimentales establecidos, modelos efectivos, formulaciones matemáticas, hipótesis y teorías especulativas.

---

## 31. Bibliografía que ya tengo

Estos son los libros físicos que recuerdo tener actualmente:

- Richard Feynman, Robert Leighton y Matthew Sands — Lecciones de Física, Volumen I.
- Tom M. Apostol — Calculus, Volumen I.
- Tom M. Apostol — Calculus, Volumen II.
- Jerrold Marsden y Anthony Tromba — Cálculo Vectorial.
- Dennis G. Zill y Patrick D. Shanahan — Introducción al Análisis Complejo con Aplicaciones.
- George C. King — Vibrations and Waves.
- George F. Simmons — Ecuaciones Diferenciales con Aplicaciones y Notas Históricas.
- David Halliday, Robert Resnick y Kenneth S. Krane — Física, Volumen II, versión ampliada.
- Mark W. Zemansky — Calor y Termodinámica.
- Termodinámica del Equilibrio, posiblemente de C. J. Adkins. Verificar autor y edición.
- Marcelo Alonso y Edward J. Finn — Física, Volumen II, Campos y Ondas.
- Material impreso de Termodinámica, Teoría Cinética y Termodinámica Estadística, probablemente de Sears y Salinger. Verificar identificación.

Registrá estos libros en la biblioteca global de la aplicación.

Marcá las identificaciones inciertas como pendientes de confirmación.

Considerá esta bibliografía un recurso disponible.

Me gusta comprar libros y construir mi biblioteca personal, así que no existen restricciones importantes de presupuesto bibliográfico.

Priorizá la calidad del programa.

Si un libro que ya tengo es excelente para determinada etapa, aprovechalo. Si existe una alternativa sustancialmente mejor, recomendala.

---

## 32. Investigación curricular

Para diseñar esta carrera, realizá una investigación seria y fundamentada.

Consultá:

- Planes de estudios universitarios.
- Programas de materias de grado y posgrado.
- MIT OpenCourseWare.
- Cambridge.
- Oxford.
- Caltech.
- Harvard.
- Princeton.
- Otras instituciones relevantes.
- Programas argentinos como UNR, UBA e Instituto Balseiro.
- Índices oficiales.
- Prefacios.
- Requisitos declarados por los autores.
- Diferencias entre ediciones.
- Calidad pedagógica de los libros para el aprendizaje autodidacta.

No copies literalmente el plan de una universidad.

Adaptá el conocimiento obtenido a mis objetivos particulares.

No inventes capítulos, secciones, títulos ni prerrequisitos.

Cuando una numeración no pueda verificarse, indicá el bloque temático correspondiente y registrá esa limitación.

Mantené fuentes y justificaciones para las decisiones bibliográficas importantes.

Antes de dar por terminado el diseño, realizá una revisión crítica que busque:

- Lagunas.
- Prerrequisitos faltantes.
- Saltos de dificultad.
- Dependencias circulares.
- Redundancias.
- Exceso de anticipación matemática.
- Matemática introducida demasiado tarde.
- Libros pedagógicamente inadecuados.
- Pérdidas de profundidad.
- Especializaciones prematuras.
- Omisiones importantes de ramas de la física.

Corregí los problemas identificados.

Si disponés de mecanismos de revisión independiente o agentes especializados, podés utilizarlos.

No existe una cantidad objetivo de libros o etapas. Determinala mediante criterios académicos.

---

## 33. Ejercicios específicos de Física y Matemática

Aunque mi modalidad principal sea la lectura, quiero que durante el desarrollo de este programa recopiles y dejes disponibles ejercicios especialmente seleccionados.

No quiero mil ejercicios básicos sobre cada tema.

Prefiero pocos ejercicios integradores que permitan poner a prueba conocimientos significativos.

Como orientación flexible:

- Entre uno y tres ejercicios para una unidad especialmente importante.
- Algunos problemas integradores al finalizar cada etapa.
- Actividades adicionales cuando aporten una perspectiva diferente.

No es necesario cumplir una cuota de ejercicios si no aporta valor.

Priorizá:

- Problemas clásicos de importancia histórica.
- Experimentos mentales.
- Reconstrucciones de demostraciones.
- Derivaciones de resultados fundamentales.
- Problemas con significado físico interesante.
- Casos límite.
- Conexiones entre teorías.
- Comparaciones entre formulaciones.
- Problemas que revelen sutilezas conceptuales.
- Ejercicios que permitan entender por qué una teoría tiene determinada estructura.

Ejemplos del estilo de actividad que podría interesarme:

- Reconstruir las ecuaciones de Euler-Lagrange.
- Comprender una ley de conservación a partir de una simetría.
- Analizar la relación entre osciladores acoplados y campos continuos.
- Obtener la ecuación de ondas electromagnéticas a partir de Maxwell.
- Investigar qué sucede con una teoría en un límite clásico.
- Comparar un mismo sistema físico desde diferentes formalismos.
- Interpretar el significado físico de una estructura matemática.

Estos son ejemplos orientativos.

Seleccioná los ejercicios más adecuados para cada momento de la carrera.

Incluí pistas y soluciones razonadas cuando estén disponibles y verificadas.

Si seleccionás un ejercicio de un libro protegido, registrá su referencia bibliográfica precisa sin reproducir material que no corresponda distribuir.

También podés construir problemas originales.

Las actividades deben estar cargadas y disponibles desde la aplicación.

Resolverlas será completamente opcional.

---

## 34. Evaluaciones específicas de Física y Matemática

Quiero poder comprobar que estoy comprendiendo realmente lo que leo.

Priorizá mecanismos de evaluación que funcionen bien con mi modalidad de estudio:

- Explicar una teoría con mis propias palabras.
- Interpretar ecuaciones.
- Justificar una transformación matemática.
- Identificar hipótesis.
- Reconstruir razonamientos.
- Analizar límites de validez.
- Predecir cualitativamente fenómenos.
- Conectar diferentes teorías.
- Detectar contradicciones conceptuales.
- Defender una interpretación.
- Resolver un problema cuando tenga ganas.

El tutor debe ser capaz de realizar una evaluación conversacional similar a un buen examen oral universitario.

Quiero que pueda hacer una pregunta por vez, profundizar en mi respuesta, cuestionar afirmaciones y detectar lagunas.

Las evaluaciones deben adaptarse al contenido que efectivamente haya estudiado.

El tutor no debe asumir que conozco formalismos que aparecen mucho más adelante en el programa.

También quiero poder solicitar explicaciones deliberadamente avanzadas si siento curiosidad.

---

# PARTE IX — ARQUITECTURA E IMPLEMENTACIÓN

## 35. Preferencias técnicas

Soy desarrollador de software y quiero un proyecto técnicamente sólido, mantenible y extensible.

Tengo experiencia con:

- TypeScript.
- Node.js.
- Python.
- React.
- Angular.
- FastAPI.
- Infraestructura cloud.
- Herramientas de desarrollo asistidas por agentes de IA.

No estás obligado a utilizar estas tecnologías.

Evaluá el stack en función de los requisitos reales.

Mis preferencias generales son:

- Local-first.
- PWA instalable.
- Funcionamiento offline para las funcionalidades que lo permitan.
- Persistencia robusta.
- Sin dependencia obligatoria de servicios comerciales.
- Costos operativos mínimos.
- Datos bajo mi control.
- Integración local con Gentle Shell.
- Acceso desde computadora, tablet y celular.
- Diseño responsive.
- Backups.
- Importación y exportación.
- Migraciones.
- Tests automatizados.
- Accesibilidad.
- Rendimiento.
- Arquitectura modular.
- Simplicidad operativa.

Me interesa poder ejecutar la aplicación en mi propia computadora y acceder desde otros dispositivos personales cuando corresponda.

Evaluá el mecanismo más práctico y seguro de despliegue, acceso y sincronización.

Diferenciá claramente las funcionalidades que pueden estar disponibles offline de aquellas que requieren una conexión con la computadora que ejecuta Gentle Shell.

No sobreingenierices la solución.

Es una plataforma inicialmente de uso personal, para un único usuario, aunque pueda acceder desde diversos dispositivos.

No necesito funcionalidades SaaS, facturación, organizaciones, rankings públicos, redes sociales ni infraestructura empresarial innecesaria.

---

## 36. Calidad del software

Espero un nivel profesional de implementación.

Considerá:

- Modelado de dominio.
- Separación de responsabilidades.
- Tipado.
- Validación de datos.
- Persistencia.
- Manejo de errores.
- Recuperación ante fallos.
- Seguridad.
- Logging.
- Tests unitarios.
- Tests de integración.
- Tests end-to-end.
- Accesibilidad.
- Documentación.
- Configuración reproducible.
- Scripts de desarrollo y ejecución.
- Migraciones.
- Backups.
- Compatibilidad con futuras extensiones.

Prestá especial atención a la preservación del progreso personal.

Esta aplicación podría terminar almacenando años de estudio, notas, respuestas y conocimientos.

Quiero evitar cualquier diseño que facilite perder esa información accidentalmente.

---

## 37. Separación entre plataforma y programas

Representá claramente la diferencia entre:

1. Código y funcionalidades de la plataforma.
2. Definiciones de programas académicos.
3. Catálogo compartido de recursos.
4. Conocimientos y conceptos.
5. Estado personal de aprendizaje.
6. Notas y documentos.
7. Conversaciones y memoria pedagógica.
8. Integración con Gentle Shell.

Quiero que sea posible:

- Actualizar la aplicación sin modificar el programa académico.
- Actualizar una carrera sin perder el progreso.
- Incorporar una nueva carrera sin desarrollar funcionalidades específicas innecesarias.
- Exportar una carrera.
- Compartir una definición curricular sin información privada.
- Restaurar mis datos en otra instalación.
- Permitir que un agente de desarrollo trabaje sobre los contenidos académicos independientemente del frontend.

---

# PARTE X — PLAN DE TRABAJO Y ENTREGABLES

## 38. Estrategia de trabajo

Quiero que desarrolles el proyecto de manera autónoma, investigando y tomando decisiones razonables.

Comenzá por:

1. Inspeccionar el entorno de desarrollo.
2. Investigar Gentle Shell y las herramientas existentes.
3. Comprender los objetivos del producto.
4. Identificar requisitos funcionales y no funcionales.
5. Investigar estrategias pedagógicas aplicables.
6. Diseñar el modelo de dominio.
7. Diseñar la arquitectura técnica.
8. Diseñar la experiencia de usuario.
9. Diseñar el mecanismo de creación y mantenimiento de carreras.
10. Investigar y diseñar el programa de Física y Matemática.
11. Crear un backlog de implementación.
12. Crear un backlog de construcción y revisión del contenido académico.
13. Implementar el producto en incrementos funcionales.
14. Incorporar el contenido.
15. Integrar Gentle Shell.
16. Verificar la experiencia de estudio completa.
17. Realizar revisiones técnicas, visuales y académicas.
18. Corregir problemas y completar funcionalidades.
19. Documentar la instalación, operación y mantenimiento.

Podés modificar este orden según las dependencias reales que identifiques.

Si disponés de herramientas de planificación, arquitectura, desarrollo autónomo, gestión de backlog o revisión independiente en mi entorno, aprovechalas cuando aporten valor.

Documentá las decisiones importantes.

Si el trabajo excede una sesión, mantené documentación suficiente y un estado persistente del proyecto para continuar posteriormente sin perder contexto.

---

## 39. Construcción del contenido académico

No quiero que termines únicamente el software y me dejes la responsabilidad de cargar todo el contenido.

El programa de Física y Matemática forma parte explícita del entregable.

Debe incluir:

- Diseño curricular integral.
- Bibliografía seleccionada.
- Secuencia principal de lectura.
- Capítulos y secciones relevantes.
- Objetivos pedagógicos.
- Prerrequisitos.
- Conceptos.
- Relaciones entre conocimientos.
- Ejercicios seleccionados.
- Preguntas de evaluación.
- Recursos complementarios.
- Fuentes y referencias.

Podés desarrollar el contenido mediante diferentes niveles de profundidad.

Quiero que exista una visión integral de toda la carrera desde el principio.

Priorizá la precisión y el detalle de las primeras etapas, que son las que voy a utilizar inmediatamente, y continuá desarrollando el resto de manera sistemática.

Registrá explícitamente el estado de elaboración del contenido.

Por ejemplo:

- Diseñado.
- Investigado.
- Bibliografía seleccionada.
- Bibliografía verificada.
- Capítulos verificados.
- Prerrequisitos revisados.
- Ejercicios incorporados.
- Soluciones verificadas.
- Evaluaciones incorporadas.
- Revisión académica completada.

No presentes contenido provisional como si estuviera completamente verificado.

No quiero datos ficticios, referencias inventadas, ejercicios de relleno ni funcionalidades simuladas presentadas como terminadas.

---

## 40. Criterios de aceptación

Consideraré que el proyecto cumple su objetivo cuando pueda realizar satisfactoriamente, entre otras, las siguientes acciones:

- Abrir la plataforma.
- Visualizar mis carreras.
- Crear una nueva carrera.
- Importar un programa académico.
- Consultar el programa completo de Física y Matemática.
- Explorar sus etapas, materias y dependencias.
- Saber exactamente qué leer a continuación.
- Acceder a la ficha bibliográfica del libro.
- Ver qué capítulos corresponden.
- Registrar mi progreso.
- Interrumpir una lectura y retomarla posteriormente.
- Crear notas.
- Consultar ejercicios previamente seleccionados.
- Resolver un ejercicio.
- Solicitar pistas.
- Consultar soluciones.
- Iniciar una evaluación.
- Recibir una evaluación razonada.
- Consultar mi evolución y dificultades.
- Abrir un chat contextual.
- Conversar con Gentle Shell desde la interfaz.
- Retomar conversaciones anteriores.
- Incorporar una segunda carrera sin modificar el código central.
- Compartir conocimientos entre carreras.
- Actualizar un programa sin perder progreso.
- Exportar y restaurar mis datos.
- Utilizar la plataforma desde diferentes dispositivos.
- Seguir estudiando aunque el tutor inteligente esté temporalmente indisponible.

Probá estos recorridos reales.

No te limites a verificar que el código compile.

---

## 41. Autonomía y comunicación

Quiero que tengas una participación activa en el diseño del producto.

Podés proponer funcionalidades que no haya contemplado, eliminar complejidad innecesaria y cuestionar decisiones cuando encuentres una alternativa mejor.

No hace falta que me consultes cada decisión técnica o pedagógica rutinaria.

Tomá decisiones fundamentadas y documentalas.

Consultame cuando exista una decisión genuinamente importante sobre mis preferencias, una limitación técnica relevante o una disyuntiva que cambie sustancialmente el alcance del proyecto.

No te detengas después de escribir una propuesta, un documento de arquitectura o un backlog.

El objetivo es desarrollar y entregar una aplicación funcionando, con contenido académico real.

---

# PARTE XI — VISIÓN FINAL

Imaginate que dentro de cinco años abro esta aplicación un domingo por la tarde.

Tengo varias carreras personales.

Estoy avanzando en Física y Matemática. También tengo una carrera de Arquitectura de Software e Inteligencia Artificial y otra de Filosofía que pausé hace algunos meses.

Ese día tengo ganas de estudiar física.

Abro la carrera y la aplicación recuerda exactamente dónde me quedé, qué libro estoy leyendo, en qué capítulo, qué conceptos aprendí, qué dificultades tuve y qué corresponde estudiar después.

Tengo el libro físico al lado y comienzo a leer.

Encuentro una ecuación que no termino de entender.

Abro el tutor contextual y le pregunto por qué el autor realizó determinada transformación.

El tutor conoce mi recorrido, mi nivel de comprensión, los conocimientos que ya estudié y el contexto de la lectura.

Me explica el razonamiento.

Conversamos durante un rato y descubro una conexión interesante con otro tema que estudié hace tiempo.

Guardo esa explicación en mi cuaderno.

Después tengo ganas de resolver un problema interesante y encuentro uno especialmente seleccionado para ese momento del programa.

Si quiero, puedo pedir una pista.

Si quiero comprobar que realmente entendí la teoría, puedo solicitar un pequeño examen oral.

Si simplemente quiero continuar leyendo, puedo hacerlo.

Cuando termino, marco mi progreso y cierro la aplicación.

Tal vez mañana tenga ganas de estudiar otra carrera.

Tal vez vuelva dentro de una semana.

Tal vez dentro de unos meses decida incorporar un programa académico completamente nuevo.

La plataforma debe acompañarme en todas esas situaciones.

Quiero construir una herramienta personal que me permita organizar, desarrollar, conectar y conservar el conocimiento que vaya adquiriendo durante el resto de mi vida.

Ese es el producto que quiero que construyas.

<!-- L2 Backlog adjustments | 2026-12-23T21:35:00.756Z -->

Sí, me gusta mucho la propuesta general y la forma en que
estructuraste los resultados. Antes de aprobarla para guardarla,
quiero introducir algunos ajustes.

1. Separá el desarrollo de la plataforma del desarrollo del
contenido académico en dos líneas de trabajo independientes,
con sus propias fases, resultados y dependencias.

Quiero que ambas puedan avanzar simultáneamente.

En particular, no quiero que la construcción detallada del
programa académico quede condicionada a mi velocidad de estudio.

Quiero eventualmente tener la carrera completa elaborada,
incluyendo las etapas avanzadas, aunque esté todavía leyendo
el primer libro.

Priorizá inicialmente las primeras etapas, pero continuá
autónomamente con el resto del contenido.

Los resultados 29 y 30 actuales tienen un alcance demasiado
grande. Descomponelos en resultados académicos manejables una
vez que hayas realizado la investigación curricular inicial.

2. La arquitectura multicarrera debe existir desde el principio,
aunque su interfaz avanzada se implemente posteriormente.

Desde la primera fase quiero que existan las abstracciones
necesarias para programas independientes, recursos compartidos,
conceptos transversales, configuraciones pedagógicas particulares,
identificadores estables y separación entre contenido académico
y estado personal.

3. Quiero que el formato académico permita incorporar, para
cada unidad de lectura:

- Libro y edición.
- Capítulos y secciones.
- Objetivos.
- Motivación pedagógica.
- Prerrequisitos.
- Conceptos centrales.
- Apartados que requieren especial atención.
- Apartados que pueden omitirse.
- Conexiones con conocimientos anteriores.
- Conexiones con teorías posteriores.
- Criterios de comprensión.
- Ejercicios integradores.
- Evaluaciones.
- Fuentes y estado de verificación.

No es necesario rellenar artificialmente todos los campos
cuando alguno no aporte valor.

4. Además de crear carreras desde la propia aplicación mediante
el tutor, quiero que un agente de desarrollo externo pueda
investigar, diseñar, validar, importar y mantener carreras
completas mediante archivos estructurados, documentación,
esquemas de validación y herramientas apropiadas, sin modificar
el código de la aplicación.

Considerá esta capacidad parte del diseño fundamental del
producto.

5. Realizá una prueba técnica temprana de la integración con
Gentle Shell para validar su viabilidad y las decisiones
arquitectónicas relacionadas, aunque la implementación completa
del tutor permanezca en la fase 2.

6. Registrá las simulaciones y visualizaciones interactivas como
una capacidad futura del producto. Me interesa especialmente la
posibilidad de que Gentle Shell pueda generarlas bajo demanda,
vinculadas al contenido que estoy estudiando.

7. Asegurate de que la elaboración de ejercicios y evaluaciones
forme parte del trabajo de construcción del contenido académico
y no dependa exclusivamente de generarlos en tiempo de ejecución
cuando yo los solicite.

8. No limites artificialmente el número de fases o resultados
del backlog. Prefiero que representen adecuadamente el alcance
real del proyecto y que puedan refinarse progresivamente.

Respecto del resto de las decisiones, estoy de acuerdo con
la dirección propuesta.

Presentame el backlog actualizado antes de guardarlo.

<!-- L3 Approval and refinements | 2026-12-23T21:45:14.290Z -->

Sí, apruebo la propuesta completa. Podés guardarla, verificarla y comenzar con C1, P1 y P12 en paralelo.

Me gusta particularmente la separación de las dos líneas de trabajo y la idea de construir una unidad académica modelo antes de continuar con el resto del contenido.

Te dejo algunas precisiones adicionales para que incorpores durante el refinamiento y la implementación, sin necesidad de volver a presentarme el backlog completo.

1. En P1 asegurate de que el modelo académico permita representar actividades distintas de las lecturas. Aunque Física y Matemática esté centrada en libros, otras carreras podrían incluir proyectos, análisis de código, ensayos, cursos, papers, casos de estudio y otras modalidades de aprendizaje.

2. En P14 y los resultados posteriores del tutor, contemplá que el contexto automático debe funcionar también desde ejercicios, evaluaciones, conceptos, notas y otras actividades. Por ejemplo, si estoy intentando resolver un ejercicio, quiero poder preguntarle al tutor sobre mi razonamiento, recibir pistas progresivas o solicitar una revisión de mi solución sin tener que explicarle manualmente el ejercicio.

3. Asegurate de contemplar explícitamente la experiencia PWA instalable, el diseño responsive y la calidad visual desde las primeras fases. Son aspectos importantes del producto para mí. Quiero una aplicación que realmente me genere ganas de sentarme a estudiar.

4. Respecto de C1, recordá que tenés libertad para determinar la estructura académica, el orden, la profundidad, la cantidad de etapas y la bibliografía. No existe una cantidad objetivo de libros ni una obligación de mantener decisiones curriculares anteriores. Priorizá la calidad académica, la amplitud, la profundidad y la adecuación a mi modalidad de aprendizaje.

5. La división provisional de Contenido 3 a 6 tampoco debe condicionar artificialmente el orden académico. Podés redefinir esas fases como resultado de C1 y C3. En particular, quiero que puedas intercalar distintas ramas de física y matemática cuando tenga sentido pedagógico.

6. En C2 me gustaría que elijas una unidad suficientemente representativa y con cierta riqueza conceptual y matemática, para que podamos evaluar realmente la calidad del formato, las lecturas, los prerrequisitos, los ejercicios, las soluciones y las evaluaciones propuestas. Podría ser, por ejemplo, una unidad de mecánica analítica, aunque queda a tu criterio.

7. Mantené la posibilidad de que la elaboración del contenido académico continúe independientemente del ritmo al que yo esté estudiando.

8. Respecto de las funcionalidades que quedaron afuera, estoy de acuerdo con postergarlas.

No hace falta otra ronda de aprobación por estas precisiones. Incorporalas al refinamiento de los resultados correspondientes.

Adelante con el guardado y la implementación.

<!-- L4 Feedback on the model unit and the look | 2026-12-23 -->

Y la verdad no se, parece que si. Yo que se. Tengo criticas al desarrollo en si igual. El look and fill no me termina de gustar, quiero que vos lo evalues visualmente tambien. Es muy chato, solo se diferencian por cambios en las fonts, la ux es pesima. No se por que usaste html, siendo 2026 deberiamos hacer solo SPAs, son mucho mas optimas, para algo tanto framework.

<!-- L5 Direction of the React application | 2026-12-23 -->

Supongo que si, ya sabes que necesito jajaja encara eso

<!-- L6 Local deployment, always up to date, reachable through Tailscale | 2026-12-23 -->

Che, ¿sabes qué me gustaría? Esto es Augusto Personal. A medida que vas avanzando en el desarrollo, podés ir actualizando un deployment local, observir, digamos, lo que va quedando, y eso mismo a su vez, lo podés exponer vía tailscale.

<!-- L7 Second look at the published copy | 2026-12-24 -->

Chey, podéis hacer una revisión más del diseño, no muy grande, pero hay algunas cositas como, no sé, para pasar de claro oscuro, meter un iconito, esas opciones de nabbar subrayadas, son bastante feas, algo modernito, algo que haría un diseñador. La IUX mejoró mucho, yo sé, esto que vos estás poniendo, que me estás poniendo compartiendo acá por DayScape, que es, no sé por qué me manda el principio de Hamilton, no es la main page, digamos.

<!-- L8 Design review | 2026-12-24 -->

Ademas de eso que te mencione, metele una review con criterio de designer ux/ui. No venimos mal para nada, pero mejor si pulimos

<!-- L9 What is missing and when it can be used; answer about the second copy | 2026-12-24 -->

Hay otra pregunta que te tengo y tiene que ver con lo de que te dije de la página que se muestra al principio de Hamilton. ¿Qué es lo que pasa? ¿No está todavía completo el programa de estudio? ¿Es la única vista que tenemos? ¿Cuáles son los siguientes pasos? ¿Cuándo se va a poder usar?

(About the place of the second copy of the personal data:) Github, que se yo

<!-- L10 Answers about the second copy: (1) a disk that can stay plugged in; (2) GitHub may hold the texts without a key of their own | 2026-12-24 -->

1. No 2. Si

<!-- L11 The server stays off for now | 2026-12-24 -->

Te interrumpi, continua

Por ahora mantengamos apagado el servidor. Olvidate de eso que ocupa capacidad de la compu

REtoma el trabajo

<!-- L12 Answer to: install when the verification passes (by hand, as recommended), connect the copy on GitHub together, study time, retire decision 7 | 2026-12-24 -->

Si dale a todo

(About recording study time, asked apart:) No registrarlo (recomendado)

<!-- L13 Final yes to the copy on GitHub, after reading the whole text | 2026-12-24 -->

"sí, conectá GitHub"

<!-- L14 After the first real session, with a screenshot of the home at 1889 px, dark, where their own answer reads "No entiendo de que habla" | 2026-12-24 -->

El look and feel no me termina de gustar la verdad, no se por que, pero no me encanta. En cuanto al flujo, [Image #1] no puedo salir de esta vista. No veo todo el programa por ejemplo, o todavia no esta cargado?

<!-- L15 | 2026-12-24 -->

Los datos que aparecen ahi parecen todos mockups ademas, no entiendo como es un flujo de trabajo o aprendizaje real

<!-- L16 How they really study and what they expected. Answer to three questions | 2026-12-24 -->

Mmm, y yo me siento y leo, no más, en realidad, pero no sé, lo que yo pensaba era que me darme el programa de estudios, que, nada, que, que, si hay que leer el libro entero que lo ponga, pero de muchos casos, por ejemplo, había que leer, no sé, ciertos capítulos en orden y después cambiar otro libro y leer ciertos capítulos y después volver y demás. Entonces, quiero que el programa de estudios esté más discriminado en ese sentido. Mi idea, bueno, está bueno lo de tomar notas, hay un montón de cosas que vi que están interesantes, pero mi idea era que me tire un problema, un ejercicio que tenga que resolver yo en papel o, bueno, no sé, si hay alguna forma de hacerlo, no sé, estoy pensando ahora. O sea, mi idea era resolverlo en papel, tipo, cuando se cierra una fase, pero un ejercicio integrador, viste algo así, no, 10.000 ejercicios de base, por ejemplo, no integrar x cuadrado, por decirlo de alguna forma, ¿no? Y que tenga, bueno, unos buenos, como una especie de parcial, si se quiere. Después, mi idea también era que haya una especie de sidekick donde yo pueda ir hablando y conversando y preguntando y que tenga el contexto de la pantalla. Me imagino que eso quedó muy lejos porque no veo nada parecido, pero bueno, esa era la idea. Y ahora que pienso, no sé, si hay una forma de hacer el ejercicio de manera virtual o ir conversándolo con el agente, pero bueno, la idea no, la idea era hacerlo en papel, en un inicio. Está bueno lo de los conceptos, lo de las preguntas, viste, pero está raro, está como, no sé, me le falta un poquito de complejidad, de esta aburrida, la plataforma, no sé. Voy por el capitulo de 12 del Feynman, empezando

<!-- L17 The programme is complete, whatever they have already read; the books at hand | 2026-12-24 -->

Para, yo igual no quiero que sea que, o sea quiero que hagas completo el programa, por más que yo haya avanzado. ¿Se entienden, no? Eso. El apóstol 1, si lo tengo a mano, el simos, creo que también.

<!-- L18 The books they have, and why a book on the calculus of variations is asked for. Written while the first screens of design/mesa were being shown | 2026-12-24 -->

Aah ni cerramos la fase 1 todavia

Te pase la lista de libros que tengo? La idea era que lo sepas. Por que calculus of variations teniendo:

Matemática
1. Calculus, Volumen I — Tom M. Apostol.
2. Calculus, Volumen II — Tom M. Apostol.
3. Cálculo vectorial — Jerrold Marsden y Anthony Tromba.
4. Introducción al análisis complejo con aplicaciones — Dennis G. Zill y Patrick D. Shanahan.
5. Ecuaciones diferenciales con aplicaciones y notas históricas — George F. Simmons.
Física general, electromagnetismo y ondas
6. Lecciones de Física, Volumen I — Richard Feynman, Robert Leighton y Matthew Sands.
7. Vibrations and Waves — George C. King.
8. Física, Volumen II, versión ampliada — David Halliday, Robert Resnick y Kenneth Krane.
9. Física, Volumen II: Campos y ondas — Marcelo Alonso y Edward J. Finn.
10. Física universitaria — No especificaste autor ni edición. Mencionaste que te quedaba chico para tus objetivos.
Termodinámica y mecánica estadística
11. Calor y termodinámica — Mark W. Zemansky.
12. Termodinámica del equilibrio — Probablemente C. J. Adkins (mencionaste Atkins).
13. Termodinámica, teoría cinética y termodinámica estadística — Probablemente Francis W. Sears y Gerhard L. Salinger (material impreso).

<!-- L19 After seeing the two directions of design/mesa (Partitura and Índice abierto) | 2026-12-24 -->

Con respecto a la pantalla nueva: No estoy seguro. Hay algo que no me cierra. Tienen mejora eh, pero siempre me pasa que no tengo claro como usarlo ni bien lo veo. Los colores no me atrapan, hay ciertcas cosas de diseño, como fuentes, o resaltados, y demas que son muy poco modernos. Me da la sensacion de estar en un html viejo y no en una plataforma complejo donde yo me pueda mover de manera fluida. Es cierto que tampoco tengo claro el alcance, la idea inicial era que me sirva de seguimiento, luego de evaluador, luego de tutor, asi que esta dificil, pero no me termina de gustar honestamente

<!-- L20 Answers to three questions: which application it should resemble, whether the scope is tracking + evaluator + tutor with one big thing on opening, and the colours | 2026-12-24 -->

(Which one should it resemble, in look and in how one moves:) Linear

(Does that scope hold: tracking, evaluator and tutor, with a single big thing on opening:) Mas o menos, eso esta bien para cuando entro a la seccion "Estudio", pero tambien me gustaria ver los distintos programas que hay, alguna estadistica, no se, algo mas completo. Es como que entro y no se donde estoy. Despues creo que hay un problema con el contenido. Y capaz esa es una limitacion que no vi. Estamos tratando temas muy complejos, que capaz no se puede armar un tutor desde una plataforma web, porque siempre se va a quedar corto de info, se entiende?

(Which colours:) Oscuro neutro con un solo color vivo

<!-- L21 After using the prototype (design/prototipo) | 2026-12-24 -->

Ok, mejoro mucho, se ve lindo, creo que vamos por bunen camino. No se si hay, pero me gustaria algo tipo: "Lo que tenes que saber al terminar", para una fase o incluso poara cada item

<!-- L22 Where the notes are kept, after being told that it changes the earlier choice of Markdown files (decision 3), with a table of what each option gives | 2026-12-24 -->

(¿Dónde querés que se guarden tus notas?) En Atril, con exportación (recomendada)

<!-- L23 After being told that 94 % of the weekly quota was used | 2026-12-24 -->

Mandale , no te frenes por el proveedor

<!-- L24 Whether decision 60 (stages 3 to 6 keep the works of the old map, with a warning) is fulfilled now that the plans are reviewed, and whether to update the installed Atril when stage 2 is finished and all tests pass | 2026-12-25 -->

(¿Damos esa decisión por cumplida?) Sí, está cumplida

(¿Actualizo tu Atril?) Sí, actualizalo cuando esté

<!-- L25 After trying what phase 1 of stage 1 promises | 2026-12-25 -->

Che, el contenido y los problemas ya estan revisados? Porque supuestamente, leyendo el feynmann del 1 al 4 puedo hacer un problema de trabajo y energia, y no. El capitulo 4 se llama "La conservacion de la energia" pero es apenas introductorio y conceptual. No nos podemos basar en los titulos nada mas

<!-- L26 On what book the content should rest, after L25 | 2026-12-25 -->

Tampoco se si el feynmann esta encarado para resolver problemas o algo asi, capaz el dram es que deberiamos usar otro libro como contenido, no se.

Respecto al problema, si, el del agua. No es que me trabe, se hacerlo jajaja, lo que pasa es que en este programa, leyendo eso, todavia no deberia saber resolverlo

(¿Con qué libro querés aprender a hacer, al lado de Feynman?) No se, averigua vos que conviene

<!-- L27 Who does this work | 2026-12-25 -->

Tenemos que buscar la vuelta para resolverlo, porque no puedo ir armando yo los problemas, deberias poder encontrar alguna descripcion de cada capitulo para todosl os libros o algo asi

<!-- L28 Who has the judgement to build the programme, and what place Feynman has | 2026-12-25 -->

Escucha, si necesitas que use otro modelo, que use chat gpt, que use deep research, o algo decime. Yo propuse el feynmann pero la verdad no sabia como era, y es muy llevadero, entonces lo pense para cosas que ya habia visto, pero es cierto que es mas divulgativo tambien. A lo que quiero llegar es: no tengo el criterio para armar el programa yo (por ejemplo, no se que libro conviene, vos que me preguntaste). Necesitaria tambien que lo haga alguna IA a esto. Te podes poner en el rol de un grupo de doctores en fisica que tienen que armar el programa o buscamos por otro lado?

<!-- L29 On asking ChatGPT Deep Research for the first block (mechanics, oscillations, waves; the rest in short) and later one block at a time | 2026-12-25 -->

Dale, ahi le pedi, no dejemos de cubrir todos los temas

<!-- L30 On the installed version 269aef0 | 2026-12-25 -->

La parte de la biblioteca se re cuelga, esta poco performante

<!-- L31 Whether to install the fast library alone, over the installed version, as soon as it passes its tests | 2026-12-25 -->

si

<!-- L32 After the fast library was installed: yes to stage 1, and a repository in their GitHub | 2026-12-25 -->

Ahh, si, madale a la etapa 1. cuando puedas con gh cli create un repo en mi gh (no en una organizacion, suelto). Podes dejarla publica

<!-- L33 On what goes public: 1 private, 2 public as it is, 3 public and clean; told that their messages, the private address of Atril and their mail would be seen | 2026-12-25 -->

2.
