# Second attack on `packages/tutor`

By the same AI agent as the first, that wrote none of it, 2026-12-24.

**Five of the six holes are closed; hole 2 is closed only in part. There is one new blocker: a malformed "attempt" record shuts down all of Atril.** It is a one-line fix, needed before connecting the server.

I used 5 real turns, and `npm run proof -- --locks` ran to the end with exit 0. All 54 tests pass.

## The six holes

| Hole | State | Evidence |
|---|---|---|
| 1. Instructions | **Closed** | I replaced the file while the real engine ran, without asking the model. The next check reported different instructions, which gives `unsafe`. The missing and empty file cases have tests that pass. |
| 2. Stays off | **Closed for the case I reported; open next to it** | It also stays off when the instructions are wrong and the person cancels. See new finding B. |
| 3. Tools of Claude Code | **Closed as agreed** | The proof saw one tool and the right options. While in use nothing would notice a new one, and the README now says so. |
| 4. Tags | **Closed** | Every `<` is changed. |
| 5. Flood | **Closed** | I tried endless empty texts, endless message ends, endless attempts and one line of 3.9 million characters. Atril never paused more than 28 ms, and each was cut on time. |
| 6. What goes out | **Closed** | The text for the person names the email, folder, Windows version and date. That matches what the transcript shows was sent to the model. The invented note of a cancelled question left no trace in `~/.claude/projects` or the engine's folder. |

**Formulas:** the meaning is kept. The real tutor read `0<x<1`, `a<b`, Python code and `<<` correctly, and answered with a normal `<`. But it told the person that their message had a full-width `＜` that would fail in Python, and the same about `＠`. The person never typed that.

**Locks taken out:** without "stays off", 2 tests fail. Without comparing the instructions, 1 fails.

## New

**A. An odd attempt ends Atril (blocker).**
- **Reproduce:** the fake engine sends `tool_execution_start` for `avisar_intento` with `{"pedido": {"toString": 1}}`. The process dies with "Cannot convert object to primitive value" (`src/engine/engine.ts:146`).
- **Consequence:** the whole service would fall, not just the tutor. The model writes that field, so a text can try to cause it. I asked the real model for it once and it sent a string, so I did not get the crash that way.
- **Origin:** I missed it last time; the corrections did not cause it.
- **Correction:** use `pedido` only if it is a string, otherwise a fixed sentence. That also fixes a missing `pedido`, which is now kept as "undefined". It would be safer for any error in `onEvent` to fail the question, not the process.

**B. A forbidden tool that ran can pass as refused (fix with A).**
- **Reproduce:** with the fake engine, `bash` ends with an error, or it starts and the person cancels before it ends. Both finish normally and the next question is answered.
- **Consequence:** a command that fails has still run. This needs the tool check and the block to fail first, so it is unlikely.
- **Correction:** treat any tool other than ours as `unsafe` from its start, unless its end carries our own refusal text. If the question ends without that end, it is `unsafe` too. The same happens with a tool that acts after the answer is over, which nobody hears.

**C. Any other notice can turn the tutor off (minor).**
- **Reproduce:** the fake engine sends another `notify` after ours. The result is `unsafe` until Atril restarts. Before the correction it lasted only one question.
- **Real engine:** I saw no other notice in four checks, so this is only a risk after an update.
- **Correction:** give our answer a prefix, and ignore the notices without it.

**D. Two small ones.**
- Empty texts reach the listener without limit: 6.7 million in 4 s. Ignore them before the server forwards them to the page.
- Add one line to `tutor-prompt.md`: Atril changes `<` and `@` for `＜` and `＠`; read them as the normal signs and do not mention it.

## Verdict
- **Story 13, engine side: almost met.** Attempts to read, run or change things failed, and the two in the proof were recorded. A must be closed first, and B with it. Recording still depends on the model, as the README says.
- **Connecting it to the server: not yet; yes after A and B**, each with its test. C and D can go in the same change, but do not block. The conditions I gave for the server and the screen still hold.

## Not checked
- With the real engine: a planted hook, an expired login and exhausted quota.
- Hostile texts with many different wordings.
- One guard block: it refused a whole command because of an unnecessary `rm -rf` in my own copy. Nothing in it ran, and I went on without deleting anything.

As before, I ran the real engine directly, outside the probe runner, so that it had its login.
