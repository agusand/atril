# Academic content format

This package defines how an academic program is written as files. A program can be about anything: physics through books, software through real code, philosophy through essays. **Adding a program never needs application code.**

This guide is enough to write valid content without reading the source. It starts with a minimal example, then explains each concept. **To go from nothing to a program that opens in the application, follow [`START.md`](START.md)**, which is one page.

- [Minimal example](#minimal-example)
- [Validate](#validate)
- [Warnings](#warnings)
- [Compare two versions](#compare-two-versions)
- [File layout](#file-layout)
- [Kinds of file](#kinds-of-file)
- [Identifiers and references](#identifiers-and-references)
- [Catalogue: works and concepts](#catalogue-works-and-concepts)
- [Activities](#activities)
- [Exercises](#exercises)
- [Evaluations](#evaluations)
- [Programs](#programs)
- [Phases, readings and closing problems](#phases-readings-and-closing-problems)
- [Planned stages](#planned-stages)
- [Verification](#verification)
- [How identifiers evolve](#how-identifiers-evolve)
- [Rules for honest content](#rules-for-honest-content)
- [Maintaining this package](#maintaining-this-package)

## Minimal example

Three files make a complete program with one reading. Its identifiers begin with `my-`, so it can be copied into `content/` as it is. Then put yours.

```yaml
# catalogue/works/my-book.yaml
format: 1
kind: work
id: my-book
type: book
title: Un libro de física
editions:
  - id: first
    contents:
      - { id: ch07, type: chapter, number: "7" }
```

```yaml
# programs/my-physics/activities/gravitation.yaml
format: 1
kind: activity
id: my-physics.gravitation
type: reading
title: De Kepler a Newton
resources:
  - edition: my-book/first
    parts: [ch07]
```

```yaml
# programs/my-physics/program.yaml
format: 1
kind: program
id: my-physics
version: 0.1.0
title: Mi programa de física
route:
  stages:
    - id: start
      title: Comienzo
      steps:
        - activity: my-physics.gravitation
```

**If the book is already in the catalogue,** leave out the first file and use its identifiers. Everything else is optional. Leave out a field that adds nothing: a missing optional field is never an error, and filler is worse than a gap.

Two complete units are in [`examples/`](examples): a physics reading and an analysis of real code.

## Validate

Use Node 24 or later. From the root of the repository, after `npm ci`:

```sh
node packages/academic-content/src/cli.ts check content
node packages/academic-content/src/cli.ts coverage content
```

`check` takes one or more directories. It ends with 0 if all are valid, with 1 if there is something to correct, and with 2 if it could not look, for example because the directory does not exist. Pass the whole of `content`, never the folder of one program: the catalogue is outside it. To see one program, see [Warnings](#warnings).

`coverage` shows each program in one table: the phases, readings, other activities, problems and objectives of each stage, and what is only planned. After them it says in which folder the works are.

From code, `loadContentDirectory` gives either valid content or a list of problems, never both, and rejects with the error of the system if the directory cannot be listed. Each problem has:

| Field | Meaning |
| --- | --- |
| `file` | File, relative to the directory you passed |
| `path` | Place in the file, such as `questions[0].prompt` |
| `message` | What is wrong |
| `remedy` | How to fix it |
| `code` | Kind of problem, for programs that read the result |

References are checked only once every file is valid by itself, so fixing the first list may reveal a second one. An order that nobody can follow is an error too:

- **Something that has to come before itself:** a cycle of `strict` prerequisites between activities and stages, or of `dependsOn` between concepts. A prerequisite with `neededFor` counts as one of the whole: split what needs it.
- **The same activity twice in a route.** Progress is kept with the activity, so both would be done at once. Another route may have it.

[`schemas/`](schemas) has a JSON Schema (draft 2020-12) for each kind of file. To get completion and errors in an editor that uses the YAML language server, start the file with a comment that points to it:

```yaml
# yaml-language-server: $schema=<relative path>/schemas/activity.schema.json
```

The JSON Schemas cover one file at a time. Only the loader checks references, repeated identifiers, the ledger of changes, the order, `solutions-verified` and that ranges of pages and printings run forwards.

## Warnings

When the content is valid, `check` also says what a person would find late. A warning never stops anything. Each one has its file, its place, why it matters and what to do. To see only those of your program, and those of no program:

```sh
node packages/academic-content/src/cli.ts check content --program my-physics
```

Errors are always shown, whatever program they are in. Without `--program`, the works of planned stages are only counted, by program.

| Warning | It is not one when |
| --- | --- |
| A `strict` prerequisite that comes later in the route, or that nothing covers before | See below what covers it |
| The same chapter in two readings of a route. A section counts as part of its chapter | The second one [says that it is on purpose](#reading-something-again). What has the role `alternative` or `reference` does not count |
| An activity that no route uses | It is in an alternative route, or in another program |
| A problem that no phase closes with | An activity has it in `exercises` |
| A chapter or a whole work that an activity of a route uses and nobody checked. It is said once for each edition, in its file | It is `verified`: the chapter, what contains it or `contentsVerification`. For a whole work, the same as for a planned one |
| A phase without objectives, readings or closing problem | Never, but a phase that is only planned can stay so |
| A work of a planned stage whose edition nobody checked | The work, the edition, its contents or one of its parts is `verified` |

**What covers a prerequisite,** if it comes before in the same route:

| Prerequisite | Covered by |
| --- | --- |
| An activity, a stage | Itself. One of another program counts too |
| An edition, a part | A reading of it, of what contains it, or of all the parts that the catalogue names inside it. The `resources` of a stage that is still planned count |
| A concept | An activity that has it in `concepts`, or as `acquired-during` |
| Any of them | An earlier prerequisite with the relation `review`, which says that it is already known |

So write what the program takes for granted as `review` in its first stage:

```yaml
prerequisites:
  - { target: concept:integration-by-parts, relation: review, note: Se supone de un primer curso. }
```

### Reading something again

It is legitimate, and it is said in the second reading, also with `review`. The `target` is the first activity, or the chapter:

```yaml
prerequisites:
  - { target: activity:my-physics.gravitation, relation: review, note: Ahora con las órbitas demostradas. }
```

## Compare two versions

```sh
node packages/academic-content/src/cli.ts compare content --since HEAD~3
node packages/academic-content/src/cli.ts compare <older directory> <newer directory>
```

The first one compares a revision of Git with the files as they are now. It says what each change means for whoever already studied the older version: what was replaced and how much of it counts, split, retired, moved, renamed, added, and which readings now ask for other chapters. It does not look at the study of anybody.

**What was taken away without an entry in the [ledger](#how-identifiers-evolve) comes first, and makes it end with 1.** One version of the files cannot show that, so `check` accepts it: compare before you commit. An entry that was deleted from the ledger is there too.

The text of a problem and the answers are not compared. The words of prompts and questions are.

## File layout

The loader reads every `.yaml` and `.yml` file under a directory, saved as UTF-8, with one document in each. It does not follow links. It uses the `kind` inside each file, never its name or folder. This layout is a recommendation:

```text
catalogue/                      shared by every program
  works/<work>.yaml
  concepts-<field>.yaml
  dimensions.yaml
programs/<program>/
  program.yaml
  activities/<activity>.yaml
  exercises/<exercise>.yaml
  evaluations/<evaluation>.yaml
  changes.yaml                  only once an identifier changes
```

A program and the catalogue it uses must be in the same directory tree, because they are loaded together.

Long text goes in the same file, as Markdown in a YAML block. Formulas go between `$` or `$$`:

```yaml
motivation: |
  First paragraph, with **emphasis** and a formula: $F = ma$.

  Second paragraph.
```

YAML pitfalls:

- Quote numbers that are text, exactly as printed: `number: "7.10"`, `isbn: ["0201021161"]`. Without quotes YAML reads a number and loses digits.
- Quote text that contains `: ` or starts with a special character such as `` ` ``, `@`, `[` or `*`.
- Inside double quotes a backslash is an escape. Write formulas in a block, or between single quotes.
- Tags such as `!!binary` are rejected.

## Kinds of file

Every file starts with `format: 1` and its `kind`. Unknown fields are rejected.

| Kind | Defines | Required besides `format` and `kind` |
| --- | --- | --- |
| `work` | A book, paper, course, repository..., with its editions and chapters | `id`, `type`, `title`, `editions` (each with `id`) |
| `concepts` | A list of concepts | `concepts` (each with `id`, `name`) |
| `dimensions` | A list of dimensions of evidence | `dimensions` (each with `id`, `name`) |
| `program` | Pedagogy, organization, route and evidence criteria | `id`, `version`, `title` |
| `activity` | Something to do: a reading, a project... | `id`, `type`, `title`; a reading also needs `resources` |
| `exercise` | An exercise with hints and solution | `id`, `title`, `origin`, and more depending on `origin` |
| `evaluation` | Questions with criteria and an oral exam guide | `id`, `title`, `questions` (each with `id`, `type`, `prompt`) |
| `changes` | What happened to old identifiers | `changes` |

The JSON Schemas describe every field and list every allowed value.

**Personal state never belongs here.** Progress, notes, attempts, answers, conversations, books owned, and whether a program is active or paused are stored by the application. That is why content can be shared.

## Identifiers and references

An identifier uses lowercase letters, digits, `-` and `.`, with at most 64 characters. In a full identifier the limit applies to each segment. It is permanent: do not change it when the title, the order or the file changes.

Works, concepts, dimensions, programs, activities, exercises and evaluations have identifiers that are unique among everything of the same kind. Start those of activities, exercises and evaluations with a prefix for the program or field (`physics.moon-test`), so that programs written separately do not collide.

Things inside a file are unique only within their owner, and their full identifier includes it:

| Thing | Full identifier |
| --- | --- |
| Edition | `<work>/<edition>` |
| Part (chapter, section, file...) | `<work>/<edition>/<part>` |
| Area, route, stage or phase | `<program>/<id>` |
| Question | `<evaluation>/<question>` |
| Prompt | `<activity>/<prompt>` |

A field that can only refer to one kind takes the identifier alone: `exercises: [physics.moon-test]`. A field that can refer to several takes the kind as well: `target: concept:circular-motion`, `target: part:feynman-lectures-1/online/ch07`.

Typed references need no quotes, not even in the short form: `{ target: concept:circular-motion, relation: strict }`.

## Catalogue: works and concepts

The catalogue is shared. Before you add a work or a concept, look for it: two programs that use the same book refer to the same file.

**Work.** The type can be a book, paper, course, video, documentation, code repository and others. A translation or a new version is another **edition** of the same work, with its own `contents`, because chapters can differ. List only the parts that a program needs to name. Parts can contain parts.

Two things about a book belong here and not in each activity, because they are the same for every program:

```yaml
editions:
  - id: third
    note: Page numbers are those of the 2011 reprint.
    contents:
      - { id: ch02-s2, type: section, number: "2.2", pages: { from: 36, to: 44 } }
    errata:
      - parts: [ch02-s2]
        pages: { from: 40, to: 40 }
        printings: { from: 1, to: 5 }
        says: <what is printed, if you can quote it>
        correction: En la superficie mínima hay que intercambiar $x$ e $y$.
```

- `pages` has both ends included. For a single page, repeat it. Two sections can share a page.
- `errata` lists only errors that change what is understood. An activity shows those of the parts it uses, so do not repeat them in `attention`. Each one needs `parts` or `pages`, and its own `verification`: `contentsVerification` does not cover errata.
- `printings` is needed only when something does not hold for all. `{ from: 6 }` is the sixth and every later one, and `{ to: 5 }` every one up to the fifth.
- A table of contents that gives no pages does not verify `pages`. Give the part its own `verification`.

**A title that nobody confirmed.** A plan often names a book by its authors or with a short title. Write in `title` what is known, such as `Livi–Politi, sobre física estadística fuera del equilibrio`, and add `titleToConfirm: true`. Never complete it from memory. When somebody opens the book, correct the title and remove the mark; the `id` stays.

**Concept.** The `description` decides whether two programs mean the same thing. If they do not, use two concepts, even when the name matches. `dependsOn` lists concepts without which this one cannot be stated in any program. What a particular reading needs goes in the prerequisites of its activity.

`epistemicStatus` says how well supported the idea is in its field. It is optional:

| Status | Meaning |
| --- | --- |
| `established` | Supported by the evidence or the arguments that its field accepts |
| `effective-model` | Works within known limits |
| `mathematical-framework` | A formal structure, not a claim about the world |
| `hypothesis` | Can be tested and is not settled |
| `speculative` | Without decisive support so far |

```yaml
epistemicStatus:
  status: hypothesis
  asOf: "2026-01-31"
  note: Several experiments are looking for it.
```

**"Verified" does not mean "established".** `verification` says that this text was checked against a source. `epistemicStatus` speaks of the idea itself. A description of a speculative theory can be verified, and one of an established law can still be unverified. Use `asOf` near the frontier, where the status changes.

**Dimension.** A kind of evidence of learning, such as reasoning or application. Programs choose which ones they use and can add their own.

## Activities

Every type of activity has the same fields. A reading is only one type:

`reading`, `lecture`, `course`, `proof`, `conceptual-problem`, `problem-solving`, `experiment`, `simulation`, `project`, `code-analysis`, `case-study`, `essay`, `debate`, `assessment`, `review`, `custom`.

If none fits, use `custom` and describe it. The format does not need to change:

```yaml
type: custom
customType:
  name: Trabajo de campo
  description: Observar un fenómeno en el lugar y registrarlo.
```

These are the fields for a reading unit. The other types use the same ones:

| To express | Field |
| --- | --- |
| Book and edition | `resources[].edition` |
| Chapters and sections | `resources[].parts` |
| What one must know at the end | `objectives` |
| Pedagogical motivation | `motivation` |
| Prerequisites | `prerequisites` |
| Central concepts | `concepts` |
| Parts that need special attention | `resources[].attention` |
| Parts that can be skipped | `resources[].skippable` |
| Who can skip the whole of it | `skipIf` |
| Good places to stop | `resources[].stops` |
| Questions and tasks, each at its moment | `prompts` |
| Links with previous knowledge | `connections.earlier` |
| Links with later theories | `connections.later` |
| Criteria of understanding | `understandingCriteria` |
| Exercises | `exercises` |
| Evaluations | `evaluations` |
| Sources and verification state | `verification` |

The `role` of a resource says how it is used:

| Role | Meaning |
| --- | --- |
| `core` | What is studied. It is assumed when `role` is absent |
| `supplementary` | Adds to the core |
| `alternative` | Can take the place of the core |
| `reference` | To consult when needed |

`attention`, `skippable` and `stops` are lists of remarks. Each has a `note` and, when it helps, its place: `parts`, `pages` and `printings`. A stop is at the end of its place.

### What is asked, and when

The application opens an activity as a session: one thing at a time. `prompts` lists what it asks. The `role` says at which moment:

| Role | Moment |
| --- | --- |
| `recall` | Before starting, from memory, to pick up the thread |
| `try` | Before the material explains it: something to predict or attempt |
| `guide` | While working: a question to keep in mind |
| `close` | At the end, with the material put away |

Besides `id`, `role` and `text`, everything is optional:

| Field | Says |
| --- | --- |
| `where`, `pages` | The part, and its exact pages, where to keep it in mind. A `try` question can have them too, if the reading should answer it |
| `answer` | The answer. The application must keep it hidden until the learner asks |
| `revisit` | What to go back to if it does not come out: a concept, a chapter, another activity. Offered after trying |
| `length` | Expected length: `minutes` if it is said, `lines`, `words` or `pages` if it is written |
| `figure` | An interactive figure, by `name`, with the `values` it starts from |

This is a complete reading:

```yaml
format: 1
kind: activity
id: my-physics.gravitation
type: reading
title: De Kepler a Newton
instructions: Tené a mano papel y lápiz. En este capítulo, $G$ es siempre la constante de gravitación.
resources:
  - edition: feynman-lectures-1/online
    parts: [ch07]
    stops:
      - { parts: [ch07-s4], note: Si querés dos sesiones. }
prompts:
  - id: acceleration
    role: recall
    text: ¿Hacia dónde apunta la aceleración en un movimiento circular uniforme?
    revisit: [concept:circular-motion]
  - id: falling-moon
    role: try
    text: ¿Por qué la Luna no se cae?
    answer: Sí se cae. Se desvía todo el tiempo de la línea recta, y por eso da vueltas.
  - id: observed-or-deduced
    role: guide
    text: ¿Qué parte del argumento se observa y cuál se deduce?
    where: part:feynman-lectures-1/online/ch07-s4
    answer: Se observan las regularidades de Kepler. La fuerza se deduce de ellas y de las leyes del movimiento.
  - id: without-the-book
    role: close
    text: Contá qué agregó Newton a lo que ya decía Kepler.
    length: { amount: 2, unit: minutes }
debrief: |
  **Lo que queda abierto.** La ley dice cuánto vale la fuerza, no cómo actúa a distancia.
```

**The roles do not depend on books.** Use only those that help:

| | `recall` | `try` | `guide` | `close` |
| --- | --- | --- | --- | --- |
| Essay | What you already hold | Your thesis in two lines | A question for each source | Defend the opposite view |
| Project | What the last one taught | Sketch the design before the tutorial | A question for each milestone | Explain a decision to a colleague |
| Code analysis | The language feature it needs | How would you divide it? | A question for each file, with `where` | Tell the path without the code |

What is produced (the essay, the program) goes in `deliverables`, with its length.

**An activity without `prompts` is still a session.** It opens with its strict prerequisites, goes on with `instructions` and the resources, and ends with `deliverables` or `understandingCriteria` and the `debrief`. Prose is enough when there is one thing to do, for a text of our own, or for an oral evaluation. Do not invent prompts to fill the four moments.

### One home for each thing

| What | Goes in | Not in |
| --- | --- | --- |
| How to work, notation, what to have at hand, a text of our own | `instructions` | |
| A question or a task | `prompts[].text` | `instructions` |
| Its answer | `prompts[].answer` | `debrief`, or anything visible |
| An explanation that belongs to no single prompt | `debrief` | |
| What to look for, or what part can be skipped | `attention`, `skippable` | `instructions` |
| Who can skip the whole activity, because they already know it | `skipIf` | `skippable`, which is for parts |
| What an activity is for | `motivation` | `note` of the step, which says why it comes at that point of this route |
| Where to stop | `stops`, or `instructions` if there is no material to point to | |
| An error in a book | `errata` of the edition | `attention` |
| What one must know at the end, of an activity or a phase | `objectives` | `motivation`, `outcome` |
| What shows that it was understood, when it would give an answer away before | `understandingCriteria` | `objectives` |
| What the learner produces | `deliverables` | `prompts` |

`instructions` is always visible, so never answer there something that is asked. `debrief`, like every `answer`, stays hidden until the learner asks. If the learner needs an explanation to go on, it is not a debrief: put it in `instructions`. For a problem with hints and a full solution, write an exercise. An activity that has `prompts` keeps no questions in `instructions`: they would appear twice.

A figure is part of the application, and its name says what it shows. The loader cannot know which ones exist or what values they take. An application without that figure shows the prompt alone, so its `text` must make sense without it.

**Prerequisites** have a `relation`:

| Relation | Meaning |
| --- | --- |
| `strict` | Needed before starting |
| `recommended` | Helps, but is not needed |
| `acquired-during` | Learned in this same activity |
| `deepened-later` | Comes back later in more depth |
| `review` | Already known, worth refreshing. It also says that something is [read again on purpose](#reading-something-again) |

The `target` can be a concept, an activity, an edition, a part or a stage (`stage:<program>/<stage>`). Use `neededFor` when only some chapters or sections need it.

**Treatments** say how a concept is dealt with: `overview`, `intuitive`, `formal`, `proof`, `applied`. They are not a scale, so list all that apply. They let the application see that linear algebra "applied" in one program is not linear algebra "proof" in another.

To return to a subject at another depth, write another activity. It has different objectives, and progress on each one is separate.

### What one must know at the end

`objectives`, in an activity and in a phase, is the list that the learner sees before starting and comes back to at the end. The tutor and the evaluations use the same one. Each point is one line that begins with a verb, and is something to say, do or decide with the book closed.

```yaml
objectives:
  - Explicar por qué $F = ma$ no es sólo una definición, y qué hay que agregarle para que prediga algo.
```

Wrong: `Entender las leyes de Newton.` It is the title in other words, and nobody can find out whether they know it.

- The list is visible from the start: name the question and not its answer when a prompt or a problem asks for it.
- It informs. It locks nothing and gives no percentage.
- **Points have no identifier, so nothing may be recorded by their position:** they can be reordered and rewritten. When something has to be recorded for one point, a point will also be able to be `{ id, text }`, with its identifier in the ledger. Lists of plain text will stay valid.

## Exercises

`origin` says where the text comes from and decides what is required:

| Origin | Use it when | Also required |
| --- | --- | --- |
| `original` | You wrote it | `statement` |
| `reproduced` | You copied, translated or adapted it, and its terms allow that | `statement`, `source`, `licence` |
| `referenced` | It is protected | `source`, with its exact place. `statement` is not allowed |

`source` says where it comes from. If the work is in the catalogue, point to it with `edition` and, when it helps, `part`; otherwise write a `citation`. The exact place that `referenced` needs is a `part` or a `locator`:

```yaml
origin: referenced
source:
  edition: feynman-lectures-1/online
  part: ch07
  locator: <problem number as printed>
```

`hints` go from the lightest to the most revealing. `solution` has a short `answer` and the `reasoning`. The application must hide both until the learner asks. An activity lists the exercises that belong to it. One that closes a phase is named by the phase.

For an exercise that takes hours on paper there is also:

| Field | Says |
| --- | --- |
| `materials` | What to have at hand |
| `time` | Estimated time, and where to split it |
| `prerequisites` | What it brings together: the readings, each with a `note` that says what it uses of them |
| `criteria` | What a good answer has, with the same form as in an evaluation |
| `frequentMistakes` | Usual mistakes |
| `further` | A `question` to go further, and an `answer` that says where it leads. Without `answer`, it is an open question |

The application shows `statement`, `materials`, `time` and the question of `further`. Everything else gives something away, also `prerequisites`, so it stays hidden until the learner asks.

## Evaluations

`purpose` says when an evaluation makes sense:

| Purpose | When |
| --- | --- |
| `diagnostic` | Before starting, to find gaps |
| `comprehension` | Just after studying something |
| `integration` | To connect several topics, for example at the end of a stage |
| `retention` | Some time later. Use it for delayed review questions, asked weeks or months after |

Each question has a `prompt` and a guide for whoever assesses it, under `answer`: `expected`, `criteria`, `frequentMistakes` and `followUps`. A criterion can name the `dimension` of evidence that it speaks to.

A `multiple-choice` question also needs `correctOptions` and `distractors`. Explain what choosing each distractor reveals.

`oralGuide` turns the questions into an oral exam: how to conduct it, what to ask when a certain answer appears (`probes`) and how to close it. Say there what the learner has not studied yet.

## Programs

A program keeps five things apart:

| Thing | Where |
| --- | --- |
| Its way of teaching | `pedagogy` |
| Curriculum organization | `areas`, nested as deep as needed; `level` names each level |
| Recommended order | `route`, and optional `alternativeRoutes` |
| Conceptual dependencies | `prerequisites` of each activity, and `dependsOn` of concepts |
| Evidence of understanding | `evidence` |

**`pedagogy` is shared with the program.** Write in `motivation` and `constraints` only what anyone may read. Private motives and restrictions are personal state and do not go in these files.

The library of a program is not written as a list: it is the set of works used by its activities and its stages.

`areas` and `route` both point to activities and do not depend on each other. The route can alternate books and subjects, and an area can appear in several stages. There is one main route.

`version` is the version of the program's content. `format` is the version of this format, and changes only when existing files would stop being valid.

## Phases, readings and closing problems

A stage can be a list of `steps`, or have `phases`, which have the steps. It cannot have both. Each phase has:

| Field | Says |
| --- | --- |
| `id`, `title` | The only ones required |
| `outcome` | What the learner can do afterwards, in one sentence |
| `objectives` | [What one must know at the end](#what-one-must-know-at-the-end), point by point. It joins the readings and does not repeat their lists |
| `steps` | Its readings, in order. They can go to another book and come back |
| `closing` | The exercise that closes it: one problem that brings together what was read, not a list of drills |

**A reading is an activity, and it can be this short.** Someone who sits down and reads needs nothing to answer. Of these fields, only `objectives`, `motivation` and `skipIf` are optional:

```yaml
format: 1
kind: activity
id: my-physics.partial-derivatives
type: reading
title: Derivadas parciales
objectives:
  - Decir qué dice una derivada parcial sobre lo que pasa en las otras direcciones.
motivation: Herramienta mínima para obtener una fuerza a partir de un potencial.
skipIf: ya te suenan familiares.
resources: [{ edition: apostol-calculus-1/second, parts: [s4-22] }]
```

`skipIf` ends a sentence that begins with "Podés saltearla si". If only some sections can be skipped, use `skippable`; if it can be left out for no particular reason, `optional` in its step. What to look for goes in `attention`, one remark for each thing. A good place to rest goes in `stops`.

This is a phase with that reading and its problem, followed by a phase and a stage that are only planned:

```yaml
format: 1
kind: program
id: my-physics
version: 0.3.0
title: Mi programa de física
route:
  stages:
    - id: mechanics
      title: Volver a leer física
      phases:
        - id: forces
          title: Qué hace una fuerza
          outcome: Elegir entre fuerzas y energía, y decir qué se pierde y dónde.
          objectives:
            - Decidir si un problema conviene por fuerzas o por energía, y qué no te dice cada camino.
          steps:
            - activity: my-physics.partial-derivatives
            - activity: my-physics.gravitation
          closing: my-physics.sliding-block
        - id: rotation
          title: Lo que gira
          outcome: Usar el momento angular para saber cómo termina un sistema.
    - id: fields
      title: Campos y potenciales
      whyHere: Los teoremas integrales se repasan justo antes de usarlos.
      prerequisites:
        - { target: stage:my-physics/mechanics, relation: strict }
```

```yaml
format: 1
kind: exercise
id: my-physics.sliding-block
title: El bloque que no vuelve igual
origin: original
materials: [Papel y lápiz]
time: Alrededor de media hora.
statement: |
  Un bloque sube deslizando por un plano inclinado con rozamiento, se detiene y vuelve a bajar. ¿Llega con la misma velocidad con que
  salió? Contestá primero con fuerzas y después con energía.
prerequisites:
  - { target: activity:my-physics.partial-derivatives, relation: recommended, note: Obtener la fuerza a partir del potencial. }
hints:
  - Dibujá el rozamiento a la subida y a la bajada.
solution:
  answer: No. Llega más despacio.
  reasoning: |
    El peso hace trabajo total cero, porque el bloque vuelve a la misma altura. El rozamiento se opone siempre al movimiento, así que
    hace trabajo negativo en los dos tramos. La energía que falta es calor.
criteria:
  - description: las dos respuestas, por fuerzas y por energía, y que coinciden
frequentMistakes:
  - Cancelar el trabajo del rozamiento porque el camino es de ida y vuelta.
further:
  question: ¿Tarda lo mismo en subir que en bajar?
  answer: No, tarda más en bajar. La aceleración es menor.
```

**What is not written is not marked: it is missing.** The application must show it as such:

| Missing | Means |
| --- | --- |
| The `steps` of a phase | The phase is only planned |
| The `closing` of a phase | Its problem is not written yet |
| Both `steps` and `phases` in a stage, or `steps` in all of its phases | The stage is only planned |

**Order can change, identifiers cannot.** Progress is kept with the activity and not with its place, so a reading can move inside a phase, to another phase or to another stage, and phases can move between stages. Name a reading after its subject, not after its number or its phase. If a phase stops existing, record it in the [ledger](#how-identifiers-evolve) as `phase:<program>/<id>`.

## Planned stages

A stage without steps is planned but not written yet. It can already say what matters for the whole plan:

| Field | Says |
| --- | --- |
| `summary` | Its subjects, in one line |
| `purpose` | What it is for |
| `whyHere` | Why it comes at that point |
| `resources` | Its main works, in the order they are read, with the same fields as in an activity. `parts` says what is read and `note` what for. A book that is taken up again appears again |
| `prerequisites` | What the whole stage needs, which can be another stage |
| `destination`, `optional` | Its place in the whole route |
| `elaboration`, `reviews`, `verification` | What was done, reviewed and checked |

| Place in the route | Write |
| --- | --- |
| Trunk | Nothing |
| Destination: goes on from the end of the trunk | `destination: true` |
| Branch: for whoever wants it | `optional: true` |

What a stage leads to is not written: it is every stage that has it in its `prerequisites`. If a book or a chapter number is not confirmed, say so in the `verification` of the resource, and see [titles that nobody confirmed](#catalogue-works-and-concepts). Whether the learner owns a book is personal state.

```yaml
format: 1
kind: program
id: my-physics
version: 0.2.0
title: Mi programa de física
route:
  stages:
    - id: start
      title: Comienzo
    - id: gravitation-in-depth
      title: Gravitación en profundidad
      purpose: Volver a la gravitación con más matemática.
      optional: true
      resources:
        - edition: feynman-lectures-1/online
          role: supplementary
      prerequisites:
        - { target: stage:my-physics/start, relation: strict }
      elaboration: [bibliography-selected]
      verification:
        status: unverified
        note: Order proposed by the author. Not contrasted with the book.
```

When you write the activities, add `steps` or `phases` and keep the `id`. What each activity uses goes in the activity; leave in the stage only its main works.

## Verification

There are three separate records.

**`verification` says whether a claim was checked.** Put it on the object that makes the claim: an edition, a single chapter, a prerequisite, a solution. **A claim without it is unverified.**

```yaml
verification:
  status: verified
  checkedOn: "2026-01-31"
  sources:
    - citation: Table of contents of the printed edition
      locator: p. ix
```

```yaml
verification:
  status: unverified
  note: Chapter number recalled from memory. Check it against the table of contents.
```

`verified` needs the date and at least one source that you really consulted. 
**A verification supports only what its sources say.** Before you write it, ask whether someone who opens the source at that place would find the claim there. That a section uses a concept can be checked in the text. That something is recommended, or comes back later in more depth, is your judgement as author: leave it without `verification`, and give your reason in `note`.

Right: the first claim is in the text, and the second is marked as nothing more than a judgement.

```yaml
prerequisites:
  - target: concept:circular-motion
    relation: strict
    note: The section uses the centripetal acceleration without deriving it.
    verification:
      status: verified
      checkedOn: "2026-01-31"
      sources:
        - citation: The chapter, read in full
          locator: the section where it is used
  - target: concept:angular-momentum
    relation: recommended
    note: Author's judgement. It makes the law of areas easier to follow.
```

Wrong: having read the chapter does not verify an opinion about it. A YAML alias makes this mistake easy to repeat.

```yaml
prerequisites:
  - target: concept:circular-motion
    relation: strict
    verification: &read
      status: verified
      checkedOn: "2026-01-31"
      sources:
        - citation: The chapter, read in full
  - target: concept:angular-momentum
    relation: recommended
    verification: *read
```

A judgement is not covered by the block of its file or stage either, even when that block is `verified`.

What each block covers:

| Placed on | Covers |
| --- | --- |
| Work | Title, authors and year |
| Edition | Bibliographic data, not the contents or the errata |
| `contentsVerification` of an edition | Every part without its own or an inherited state |
| Part | That part and the parts inside it without their own |
| Resource | The choice of parts and the remarks |
| Prerequisite | What the sources say about it, such as that the text uses the concept. Not a relation that is a judgement |
| Solution, question | That item only |
| Stage | The claims in the stage without their own state |
| Whole file | The claims in the file without their own state |

**`elaboration` lists the work already done** on a program, stage, activity, exercise or evaluation. The states can be reached in any order:

| State | Reached when |
| --- | --- |
| `designed` | Purpose and place are decided |
| `researched` | Sources about the topic were consulted |
| `bibliography-selected` | The works are chosen |
| `bibliography-verified` | Works and editions were checked |
| `chapters-verified` | Chapters and sections were checked |
| `prerequisites-reviewed` | Prerequisites were contrasted with the text |
| `exercises-included` | Exercises are written or referenced |
| `solutions-verified` | Every solution was checked. It is rejected on an exercise whose solution is not `verified`, and on an activity that lists one |
| `evaluations-included` | Evaluations are written |

**`reviews` records each academic review that was completed.** It goes in the same places as `elaboration`. The reviewer is someone other than the author:

```yaml
reviews:
  - reviewer: Name of the person or agent
    reviewedOn: "2026-01-31"
    note: Only the derivations.
```

## How identifiers evolve

Learners keep progress for years, linked to identifiers. You can rename, move and reorder without doing anything, as long as the identifier stays the same.

When something stops existing, delete its definition and record what happened in a `changes` file. Each entry says what one identifier became:

```yaml
format: 1
kind: changes
changes:
  - from: activity:my-physics.mechanics
    to:
      - { target: activity:my-physics.kinematics, equivalence: full }
      - { target: activity:my-physics.dynamics, equivalence: partial }
    date: "2026-01-31"
    reason: It was too long for one unit, and dynamics now includes proofs.
```

| What happened | How to write it |
| --- | --- |
| Replaced | One item in `to` |
| Split | Several items in `to`, each with its own `equivalence` |
| Merged | One entry for each old identifier, all with the same `target` |
| Retired | `to: []` |

`equivalence` says how much of the **new** one is covered by what was done with the old one:

| Equivalence | Meaning |
| --- | --- |
| `full` | All of it. Whoever finished the old one has nothing left to do in the new one |
| `partial` | Some of it. The new one asks for something that the old one did not |
| `none` | Nothing. It takes the place of the old one, but has to be done from the start |

### What the learner sees

| What happened | The application shows |
| --- | --- |
| Replaced, with `full` | The mark of the old one in the new one |
| Merged, all with `full` | The mark, only if all the old ones have the same |
| `partial` or `none` | The new one as not done yet |
| **Split** | **Every part as not done yet, also with `full`** |

Nothing is deleted: what was written stays in the notes, and the learner can mark the new one.

**To divide a reading and keep its mark,** leave the old identifier in one of the parts, the one that takes most of it, and give the others new ones. The old one still exists, so it needs no entry in the ledger. The others appear as not done yet.

### Another book

**If a program stops using a book, leave it in the catalogue.** Nothing more is needed: a work that nobody uses is neither an error nor a warning.

A reading that now uses another book:

| Whoever read the old one | Do |
| --- | --- |
| Already knows what the `objectives` ask | Keep the identifier: the reading still counts as read. The old book can stay with the role `alternative` |
| Would have to read the new one | Write another activity with a new identifier, and record the old one, usually as `partial` |

Only if a work really has to go does it need an entry. `to: []` is enough for it and all its chapters. With a successor, `equivalence` says how much of the new book is read by whoever read the old one: `full` for the same text with another identifier, and `none` or `partial` for another book. Then each chapter without the same identifier in the new book needs [its own entry](#identifiers-inside-something-that-was-replaced).

### How much to say that it covers

**A piece absorbed by something larger is `partial`, also when the larger one already existed.** To choose, ask what is missing from the new one for someone who only did the old one, not whether everything old was kept. Here a short reading on pendulums became part of the reading on oscillations, which was already there:

```yaml
format: 1
kind: changes
changes:
  - from: activity:my-physics.pendulum
    to: [{ target: activity:my-physics.oscillations, equivalence: partial }]
    date: "2026-01-31"
    reason: It is now one section of the reading on oscillations.
```

With `full`, a learner who only read about pendulums would be shown as having finished all of oscillations. The same goes for a merge: each old piece is usually `partial`.

- Identifiers are written `<kind>:<full identifier>`, and a successor is of the same kind.
- `from` must no longer be defined, must never be used again, and has only one entry in all the files.
- Never delete an entry. [Comparing two versions](#compare-two-versions) finds what is missing. If a successor is replaced later, add another entry and the chain is followed. A chain can never come back to where it started.
- If the meaning changes so much that old progress would mislead, use a new identifier and record the replacement.

### Identifiers inside something that was replaced

The full identifier of a chapter, question, prompt, area, stage or phase includes its owner, so it changes when the owner does. Often you do not need to write anything: **when the owner has exactly one successor, and that successor has a child with the same local identifier, the child follows it**, with the `equivalence` of the owner. **When the owner was retired, its children are retired with it.** Retiring a book takes one entry, not one for each chapter. Both rules hold through several levels and changes: from work to edition to chapter, or when an owner was replaced by another that was retired later.

In any other case, give the child its own entry: the owner was split, or the child disappeared, changed its identifier or moved elsewhere. Without it, nothing says what happened to the child, which is not the same as retired. An entry of its own always comes first, so a question can survive an evaluation that was retired.

Here `my-physics.oral` was replaced by `my-physics.exam`, but one of its questions went to another evaluation:

```yaml
format: 1
kind: changes
changes:
  - from: evaluation:my-physics.oral
    to: [{ target: evaluation:my-physics.exam, equivalence: full }]
    date: "2026-01-31"
    reason: The same exam in writing, without the question that moved.
  - from: question:my-physics.oral/falling-moon
    to: [{ target: question:my-physics.review/falling-moon, equivalence: full }]
    date: "2026-01-31"
    reason: It works better as a delayed review question.
```

`question:my-physics.oral/why` needs no entry if `my-physics.exam` also has a question `why`.

## Rules for honest content

1. Never invent a chapter, section, title, edition or prerequisite. Leave out what you do not know.
2. Mark as `verified` only what you checked and the source says, and say where. Memory is not a source, and a judgement is not verified by one.
3. Do not copy protected text. Use `origin: referenced`.
4. Write in the language of the learner. Identifiers are in English or neutral.

## Maintaining this package

| Command, from this directory | Does |
| --- | --- |
| `npm test` | Runs the tests |
| `npm run typecheck` | Checks the types |
| `npm run schemas` | Regenerates `schemas/` after a change in `src/schema/` |

The schemas in `src/schema/` are the only source of the static types and the JSON Schemas. A test fails if `schemas/` is out of date.

Code that stores or reads validated content imports, besides the loader:

| Export | Use |
| --- | --- |
| `documentSchemas` | The Zod schema of each kind of file, to read back what was stored |
| `definitionsOf` | Every identifier that a document defines, nested ones included, with its name |
| `Ledger` | What became of old identifiers. `resolve` follows every change and says where one leads today, how much of each successor is covered and whether it was split |
| `entityReference`, `describeReference` | The schema of a typed reference, and its name in a message |
| `ownerOf` | What contains a nested identifier, such as the edition of a chapter. Give it only references already validated with `entityReference`: it does not check them |

The loader keeps all the content in memory. It assumes programs of decades, with thousands of activities, and its cost grows in proportion to the size of the files.

Dependencies: `zod` defines the schemas and `yaml` reads the files; Node has neither. `typescript` and `@types/node` only check types, because Node 24 runs the TypeScript sources directly.
