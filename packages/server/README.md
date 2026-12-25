# Study server

The base that every program shares: the validated content and the personal state of the learner, kept apart. A small service gives them to the application, only on this computer.

## Use it

From the root of the repository:

```sh
npm run build                                      # the application
npm start --workspace server -- --create           # the first time
npm start --workspace server -- --second E:\atril  # from then on
```

Then open <http://127.0.0.1:5287>. Ctrl+C stops it.

| Command | Does |
| --- | --- |
| `npm start --workspace server -- [options]` | Starts the service. It makes a copy when it starts and then each day |
| `npm run atril --workspace server -- backup` | Makes a copy now |
| `npm run atril --workspace server -- recover` | Puts back the last good copy. It says of when it is, how many changes it has and what would be missing, and asks first |
| `npm run atril --workspace server -- keep <copy>` | Answers "I know, I restored an older one" when it warns that a copy has changes that the study does not have |
| `npm run atril --workspace server -- restore <copy>` | Puts back a copy that you choose |
| `npm run atril --workspace server -- export <folder>` | Writes everything as text that a person can read |

`--help` after any of them explains its options. The study lives in `%LOCALAPPDATA%\Atril` (on Linux, `~/.local/share/atril`; on macOS, `~/Library/Application Support/Atril`), or in the folder given with `--data`. A folder in this repository or in OneDrive is refused. New content files are read when the service starts.

**If something goes wrong**, read the message and run the command that it gives, as it is: it already has the folders of the study. `recover` and `restore` need the service stopped, and never delete what was there.

**If it says that a copy has changes that the study does not have**, an older or empty study took the place of the last one. It says so each time that it starts, also after you record something new. `recover` says what each one has that the other does not, and asks. If you put the older one there on purpose, `keep` ends the warning. A yes to `recover` also ends it for what it said would be missing. `restore` asks nothing, so the warning comes after it.

**If it says that a copy is of a newer version of Atril**, that copy is not damaged. It can have texts that are nowhere else, so do not delete it: update Atril to use it.

