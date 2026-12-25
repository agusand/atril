# From nothing to a program in Atril

For an agent, or a person, that writes a program for the first time. No application code is needed. Every command goes from the root of the repository.

**1. Prepare.** Node 24 or later. Only the first time:

```sh
npm ci
```

**2. See what there is.** Works and concepts are shared, so what is already there is not written again. Look for your books by author in `content/catalogue/works/`, and for your concepts in the `concepts-` files of `content/catalogue/`. This shows the programs, and what each one has:

```sh
node packages/academic-content/src/cli.ts coverage content
```

**3. Write the files.** The [minimal example](README.md#minimal-example) is a whole program in three files, which can be copied as they are. Copy it and change it, in this order, because each file names the ones before it:

| File, in `content/` | Says | Guide |
| --- | --- | --- |
| `catalogue/works/<work>.yaml` | The book, its edition and the chapters that you need | [Works and concepts](README.md#catalogue-works-and-concepts) |
| `programs/<program>/activities/<activity>.yaml` | One reading: which chapters, what for, what one must know at the end | [Activities](README.md#activities) |
| `programs/<program>/exercises/<exercise>.yaml` | The problem that closes a phase | [Exercises](README.md#exercises) |
| `programs/<program>/program.yaml` | The stages and phases, with the readings in order | [Programs](README.md#programs), [phases](README.md#phases-readings-and-closing-problems) |

What is only planned can stay so: a stage needs just its `id` and `title`. What makes content good, and how long each thing should be, is in [`content/README.md`](../../content/README.md). Never write a chapter, a title or an edition from memory as if it had been checked.

**4. Check, correct, check again.**

```sh
node packages/academic-content/src/cli.ts check content --program <program>
```

`content: valid` is the goal. `--program` leaves out the warnings of the other programs, never their errors. Each error says its file, its place and what to do. When every file is right by itself, the references between them are checked, so a second list can appear. **Warnings** do not stop anything: correct each one, or be able to say why it stays.

**5. If you changed something that was already there,** see what it means for whoever studied it:

```sh
node packages/academic-content/src/cli.ts compare content --since HEAD
```

Nothing may be left in "Taken away without an entry in the ledger". Put the identifier back, or [record what became of it](README.md#how-identifiers-evolve). Before you divide a reading or change its book, see [what the learner will see](README.md#what-the-learner-sees). To compare with an older version, write its commit instead of `HEAD`.

**6. See it.** There is nothing to import: the application reads `content/`. Use one of these, and open <http://127.0.0.1:5187>. The program is in the home. `Ctrl C` ends it.

| Command | For | After changing a file in `content/` |
| --- | --- | --- |
| `npm run dev` | Looking. Nothing is saved | The page loads again by itself |
| `npm run dev:study -- --data <folder>` | Using it: marks and notes are saved in a temporary study, in that folder. Choose one outside the repository, always the same | End it and start it again. Until then the page offers a newer version, which loading again does not solve |

Neither opens the study of the person, and in both the tutor is off. The page of a book is `/biblioteca/<work>_<edition>`.

**7. Take it to the Atril of the person,** the one that they use every day, installed on this computer. It is theirs: do each of the two only if they say yes.

First, save the content in Git, because only that is accepted. Look at what there is, and add only your files:

```sh
git status --short content
git add <your files>
git commit -m "feat(content): <what it adds>"
```

Then update Atril. It also takes the code of the application as it is in this folder, so ask too if `git status --short` shows changes that are not yours:

```sh
npm run deploy
npm run atril -- estado
```

The first one speaks Spanish, takes some minutes, and checks everything again. If something fails, it says so and the version that was in use stays. The study of the person is kept. The second one says whether Atril runs, and at which address to see it. If Atril was never installed there, stop and tell the person: installing it asks for decisions of theirs, which are in [`deploy/README.md`](../../deploy/README.md).
