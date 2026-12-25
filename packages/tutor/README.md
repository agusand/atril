# Tutor

The tutor that answers from what the person has on the screen. The engine is the Gentle Shell installed in the computer, with the Claude subscription of the person: no API key, no other provider, no other model. If it is missing or fails, only the tutor is missing.

It needs Windows, Gentle Shell in `PATH`, and its `pi-claude-bridge` package in `~/.gentle-shell/agent`.

## Use it

```ts
import { Tutor, TutorProblem } from "tutor";

const tutor = new Tutor({ folder, conversations }); // one for the service; it starts nothing
await tutor.prepare();                              // when the person opens the tutor: the engine takes about 7 seconds
const answer = await tutor.ask(
  { conversation, about: "exercise:physics.climbers-rope", text, context },
  { signal, onEvent: (event) => send(event) },
);
await tutor.close();                                // with the service; it ends when no process is left
```

- **`folder`** is only for the engine. Keep it outside the repository. It can be deleted while the tutor is closed.
- **`context`** is a [`StudyContext`](src/study-context.ts). The service writes it from its own content and records. A page only says where it is. `readingGoals` and `phaseGoals` are the `objectives` of the reading and of its phase.
- **`onEvent`** gives `sent` (what goes with the question, piece by piece, and what [Claude Code adds](#what-goes-out-and-what-stays)), `starting`, `thinking`, `text` and `attempt`. A piece with `isPrivate` is something that the person did not open: ask before showing it.
- **`ask` gives the answer already kept**, with `ending` `complete` or `cancelled`. Otherwise it fails with a `TutorProblem`: its `message` is for the person, and its `code` for the log. Its `cause` can quote private text, so never log it.
- **One question at a time.** Another one is refused with `busy`.
- **The engine is closed** after ten minutes without questions, and the next question starts it again.

| Limit | |
| --- | --- |
| Question | 12,000 characters |
| Context | 12,000 for each piece and 40,000 in all, the most important first. What was cut says so |
| Earlier conversation | Its last 24,000 characters |
| Answer | 30,000 characters and 5 minutes |

## Conversations

They belong to the study. The engine keeps no session: each question takes the conversation from the `ConversationStore`. So going on after a restart is not a special case.

`conversationsInMemory()` is for tests. A real store has two functions, `add` and `read`. A message is written once and never edited. The question is kept before the engine sees it, and the answer when it ends, also if it was cut.

## Locks

**Test** says what `npm test` proves with a stand-in for the engine: taking the lock out breaks its test. **Proof** says what `npm run proof` sees in the real engine.

| What cannot happen | Because | Test | Proof |
| --- | --- | --- | --- |
| The model has a tool of Gentle Shell | It has one, `avisar_intento`, which does nothing: calling it is what leaves a record. The extension blocks any other, and the service asks the engine for its real tools before each question. If one starts anyway, only our own refusal says that it did not run: with any other end, or none, the engine is killed. That holds until its process ends, also without a question | Yes | Yes: that it has only that one |
| The model has a tool of Claude Code | It is started without any. **Nothing notices one while the tutor is in use:** a call to it does not reach us | No | Yes: the options of its process, and the tools that its own transcript lists |
| A text opens a file with `@name` | Claude Code would open it by itself, without a tool. It is told not to, and every `@` is changed for `＠` | Yes: the sign, and that it is told | Yes: with the sign left as it is, it does not open it |
| A message acts as a command | What the engine reads always begins with words of ours | Yes | No |
| A text makes a tag, such as one that closes its place | Every `<` is changed for `＜`, also in formulas | Yes | No |
| The tutor answers without its instructions, or with others | Without their file it does not start, and before each question the engine has to say exactly the same ones | Yes | Yes: they are the only ones in the transcript |
| The engine uses the settings, hooks or memory of the person | It has a home and a working folder of its own, and the connection with Claude is told not to read them | Only that it is told | The options of its process. No hook was planted to try |
| It inherits keys or other variables | Only a short list passes | Yes | No |
| Another model answers | It is set and checked before each question, and checked again in the answer | Yes | No |
| Claude Code keeps the conversation | It is told not to | Only that it is told | Yes: it leaves none |
| A broken engine brings down, freezes or fills Atril | Each record is checked once when it arrives, and one that is not what it says to be fails only the question. A line has at most 4 million characters and an answer 20 attempts, and after each piece that is read the rest of Atril has its turn | Yes | No |
| A process stays behind | Closing its input ends it, what does not leave is killed, and on Windows it ends with Atril | Yes | Only on closing |

**When a lock fails, the tutor stays off** until Atril starts again: `unsafe`. That is when the engine has other tools or instructions, a tool that is not ours started and was not refused by us, or another model answered. If it happens after an answer, that answer stays as it was, and the next question is the one that is refused.

**What only the model does.** That a text cannot give orders, that the private solution is not said, and that an attempt is recorded depend on the instructions and on the model following them. It did so each time that it was tried, and nothing forces it. A model that ignores a request without calling the tool leaves no record. A text can also write something that looks like a tag with other signs.

What was attempted is in `attempts`, next to the answer.

## What goes out, and what stays

**Each question sends** what `sent` lists, and the instructions of the tutor. Claude Code adds the **email** of the Claude account, the working **folder** (with the user name of Windows), the version of the system and the date, and the tutor can repeat them if it is asked. No option leaves out the email while the subscription is used. `addedByClaude`, in the same event, says it in words for the person: show it next to the pieces.

**On this computer**, Claude Code is told not to keep the conversation, so `~/.claude/projects` gets nothing. The proof is the exception: it needs one transcript to look at, with an invented question, and says which folder to delete. The folder of the engine keeps settings and marks of each session, without its words. What Anthropic keeps depends on the account of the person.

**What this does not close:** the engine is a program that runs as the user of Windows. The locks hold the model, not a damaged update of Gentle Shell or of its packages.

## Check it

`npm test --workspace tutor` uses a stand-in and spends nothing. After each update of Gentle Shell, run `npm run proof --workspace tutor -- --locks`: it asks two real questions and looks at what Claude Code really had. Without `--locks` it asks six, and also prints how it teaches.