**A deployed copy** does not need the working tree. `--content` and `--web` say where its content and its built application are, `--port` its port, and `--public https://<name>:<port>` the address with which Tailscale publishes it. With `--unattended` it writes what it says in `service.log`, in the data folder, and keeps at most the last 2 MB. If the person has another command to recover, say it with `--recover-command`: the messages of `start` and `GET /backups` then give that text, as it is. If another program sends the copies to another place, `--outside-copies <file>` says where it writes how that goes: see [Copies](#copies). `--tutor <folder>` turns [the tutor](#the-tutor) on.

### As a scheduled start

What the task of Windows, or of another system, needs to know:

- **Command:** `node <copy>\packages\server\src\cli.ts start --unattended --data <folder> --content <folder> --web <folder> --second <folder> --public <address>`, with absolute paths. It does not depend on the current folder.
- **User:** the person who studies, not the system. Without `--data` the folder depends on the user, and the user also has to be able to write in the second one.
- **Create it once by hand** with `--create`, never in the task: with it, starting fails when the study already exists.
- **Only one:** a second start on the same data ends with code 1 and `in-use`, and does no harm. So does one with the port taken.
- **How it ends:** 0 when it was stopped, 1 when it could not start or fell, 2 when the command or an option is not understood. Restart it after a 1, with a pause of a minute. A folder or a public address that is refused also ends with 1. That, `damaged` and `restore-interrupted` need a person: restarting does not help.
- **Stopping it** in any way is safe, also ending the process. No confirmed change is lost.
- **What it says** goes to `service.log`, in the data folder. What cannot be written there goes to the error output.
- **The clock** can be wrong when Windows starts. Copies go on when it is corrected, but a change that arrives meanwhile can be refused (`implausible-time`) or keep a wrong date.
- **To update it:** stop it, change the copy of the code, the content and the application, and start it. A migration makes its own copy before.
- **Copies** are made in a process of their own, and the service goes on answering. The one of the start comes before the first answer: see [Size](#size).

**Give it a second folder with `--second`, on another disk or device.** Without it, one failure of the disk takes the study and its copies.

**To install it on another computer**, copy the repository and the newest `personal-*.db`, run `restore <copy>`, and start it without `--create`.

## From code

```ts
import { createStudy, openStudy } from "server";

const study = openStudy({ dataDirectory, contentDirectory }); // createStudy, only the first time
await study.content.refresh();          // validates and stores the files again if any changed
study.progressOf("physics-example");    // what is recorded about everything the program covers, or undefined
study.studyOf("physics-example");       // that, with its texts and when each activity was begun again
const contentFingerprint = study.content.fingerprint(); // read it together with what you show, without waiting in between
study.record({
  changeId, deviceId, occurredAt, contentFingerprint,
  field: "reading", reference: "part:some-book/first/ch7", value: { status: "in-progress", page: "112" },
});
study.undo({ changeId: another, deviceId, occurredAt, undoes: changeId });
study.writings("activity:some.activity"); // what the learner wrote about it and what it asks
study.texts({ words: "energia", limit: 50 }); // the texts of all the programs or of one, to look through and to search
study.summary(since);                   // what was done of each program, in counts and dates
study.suggestions();                    // old identifiers that need a decision
study.history({ reference, limit: 50 });
study.close();
```

`record` and `undo` accept anything and validate it. They return the stored change, or a `refusal` with its `code` and `message`; a refused change stores nothing. Problems with the databases themselves are thrown as `StorageError`, also with a `code`.

## Where data lives

The service and the commands choose the folder. From code, it is `dataDirectory`.

`createStudy` creates `personal.db` and fails if there is one. `openStudy` never creates it: if the file is missing or empty it fails with `missing-database`, because starting again in silence would hide a loss.

`createStudy` also refuses, with `lost-database`, when there is no `personal.db` but there are signs that there was one: `content.db`, `backups/`, what a restore left (`replaced-…`, `restoring.partial`), or the journal that SQLite leaves when it is interrupted (`personal.db-journal`). Restore a backup. If there is nothing to restore, or the interrupted one was the first run, `createStudy({ ..., startOver: true })` begins again. That journal is never deleted: it is renamed to `personal.db-journal.kept-<time>`, in case it helps to recover something. `startOver` never replaces a database that has something.

`dataDirectory` has no default and must exist. Keep it outside the repository and outside folders that another program synchronizes.

| File | Holds | If it is lost |
| --- | --- | --- |
| `backups/` | Copies of `personal.db` | See [Copies](#copies) |
| `known-branches.json` | What the person said to know that is missing in the study | It asks again |
| `personal.db` | Current state, texts, journal, and what each thing was called when something was last recorded about it | Only a backup brings it back |
| `content.db` | A copy of the last valid content | Delete it at will: it is built again from the files. It also remembers what the questions said in the contents before, for a device that still shows one of them |

Opening uses the content already stored and does not look at the files. `refresh` compares the bytes of the files with those of the last build and does nothing if they are the same. If the new files are not valid, it returns the problems, and `serving` says what is left:

- `last-valid`: the content from before stays in use. This also holds when the rules of validation changed since then.
- `nothing`: there is no content that this version can read. That happens if `content.db` is missing or its tables have another format, and the files are not valid either. `progressOf` returns undefined, `suggestions` is empty and `record` is refused with `content-unavailable`. The history and undo still work. A store with another format is not deleted until there is a valid one to replace it.

A program covers the activities of its routes, phases and areas, the problems that close its phases and those of its activities, the editions and parts those activities and its stages use (with the sections inside them), the concepts they treat or need, and the parts and concepts that their prompts point to. Adding a program is adding files.

## The API

`startService(options)` starts it. The commands use it too.

Under `/api/1`, in JSON. `server/protocol` has the Zod schemas of every request and answer, and a browser can import it. There (the `browser` condition of `package.json`) it tells Zod not to make code, because the pages forbid it (`z.config({ jitless: true })`, for all the schemas of the page).

| Request | Gives |
| --- | --- |
| `GET /content` | The programs, and the fingerprint of the content in use |
| `GET /programs/:program` | Its routes, stages, phases, steps and areas, and the title of everything it covers, in order of study: see [The route](#the-route) |
| `GET /programs/:program/study` | Everything that is recorded about it, to open the application with one request: see [below](#opening-a-program) |
| `GET /programs/:program/progress` | Only the progress of all of that |
| `GET /writings?about=activity:…` | What the learner wrote about an activity, an `evaluation:` and what they ask, an `exercise:`, a `phase:` or a `program:` |
| `GET /texts?program=…&kind=…&open=true&words=…&before=…&limit=…` | All the texts, the last changed first, to look through them and to search: see [below](#all-the-texts) |
| `GET /summary?since=…` | What was done of each program, in counts and dates: see [below](#what-was-done) |
| `GET /suggestions` | Old identifiers that wait for a decision |
| `GET /history?reference=…&before=…&limit=…` | Changes, the newest first. 100, or up to 500 |
| `GET /backups` | For each folder of copies: where it is, when the last one was made, how many there are, the code of the last `failure`, whether it is on the same volume, how many are `apart`, and the one that is `ahead`: it has changes that the study does not have (see [Copies](#copies)). `newer` lists those that a newer version of Atril wrote, as `{ file, time, changes }`: to use them, update Atril. `second` is null when there is no second folder. Also `lastTry`, and `recoverCommand`: what to write in that computer to put back the last good copy. `outside` is the copy in another place, or null when it is not known (see [Copies](#copies)) |
| `POST /backups/known` | `{ "branch" }`, of the copy that is `ahead`: the person knows and it was on purpose. Gives the same as `GET /backups`, or `404` with `unknown-branch` |
| `GET /tutor`, `POST /tutor/…`, `GET /conversations` | See [The tutor](#the-tutor) |
| `POST /changes`, `POST /undos` | `201` with the stored change, or `200` with `applied: false` if it was already there |

### The route

`GET /programs/:program` gives each stage with its `steps`, or with its `phases`, which have the steps. What is not written yet has `isPlanned: true`, and says only what it will be.

| Of | Fields |
| --- | --- |
| A stage | `title`, `summary`, `purpose`, `whyHere`, `optional`, `destination`, `isPlanned`, `steps`, `phases`, `resources`: its main works in the order in which they are read |
| A phase | `title`, `outcome`, `isPlanned`, `steps`, `closing`: the `exercise:` that closes it, or null |
| A step | `activity`, `optional`, `note`, `skipIf`, `resources`: what is read of which book, in order |

A resource has `edition`, `parts` (empty for the whole edition), `role` and `note`. The names are in `titles`. The words of a problem, its hints and its solution are not here: they are content that an application carries.

### Opening a program

`GET /programs/:program/study` gives, all of the same moment:

| Field | Has |
| --- | --- |
| `activities`, `parts`, `concepts`, `problems` | The same as `progress`. Each activity and each problem also has `restartedAt` |
| `sessions` | Each detail of a session that has a value: see [How a session goes](#how-a-session-goes) |
| `writings` | The same as `GET /writings`, for all its activities, their evaluations, its problems and its phases, and for the program itself |
| `unplaced` | The texts about something that its activities no longer have: see below |
| `seq` | The last change that is in the answer. If `GET /history?limit=1` has a later one, something changed |

**What left every route is here too.** An activity, an evaluation or a problem that stays in the content and that no program covers any more comes in the study of every program, with its chapters and its texts, and only if something is recorded. It is not in `progress`, in the outline nor in `GET /summary`, so it counts for nothing. The tutor can be asked about it.

**`restartedAt`** is when an activity was begun again for the last time: when it was recorded as `pending`, in the time of the learner. It is null if it never was. What has an earlier `occurredAt` belongs to another time, and nothing of it is deleted. If it is undone, `restartedAt` goes back too. When an identifier changes, it goes where the texts go.

**`unplaced`** has the texts whose prompt or question was replaced by something that is not the same, was retired or is gone. They are not in `writings`. Besides what a text has, each one says:

- `owners`: the activities, evaluations, problems and phases of the program in which to show it, or the program;
- `title`: what it was about, as it was called when it was written;
- `reason` and `successors`: why it waits and what the learner can decide, as in `GET /suggestions`. See [Identifiers that changed](#identifiers-that-changed).

It leaves this list when the learner accepts it for a successor, and then it is in `writings`, or declines it. It can be edited and deleted meanwhile. The texts of an activity that was retired have no step in which to show them: they are only in `GET /suggestions`.

### All the texts

`GET /texts` gives what the learner wrote, the last changed first by their own clock. All its parameters are optional and go together:

| Parameter | Leaves only |
| --- | --- |
| `program` | Those that a program has. Without it, also those about something that no program has any more |
| `kind` | Those of a [kind](#what-the-learner-writes) |
| `open=true` | The doubts that are not solved |
| `words` | Those that have all these words, in any order and also inside others: `integral` finds `integrales`. Accents and capitals do not count, so `ano` finds `año`. It looks in what the learner wrote, formulas included, and not in titles. At most 200 characters |
| `limit` | The first 50, or up to 200 |
| `before` | Those that follow: the `next` of the page before, as it came. `next` is null in the last page |

Besides what a text has, without `askedAs`, each one says:

- `shownAt`: what it is shown at today, as a list. It is empty while the text waits for a decision, or when what it was about is gone;
- `owners`: the activities, evaluations, problems, phases and programs in which to open it. It is empty when nothing has it any more;
- `title`: what the first of them is called today or, without any, what it was called;
- `asked`: what it was asked, with the words of when it last changed, or null when it answers nothing;
- `placeTitle`: the book and the chapter of its `place`;
- `programs`: the programs that have it.

A text that changes between two pages goes to the front and is not repeated. The others are neither repeated nor lost.

### What was done

`GET /summary` gives the `seq` of the last change and, for each program:

| Field | Has |
| --- | --- |
| `readings` | How many activities are `written`, and how many were `completed` and `skipped`. What is skipped was not done |
| `books` | The same of each edition that is the main work (`core`) of some activity. One that is read with two books is in both, so these do not add up to `readings` |
| `closedPhases` | Those with every step that is not optional completed or skipped, and their problem `done`. The date is that of the last of those |
| `problems` | Those with something recorded: their `status` and, apart, how it went (`outcome`) since it was begun again, or null |
| `openDoubts` | How many doubts are not solved |
| `done` | The activities completed, the chapters read and the problems done, the last one first, since the moment `since` (UTC, in milliseconds). The client groups them by weeks |

It comes from what is recorded now, so what was undone or begun again is not there. **A date is when it was recorded**, which can be long after reading, as when somebody marks at once what they had read before. Something that two programs share is in both. There are no percentages, streaks or study time, on purpose.

### The tutor

[`packages/tutor`](../tutor/README.md) answers, with the Gentle Shell of this computer. It is off without `--tutor <folder>` (`tutor` in `startService`): a folder for its engine, outside the repository, that is made when it is first used and holds nothing of the study. Without a tutor everything else works the same.

| Request | Does |
| --- | --- |
| `GET /tutor` | Its state: `status` (`available`, `starting` or `off`), the `problem` that turned it off, as `{ code, message }` with a message for the person, `canAsk`, and `answering`, the conversation in which it is writing, or null |
| `POST /tutor/prepare` | `{}`. Starts the engine, which takes some seconds, and gives the state without waiting. For when the person opens the tutor |
| `POST /tutor/questions` | Asks, and gives the answer [as it is written](#a-live-answer) |
| `POST /tutor/cancel` | `{ conversation }`. Stops what is being answered there. `{ cancelled: false }` when nothing is |
| `GET /conversations?program=…&about=…&book=…&before=…&limit=…` | The conversations, the one with the last message first: 50, or up to 200. `book` is an `edition:`. For the next page, send its `next` as `before` |
| `GET /conversations/:conversation` | One, with its `messages` in order, or `404` with `unknown-conversation` |
| `POST /changes` | Deletes one: see [below](#conversations) |

- **`available` means that nothing is known against it.** Whether Gentle Shell is installed is known after preparing or asking.
- **With `canAsk`, ask although it is off.** An expired session or an exhausted quota is only known to be over when a question is answered. Without it, it stays off until Atril starts again.
- **The page sends the place, the question and the conversation**, and nothing of what the tutor is told: `{ conversation, program, about, text, deviceId, contentFingerprint?, utcOffset? }`. `about` is a reading (`activity:`), a problem (`exercise:`), a `phase:` or a `program:`, which the programme must have. `src/tutor-context.ts` writes the rest from the content and the study.
- **What the person did not open** goes marked as private: the other hints and the solution of a problem. What was opened before beginning it again counts as not opened.

#### A live answer

The answer is `application/x-ndjson`: a JSON object in each line, and empty lines to skip, which keep the connection alive. The events come in this order:

1. `sent`: the `parts` that go with the question, each with `isPrivate` and `isCut`, and `addedByClaude`;
2. `starting`, only if the engine was closed;
3. `thinking`;
4. `text`, the next piece, and `attempt`, something asked of the tutor that it cannot do: any number of each;
5. `ended`: the `answer` as it was kept, and the `problem` or null. `answer` is null only if it could not be kept (`not-kept`): the text is then only on the screen.

If the question is refused there are no events, but an error as any other. Its `message` is in Spanish, for the person, except for those of every request, such as `invalid-request`:

| Status | `code` |
| --- | --- |
| 400 | `empty-question`, `long-question` |
| 404 | `unknown-place` |
| 409 | `busy`: there is one question at a time, for all the devices. `deleted-conversation` |
| 503 | `turned-off`, `unsafe`, `closed` |

**Closing the page, or losing the connection, stops the answer**, and what had arrived is kept. **Never send a question again by itself:** read the conversation first, because it may have been asked. That is why the client makes the identifier of the conversation.

Of what fails, only the code goes to the log. When the service stops, it cancels the answer, keeps it and closes the engine. It waits at most 8 seconds for that.

### Changes and errors

Every answer about the content has its `contentFingerprint`. Send with each change the one of what was on screen. An application that carries the content inside gets it when it is built, from the same files, before and after it reads them. It uses it only if both are equal, and otherwise leaves it out:

```ts
import { fingerprintOf } from "server/content-fingerprint";
const before = await fingerprintOf(contentDirectory);
// Read the files here.
const contentFingerprint = before === await fingerprintOf(contentDirectory) ? before : undefined;
```

It depends on every byte of the files and on the rules of this version, so another version of the code or other line endings give another one.

An error is `{ "error": { "code", "message" } }`. The codes of a refused change are those of `record`. An error never names folders or shows internal details: those go to the log of the service, which never has what the learner wrote. Only `GET /backups` says where the copies are.

| Status | When |
| --- | --- |
| 400, 413, 415, 422 | The request is not valid, is larger than 256 KB, is not JSON, or has an impossible time |
| 403 | It comes with another name (`wrong-host`) or from another site (`wrong-origin`) |
| 404, 409 | It speaks of something that does not exist, or does not fit with what is recorded |
| 500, 503, 507 | The service failed, is busy or has no content, or the disk is full |

**What can be sent again.** A change or an undo can always be sent again **exactly as it was**, with the same `changeId`, `occurredAt` and `contentFingerprint`: it is never applied twice. `200` with `applied: false` says that it was already there. So the client keeps each change until it gets `200` or `201`, and does this with the rest:

| Answer | Stored | What to do |
| --- | --- | --- |
| None: the connection ended or it took too long | Perhaps | Send it again |
| `503` with `locked` | No | Send it again after a second or two. It happens during a copy when the study is very large |
| `500` | Perhaps | Send it again later, a few times. Then say it to the person |
| `503` with `read-only`, `newer-database` or `content-unavailable`, `507` | No | Say it to the person, and send it again when it is solved |
| `422` with `implausible-time`; `404` with `unknown-reference`, `unknown-successor` or `unknown-change` | No | The same answer comes back until the clock is right, the content has it, or the change to undo has arrived. Keep it and say it to the person |
| Any other `4xx` | No | Do not send it again by itself: it is not valid, or no longer fits with what is recorded |

`POST /backups/known` can also be sent again.

**Who can use it.** It listens on `127.0.0.1` and answers only to its own names and pages. It has no password: any program of this computer can ask it. To open it from other devices, publish it with Tailscale and give that one address as `publicAddress`: an exact `https://` name and port, without patterns. Everybody who can open that address can read and write the study. A development server that passes `/api` on has to send the address of the service as `Host` and `Origin`; in Vite, `changeOrigin: true` and `headers: { origin }`.

Two services cannot use the same data: the second one fails with `in-use`. Backing up and exporting can run at the same time.

## What is recorded

Each thing has one current value, stored under its typed reference:

| `field` | About | `status` |
| --- | --- | --- |
| `activity` | An activity | `pending`, `in-progress`, `partially-completed`, `completed`, `skipped` |
| `reading` | A chapter, a section or a whole edition | `pending`, `in-progress`, `partially-read`, `read`; with a `page` when in progress or partially read |
| `understanding` | A concept | `pending`, `understood`, `needs-review` |
| `problem` | An `exercise:`, solved on paper | `pending`, `in-progress`, `postponed`, `done` |

- **Read is not understood.** These are three separate records, and none changes another. Only the learner says that a concept is understood.
- **Shared or not.** Parts and concepts belong to the catalogue, so every program shows the same record. Activities belong to a program. If two programs list the same activity, it is one activity and has one status.
- **Only an activity can be skipped.** Skipping is a decision about one program, and a chapter belongs to all of them: skipping it in one would show it as skipped in the others. "I know it already" about a reading is its activity `skipped`: it is neither pending nor read, and its chapters stay without anything recorded.
- **Done is not well done.** `done` says that a problem was worked on until the end. How it went is its `outcome`, and neither changes the other. `postponed` is "not now", and `pending` begins it again.
- **A whole edition** can be recorded, for example a paper without listed chapters. A program shows the edition when it lists no parts of it, or when something is recorded about it. If the edition gets chapters later, its record stays and is shown next to them. The chapters start with nothing: having read the whole does not mark them.
- **Nothing recorded is `null`.** `pending` is a statement: "I take this as not done".
- Any status can follow any other. Nothing is blocked.
- `page` is text, as printed: `"xii"` is a page.

### How a session goes

A change with `field: "session"` records one detail of the session of an activity:

```ts
{ field: "session", reference: "activity:some.activity", detail: "outcome", value: { outcome: "needs-review" } }
```

| `detail` | About | `value` |
| --- | --- | --- |
| `act` | An `activity:` | `{ act }`, the moment in which one is: `begin`, `recall`, `try`, `read`, `rebuild`, `compare`, `discuss`, `later` or `finish` |
| `place` | An `activity:` | `{ where, page?, passage? }`, where one is in what is read: see [Places](#places) |
| `outcome` | An `activity:` or an `exercise:` | `{ outcome }`, how it went for the learner: `understood` or `needs-review` |
| `recall` | A `prompt:` | `{ remembered }`, true or false |
| `practice` | A `prompt:` | `{ way }`, how it was answered without writing it here: `aloud` or `on-paper` |
| `answer` | A `prompt:`, a `question:` or an `exercise:` | `{ seen: true }`: its answer, or the solution of the problem, was opened |
| `hint` | An `exercise:` | `{ hint }`: which one was opened, from 1. `sessions` has one entry for each hint, since its first time, as with an answer. `null` takes them all away |

- **How it went is the judgement of the learner.** It changes neither the `status` of the activity nor what is recorded about its concepts, and they do not change it.
- **Each detail is a value of its own**, so two devices do not write over each other's, and each one can be undone.
- `value: null` takes it away. It is also a statement: a value of an old identifier does not come back in its place.
- **Of an answer that was opened, only the first time counts.** Every time can be sent: `occurredAt` is that of the first one since the activity was begun again, whatever arrives first. If it was not opened since then, it is that of the first one of all, which is before `restartedAt`. It is only a fact, so when identifiers change it goes where the texts go and is never a suggestion. The export says next to each text whether it was written before or after, only if it is known.
- What belongs only to the screen, such as the answers that are open now or how a figure is set, is not recorded.
- **A new detail** is a new schema in `src/study-state.ts`, its place in the two lists of details of `src/protocol.ts` (`studyAnswer` and `suggestionsAnswer`) and its words in the export. The tables do not change. A service from before it does not open a study that already has it, and says `newer-database`.

### Places

A text and the `place` of a session say where in the material with `where` and, if it helps, one thing more:

| `where` | Also | Is |
| --- | --- | --- |
| `part:` or `edition:` | `page`, as printed | A page of a book, or its beginning |
| `activity:` | `passage`, the title of a piece of its text as the author wrote it, in one line of at most 300 characters | A passage of a text of ours, or its beginning |
| `prompt:` | | Something that is asked |

`where` has to exist. Nothing checks that the edition has the page or that the text has the passage. A place is not translated when identifiers change: a page is always of the edition that it names.

### What the learner writes

A text is a change with `field: "writing"`. The client makes its identifier, `writing`, so there can be many about the same thing:

```ts
{ field: "writing", reference: "activity:some.activity", writing: "<uuid>", basedOn: null, value: {
  kind: "doubt", text: "¿Por qué se anulan?", resolved: false, place: { where: "part:some-book/first/ch7", page: "112" } } }
```

| `kind` | Is about |
| --- | --- |
| `prediction` | A `prompt:` |
| `answer` | A `prompt:`, a `question:` of an evaluation, or an `exercise:`: what came out, or where one got stuck |
| `explanation` | A `prompt:`, or an `activity:` that does not ask for it |
| `doubt` | An `activity:` or an `exercise:`. It is the only one that can be `resolved` |
| `note` | An `activity:`, an `exercise:`, a `phase:` or a whole `program:`. It answers nothing |

**A doubt is solved, and opened again, with an edit** that only changes `resolved`. As any other, it can be undone.

**A version from before the notes does not open a study that has one**, and says `newer-database`: update it, and never put an older copy in its place. If the note was deleted or undone it can open it, except when a deleted one was about a phase or a program, but not its history nor its export.

A text is linked to the identifier of what was asked, never to its wording or position. `place` is optional and says [where in the material](#places). Text is Markdown with formulas in TeX, as it was typed, with at most 20,000 characters.

**Every change of a text says what the learner had in view.** `basedOn` is the `changeId` that came with the text, or that of the last change that the client made to it, whether it was answered or not. It is `null` for a new one. The service decides in one transaction:

| The version in view | An edit | A deletion |
| --- | --- | --- |
| Is still the current one | Changes the text | Deletes it |
| Is not: the text changed elsewhere | **Both stay.** The new one becomes a text of its own | Is refused with `changed-later`: the edited text stays |
| Is not: the text was deleted elsewhere | Brings it back with the new words | Is refused with `nothing-recorded`: it is already done |
| Is not in the study, as after putting back an older copy | Is kept in the text if it has nothing, and otherwise as a text of its own | Is refused, as above |

- **The answer says where it was kept.** In `change`, `writing` is the text that has it. `apartFrom` is the one that was sent, if they are not the same. From then on the client uses `writing`. Until it knows, it can go on sending the old one: a change goes after the one that it is `basedOn`.
- **Each text says of which one it is another version** (`apartFrom`), to show them together. The person keeps both, or deletes one.
- **It ends the same whatever arrives first**, also when changes are sent again. Only which of the two keeps the first identifier depends on the order. Two devices that write exactly the same without knowing of each other leave it twice.

An edit keeps the original `reference`, also when the text is shown somewhere else (`shownAt`): with another one it is refused (`writing-id-reused`). `value: null` deletes it. The journal keeps every version, also of what was deleted, and all of it can be undone.

### Conversations

Each message with the tutor is a change with `field: "conversation"`, so it has what every change has: the digests, the copies, the words that things had, and its place in the history. There are no other tables.

- **Only the service writes them, and nobody edits them.** `POST /changes` refuses a message, and undoing one is refused with `not-undoable`.
- **The question is stored before it is asked**, and the answer when it ends, with its `ending`: `complete`, `cancelled`, or the code of what cut it. A question without an answer that is not being answered was cut by Atril closing at once.
- **Each message has its own place**, what was open, so a conversation can go on somewhere else and is found under both. When an identifier changes, it goes where the texts go. It is never a suggestion.
- **Two devices in one conversation** add to it: nothing is replaced.

**To delete one**, whole:

```ts
{ field: "conversation", reference, conversation, basedOn: last, value: { deleted: true } }
```

`reference` and `last` are those that the list gives. If it went on after what was in view, it is refused with `changed-later`. It can be undone, and until then it cannot go on.

**What remains after deleting:** it is no longer in the lists, nor in `conversaciones.md`, nor does the tutor get it. Its words stay in the history of the study, in `historial.jsonl` and in every copy, also the one outside of this computer. The same happens with a deleted text.

**A version from before the conversations does not open a study that has had one**, also if it was deleted, and says `newer-database`. It changes nothing in it. To go back to that version there is only a copy from before the first question.

## The journal

Every change adds a row to `change` with the old and the new value and updates `current_state`, in one transaction. Journal rows are never edited or deleted.

A client gives each change a UUID (`changeId`), a `deviceId` and `occurredAt`, in UTC milliseconds. The server adds `seq`, the order in which it stored them, and `receivedAt`, the time of its own clock.

**`utcOffset` is the local time of the learner**: how many minutes their clock was ahead of UTC, in whole quarters of an hour from -720 to 840. In a browser it is `-new Date(occurredAt).getTimezoneOffset()`. It is optional, so that a text is never refused for lack of it. Without it `null` is stored for ever, and the export says that date in UTC. Machine times and the names of the copies are always in UTC.

**`contentFingerprint` says which content the client was showing** when the learner made the change. It is optional. The service uses it for two things. One is to know [what a question said](#what-a-question-said). The other: a new value also settles the old ones that lead to it only if the learner could see that they did (see [Identifiers that changed](#identifiers-that-changed)). If it is absent, or is not that of the content in use when the change arrives, the change is stored and settles nothing else. The worst outcome is a question too many. Take it from the same answer as what you show, never from an earlier one: if the content changed in between, the service would keep, as sure, words that were not on screen. If you cannot tell which content you showed, leave it out.

All that is part of the change. Sending the same change again returns the stored one with `applied: false`. Using its identifier for another change is refused.

A change is refused with `implausible-time` if it says it was made **more than 1 day after or 2 years before** it arrives. This keeps out dates that are absurd, such as those of a clock set to the wrong year, and accepts a device that was offline for months. **It does not prove that a date is right:** a device that is 60 days ahead and sends its changes 60 days later is accepted, with dates that are 60 days late. Synchronization will need each device to send its present clock too, to measure the difference.

### What a question said

The words of a question can change under the same identifier. Each change keeps what the things that it speaks of were called: an activity, a chapter, or all that a prompt or a question asks, with its choices. A problem is its name and its statement, so `askedAs` has both, and everywhere else only the name is given. Each different wording is stored once, in `title`, and each change names its own by their digests. So the words are under the digests of the journal: none can change or go away without the study being `damaged`.

They are those of the content that the client was showing, also if the service had another one by the time that the change arrived. If the client does not say which one, or `content.db` does not remember it, they are those that the service had, and `isTitleSure` is false. An undo has those of the change that it undoes.

Each change in the history says `title` and `isTitleSure`. **Each text says `askedAs`**: what the question said while it was written that it does not say now, the oldest first, each with `{ title, isSure, occurredAt, utcOffset }`. It is empty when the words are the same, and for what is not a question. An edit with the new words in view does not hide the earlier ones, and another version of a text has those that it shares. The words are Markdown, as the author wrote them.

Only what is asked is kept. The answer and the criteria of a question, and the text of an activity, are in the history of the content files: `contentFingerprint` says which files.

### Correcting and undoing

**To correct**, record the right value. **To undo**, name the change. One rule decides:

> A change can be undone while the value it left is still the current one. Otherwise it is refused with `changed-later`.

An undo is another change, so it can be undone too. Undoing the last change and then the one before goes back step by step. Recording the same value again counts as a later change.

## Identifiers that changed

Stored references are never rewritten. When one is no longer in the content, reading follows it through the ledger of changes, **one step at a time, as if the learner had looked at every step**. What each identifier shows is what can pass to the next one.

| At each step | The new identifier |
| --- | --- |
| It has a value of its own | Shows it, always |
| It has none, and the learner accepted an old value for it | Shows that one; the last acceptance counts |
| One old identifier became it, whole and with `full` equivalence | Shows the old value, with `carriedFrom` |
| Several became it, and **all** show the same value | Shows that value |
| Several became it, and they differ or some have nothing recorded or decided | Shows nothing. Each old value is a suggestion |
| The old one was split, or its equivalence is `partial` or `none` | Shows nothing. The old value is a suggestion |

An old value stops there, without a suggestion, when:

- the learner declined it for that identifier. It does not come back through later changes of the content;
- the learner recorded or accepted something for that identifier **with the old value already leading to it in the content in view**. Undoing that brings it back;
- it says the same as the value shown.

**A decision is about the value that there was.** If the old identifier gets another value later, for example from a device that was offline, what was accepted, declined or dismissed before does not count for it. The rules above apply again, so it is asked about again when they would ask. Undoing the new value brings the decision back.

`suggestions()` gives the values to judge, each with a `reason`:

| Reason | Meaning |
| --- | --- |
| `not-equivalent`, `split` | What the ledger says |
| `merged-values-differ` | Several became one and say different things |
| `merged-partly-recorded` | Several became one, and another has nothing recorded or is not decided yet |
| `already-recorded` | The new one had its own value before this one led to it, and shows it |
| `retired` | Nothing took its place |
| `unknown` | Neither the content nor the ledger know it. There is nothing to decide, because the files may be incomplete |

A value can arrive by two ways, when a split comes together again. If both are in doubt, the reason is that of the way whose last step comes first in the ledger: files in order of name, and entries in the order of the file.

The learner decides with a change like any other, which can be undone, or records a value for the new identifier:

```ts
{ field: "succession", reference: "activity:old", successor: "activity:new", value: { decision: "accepted" } }
```

- For something retired, `successor` is `null` and only `declined` is possible.
- A decision about something without a record of its own is refused (`nothing-recorded`). So is accepting what would have no effect: over the value of the new identifier (`already-recorded`), or when something recorded later or a decline stopped the old value on the way (`superseded`). A decision about an edition is about the record of the whole edition, not about its chapters.
- A page carried over is a page of the old edition: `carriedFrom` says which.
- When two editions become one, their chapters with the same identifier are a merge too.

Whether an old value is shown depends on the equivalence that the author wrote. When to write `partial`, above all when something is absorbed by an identifier that already existed, is in the [guide of the content format](../academic-content/README.md#how-identifiers-evolve).

**How a session went** follows these same rules, each detail apart, and what is asked follows its activity. One decision about two identifiers settles the state, the details and the texts.

**Texts** follow the same ledger, with two differences, because a text says nothing about progress:

- They never compete. An identifier shows its own texts and all those that reach it. `shownAt` says where each one is today, and `reference` where it was written.
- They go along with a whole successor with `full` equivalence, whatever was decided about its state. Anywhere else they are suggestions, and wait for the same decision about those two identifiers. That decision holds when the text is edited later, because it is still the same one. A new text is asked about again.

What a prompt or a question became follows from its activity or evaluation, as a chapter follows its edition and a phase its program. The notes of a phase that was retired wait in its program.

## When something fails

| Failure | Result |
| --- | --- |
| Crash or power cut while writing | The transaction is undone when the database is opened again |
| Another process is writing | It waits up to 2 seconds, then `locked` |
| Disk full | `disk-full`, and the change is not stored |
| `personal.db` is missing or empty | `missing-database`. Nothing is created |
| `personal.db` is missing in a first run, with signs that there was one | `lost-database`. Nothing is created or deleted |
| A restore was interrupted | `restore-interrupted`. It names what was put aside. Restore again |
| Another database is in its place | `wrong-database`, and the file is not touched. Each database carries its own `application_id` |
| `personal.db` is newer than the code, or has something that only a newer version knows | `newer-database`, and the file is not touched. It is also checked in each write, in case a newer process changed it meanwhile |
| A copy cannot be written | `copy-failed`, and no file with the name of a copy is left |
| A migration fails | `migration-failed`. That migration is undone |
| A file or folder is read-only | `read-only` |
| A file is damaged | `damaged`. Nothing is repaired or deleted automatically. The service checks everything when it starts and before each copy |

Migrations of `personal.db` are the list in `src/personal-schema.ts`, numbered by position and tracked with `user_version`. Add new ones at the end and never edit one that was released. A migration can rebuild a table that others refer to: references are checked when it ends. One that changes what the journal says has to compute the digests again, from `src/journal-digest.ts`, and copies from before it would then look like another history: it has to say how to compare them.

## Size

It assumes thousands of units and decades of changes. Measured on the developer's computer with one program of 3,000 activities, 6,000 parts and 3,000 concepts, 1,600 values recorded for old identifiers and 500,000 changes (120 MB):

| Operation | Time |
| --- | --- |
| Open, which checks that this version knows everything that there is now | 0.2 s with 18,000 texts of 1,500 characters |
| Refresh without changes (3,203 files) | 0.7 s |
| Refresh with changes | 5 to 7 s, almost all in validation |
| Progress of the program | 0.3 s |
| Everything of the program to open it, with 3,000 texts of 1,500 characters and 15,000 details of sessions (7 MB) | 1.4 s |
| Record a change | 7 ms |

With 5,000 texts of 1,500 characters over the real program, through the API:

| Operation | Time |
| --- | --- |
| `GET /texts`, a page of 50 or of 200, with or without words | 0.3 s |
| `GET /texts?open=true`, with 800 open doubts | 0.1 s |
| `GET /summary` | 0.1 s |

With 200 conversations of 30 messages, in which each answer has 2,200 characters, over the real program (the file has 29 MB):

| Operation | Time |
| --- | --- |
| Store a message | 3 ms |
| `GET /conversations` | 0.2 s |
| `GET /conversations/:conversation` | 24 ms |
| Write what the tutor is told | 54 ms |
| Open the study | 0.2 s |
| A copy | 0.7 s |
| The export | 1.2 s |

Each search reads all the texts, so it grows with them, and there is no index that could say something else than they do. The service answers nothing else meanwhile: an application that searches while one types has to wait for a pause.

Copies, at 50 changes a day with a text of 1,500 characters in one of every five:

| | 5 years, 91,000 changes (171 MB) | 20 years, 365,000 changes (678 MB) |
| --- | --- | --- |
| A copy, with every check | 3 s | 13 s |
| Starting, which makes one first | 3 s | 13 s |
| Longest read while one is made | 5 ms | 6 ms |
| Longest change while one is made | 0.6 s | 2.3 s |

SQLite stops the changes while it checks the structure of the file. After about 15 years that can be more than the 2 seconds that a change waits. It then fails with `locked` and stores nothing.

## Tests

From this directory: `npm test` and `npm run typecheck`. Tests use folders of their own in the temporary directory of the system. `STUDY_SCENARIOS=400 node --test test/random.test.ts` checks more random histories than the usual 12.

`src/storage.ts` is the only module that uses `node:sqlite`.

## Dependencies

| Package | Why | Licence |
| --- | --- | --- |
| `hono` | Routes, limits and security headers. Decision 3 | MIT |
| `@hono/node-server` | Runs it on Node, and serves files with their types and ranges | MIT |
| `zod` | Every shape that enters, leaves or is read back | MIT |
| `tutor` | Asks the engine of the tutor | This repository |
| `academic-content` | Loads and validates the content | This repository |

## Copies

| Function | Does |
| --- | --- |
| `makeBackups({ dataDirectory, second, now })` | Copies `personal.db` to `backups/`, inside the data folder, and to a second folder if there is one |
| `backupState({ dataDirectory, second })` | When the last copy of each folder was made, how many there are, whether they are on the same volume as the data, and how they compare with the study. `second` is null when there is no second folder |
| `keepStudy({ dataDirectory, second }, isThatOne)` | Keeps the answer that the person knows what that copy has and the study does not |
| `planRecovery({ dataDirectory, second })` | Finds the copy to put back, and says what each side would lose |
| `restoreBackup({ file, dataDirectory, replace, isLossKnown, now })` | Puts a copy in the place of `personal.db` |
| `exportStudy({ dataDirectory, folder })` | Writes everything as text, in a new folder |

**A backup** is one file, `personal-<UTC time>.db`, with everything in `personal.db`. It is written aside, read whole, forced to the disk and renamed. A copy is not repeated while nothing changes. There is always one before a migration, and the migration does not start without it. Something can be recorded while it is made.

**A damaged database is never copied.** SQLite checks its own structure, but it does not notice a letter that changed on the disk. So each change of the journal carries a digest (SHA-256) of itself and of the digest before it. Before each copy, all of them are computed again, and what is shown is compared with what the journal says. If something is not as it was written, the copy fails with `damaged`, nothing is deleted, and the service does not start. The last copy is read in the same way, and a new one is made if it is damaged. The journal names the words of each question, so those are covered too.

These are kept: the last 10; the last one of each of 14 days, of 12 months and of every year that have any; and all those made before a migration. "Last" is the one with more changes, whatever its date, because a clock can be wrong. A copy with some change that the present study does not have, for example after restoring an old one, is never deleted and is counted in `apart`. One that cannot be deleted, because another program has it open, is noted in `notDeleted` and tried again the next time.

**Daily copies** (`src/daily-copies.ts`) begin with one and then make one each day, in a process of their own, so the service goes on answering. After a failure it is tried again each hour, and only the second folder if that is the one that failed.

What an interrupted copy leaves is deleted by the next one. `copying.lock` tells it that no other process is writing there.

**With only one folder, one failure of the disk loses everything.** A second folder inside the data folder is refused. One on the same volume is accepted with a warning (`sameVolume`). Two volumes can still be on the same disk, which is not noticed.

**A copy outside of this computer** is sent by another program. The service is told with `outsideFile` (`--outside-copies`) where that program writes how it goes, and reads it each time that `GET /backups` asks. It is JSON with at least `lastWell`, `lastTry`, `sent: { time, changes }`, `problem` and `isPublic`; each can be null but the last. `outside` gives:

- `last`: the last copy that is there, when it was made and how many changes it has, or null when there is none;
- `foundAt`: when everything was last found there, and `lastTry`;
- `hasFailed`: whether the last try failed. The reason is not given, because it can name the account;
- `isPublic`: anybody could read it. Nothing more is sent until the person makes it private.

It is null when it is not known: nobody said where the file is, it is missing, or it cannot be understood. That is not the same as having no copy, and never an error.

**An older or empty study may have taken the place of the last one.** So each copy is compared with the study from the last change that both have, and not only from the end. `ahead` is the copy with something that the study does not have: `missing` says how many changes, and `later` how many the study has and the copy does not. Recording something does not end it. It ends when the changes are back, or when the person says to know about them.

That answer is kept in `known-branches.json`, in the data folder, and not in the study, because it would go away with it. It names the first change that is missing (`branch`). So it is for that copy, for those before it on the same way, and for those that go on from it. If the study gets those changes back, the answer is forgotten: losing them again is something new. `restoreBackup` keeps the answer too, about what the study had, if it gets `isLossKnown`.

**Recovering** takes, from both folders, the copy that has more of the study and, among those, the one with more changes. If the study cannot be read, only the changes count, and those that the person left behind on purpose go last. Dates never count. Copies that are damaged are left out and named. A sound study is changed only for a copy that has something that it does not.

**A copy of a newer version is not a damaged one.** It is told apart (`newer`) when its tables are of a later version, or when it has now something that this one does not know and its digests say that it is as it was written. Of the first ones only the structure of the file is checked, because the digests may be made in another way, and `changes` is null if the history is not where this version knows. They are not compared with the study, offered to put back, nor deleted. While there is one, `recover` does not say that the study has everything.

**Restoring** needs only the copy: titles are in it, and the content comes from its own files. It creates the folder if there is none, refuses while another process holds that folder (`in-use`), and refuses to replace a database without `replace`. What was there stays in the folder as `replaced-<time>-personal.db`, and `later` says how many of its changes the copy does not have. If it is interrupted between moving the old one and placing the new one, opening the study fails with `restore-interrupted`: restore again.

**The export** needs only `personal.db`. If `content.db` is there, it says what each question asks now, next to what it asked when it was answered, and whether each text was written before or after seeing the answer: without it nobody knows if that was seen under another identifier. That order is only said when the question had the same words, and it is known that they were in view, each time that the text changed and when the answer was opened. The same words brought back after deleting them keep their earlier time. Dates are in the time of the learner, with the offset (`2026-12-24 22:30 -03:00`), and in `UTC` when it is not known. Versions of the same text are numbered. The same data gives the same bytes. `LEEME.md` explains it, `progreso.md` and `escritos.md` are to be read, and `historial.jsonl` has every change. `conversaciones.md` is there only if there ever was a conversation, so a study without them is exported as before.

## Not here yet

Still without a place to be recorded:

- difficulties, study time and paused programs;
- the state of stages and evaluations;
- "needs review" for readings;
- how deeply a concept was studied (intuitive, formal, applied...).

Not here yet either: synchronization. Changes apply in order of arrival, whatever their `occurredAt`. Synchronization will also need:

- the present clock of each device, to correct its dates;
- to know which values a device had in view, not only which content: a decision made offline about an old value that arrives after a newer one counts today for the newer one;
- each device to keep the changes that are refused, because they are not stored here.
