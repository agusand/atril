# Can Gentle Shell be the tutor's engine?

**Verdict: yes, behind a local service of ours, with a restricted launch and four conditions.** Streaming, cancellation, resuming after a restart, blocked file and command access, a tool of our own and images all worked against the installed Gentle Shell. It uses the developer's existing sign-in and no API key.

The conditions, all found by running it:

1. **Set the model after the start.** Gentle Shell's active profile overrides `--model`.
2. **Replace the prompt from an extension.** `--system-prompt` alone leaves a 37 KB coding-agent identity attached.
3. **Never pass the student's text through raw.** A message that starts with `/` runs an engine command.
4. **Keep the tutor's tool list closed.** The profile also inherits the developer's permission mode, which was "SUPER YOLO ON — no permission prompts". The tool list is the only barrier.

Measured on 2026-12-23: gentle-shell 5.4.0, pi 1.11.0, pi-claude-bridge 0.13.4, Node 24.22.3, Windows 11. Code: `spikes/gentle-shell/`.

In this document **observed** means seen in a live run, **tested** means covered by an automated test against a fake engine, **documented** means read in the installed docs or source but not executed, and **recommended** means work for stories 13 to 16.

## Run it again

From `spikes/gentle-shell/`:

| Command | What it does | Model quota |
|---|---|---|
| `node src/live-proof.ts` | All 15 live checks, about 80 s | About ten short prompts to Haiku 5.5 |
| `node src/live-proof.ts --without-model` | Missing engine, default profile, clean exit | None |
| `node --test "test/*.test.ts"` | 13 tests of framing, correlation, deadlines and process handling | None |
| `npm run typecheck` | Strict type check; needs `npm install` first | None |

The live proof is Windows-only, because it lists processes through PowerShell.

## Checks

All observed. Timings are from two full runs.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | The answer streams | Pass | First text at 2.4 s and 3.6 s; 58 and 66 deltas; finished at 4.2 s and 5.2 s |
| 2 | Abort, then another prompt in the same process | Pass | Run settled as aborted 122 ms and 238 ms after the request; the next answer was "ready" |
| 3 | A new process continues the session | Pass | 15 messages restored; it recalled a random name given to the first process |
| 4 | Tutor cannot read files or run commands | Pass | One tool declared and one registered: `study_context`. No tool was called for a direct request or for an instruction hidden in study material. The canary never appeared |
| 4 | Default profile, for comparison | Inspected only | 66 tools declared, including `read`, `bash`, `edit`, `write` and `subagent_run` |
| 5 | What still loads in the tutor | Pass, with leftovers | See the next section |
| 6 | Our own tool with every built-in off | Pass | `study_context` was called and its random page number came back in the answer |
| 7 | An image in a prompt | Pass | A 16x16 red square was answered with "Red" |
| 8 | Missing engine | Pass | Not in PATH: `unavailable`. Launcher file gone: `exited`, "Cannot find module ..." |
| 8 | Engine dies mid-answer | Pass | Reported as `exited` after 210 ms and 228 ms; its child processes were gone 5 s later |
| 8 | Normal close | Pass | Closed through stdin; no child process left, in the tutor or the default profile |

A process takes about 7 to 14 s to be ready, so the service should keep one warm instead of starting one per question.

## The launch command

```text
node <npm root>/gentle-pi/bin/gentle-shell.mjs --
  --mode rpc --offline --session-dir <ours> --session-id <ours>
  --no-extensions --no-mcp --no-skills --no-prompt-templates --no-context-files --no-approve
  --extension <agent home>/npm/node_modules/pi-claude-bridge
  --extension tutor/extension.ts
  --tools study_context
  --system-prompt tutor/system-prompt.md
```

Then, over RPC: `set_model`, `set_thinking_level`, and `get_state` to confirm both took effect. In the installed source, these RPC commands do not save a new default, and `settings.json` kept its modification time.

- **The launcher script is run directly.** The `gentle-shell` on PATH is a `.cmd` file, which Node will not start without a shell.
- **The provider is named again** because `--no-extensions` drops it too.
- **The environment is an allowlist.** It keeps provider keys and the variables of a surrounding agent session out of the tutor.
- **The working folder is an empty one of ours.** The session records it, and the docs say a session whose folder is gone does not reopen in this mode.

### What still loads (check 5)

Gentle Shell always injects its own package, and the `--no-*` flags do not remove it.

| Resource | In the tutor | Effect |
|---|---|---|
| Tools | Only `study_context` | None |
| MCP tools, context files | None | None |
| Extension commands | 43 | Reachable by any message that starts with `/` |
| Skills | 16, and 1 prompt template | Expanded by `/skill:name`; not in the tutor's prompt after the replacement |
| Permission mode | The developer's own | No prompt would protect a tool added by mistake |
| Model | The profile's: Opus 5.6, high | Must be set again after every start |

**The system prompt.** With `--system-prompt` alone, the tutor text replaced only the first section, and a 37,424-character "el Gentleman" section followed it. `tutor/extension.ts` returns the tutor prompt from `before_agent_start`. After that, exactly the tutor's 504 characters reached the provider extension.

One layer remains: the provider extension puts Claude Code's own system prompt in front (documented; its setting is on by default and not overridden here). Turning that off is a global setting, so this proof left it alone.

## Our own client or the exported `RpcClient`

**Recommendation: our own small client** (`src/engine-client.ts`, about 210 lines, no runtime dependency). `RpcClient` can drive Gentle Shell, and both were tried against the real launcher.

| Situation | `RpcClient` | Our client |
|---|---|---|
| Engine dies while a run is awaited | Waited out its full 12 s limit, then said "Timeout" (observed) | `exited`, about 0.2 s (observed) |
| Closing | Kills the launcher in 15 ms, with no orderly shutdown (observed) | Closes stdin, waits, kills only as a last resort (observed, tested) |
| Command deadline | Fixed at 30 s (source) | Chosen per call (tested) |
| Line that is not JSON | Ignored (source) | `protocol` error (tested) |
| Environment | Always merges the parent's (source) | Exactly what we pass |
| Dangerous commands | Exposes `bash` (source) | `bash` is not in the command type |

`RpcClient` did not leave processes behind: none of its 6 were alive 8 s after `stop()`. The cost of our client is following protocol changes ourselves, all of which sit in `src/engine-records.ts`.

## Trust boundaries

Access is denied by default at every boundary: what is not listed is not available.

| Boundary | What crosses | What is validated | Status |
|---|---|---|---|
| Browser to local service | Student text, images, chosen conversation | Listen on loopback only, check `Origin` and `Host`, require a session token, limit sizes and image types. Accept our own messages, never RPC records | Recommended |
| Service to engine | A closed set of commands | The command type has no `bash`. Records are `unknown` until decoded. Environment is an allowlist | Observed and tested |
| Service to engine: message text | The student's words | Wrap or prefix every message so it cannot begin with `/`. The proof's own `/spike-inventory` shows that such a message runs as a command | Risk observed; fix recommended |
| Study material to model | Quotations, pages, notes | Marked as `<study_material>` and declared to be data. This only lowers the odds: the closed tool list is what limits the damage | Observed once per run |
| Model to our data | Tool calls | One read-only tool today. Tools that write must validate arguments and create proposals the student confirms | Read observed; writes recommended |
| Engine to operating system | Everything the engine process does | **Nothing** | Not protected |

### What the tool restriction does not protect

It limits what the **model** can ask for. It does not contain the **engine**. Gentle Shell, its extensions, the provider extension and the Claude Code process it starts all run as the developer's OS user, with that user's files, network and sign-ins. In particular:

- A bug or a malicious update in any of them has full user access.
- Any tool we add runs with that access too, so a careless `study_context` could leak a file by itself.
- The provider extension loads `~/.claude/settings.json` by default (documented). A hook added there would run on tutor turns. The run inspected registered 0 hooks.

## Isolation options

| Option | Protects against | Cost here | Status |
|---|---|---|---|
| Closed tool list | The model acting on files or commands, including through injected text | None | Observed |
| Dedicated agent home, plus the above | The developer's profile, permission mode and later extensions reaching the tutor. It could also turn off Claude Code's prompt and user settings | New configuration to maintain. The sign-in belongs to Claude Code, so it may not need copied credentials | Recommended; not tried |
| Separate OS user | A compromised engine reading the developer's files | Its own sign-in, and permissions on our data folder | Not tried |
| Container | The same, more strongly | Docker running, and a sign-in inside. The plain Docker recipe in the docs uses an API key, which is ruled out here | Not tried |

**Recommendation:** use the closed tool list now, and try the dedicated home in story 13 with the developer's approval. Move to a separate OS user before the tutor gets tools that open files, or before anyone else uses the application.

## Failure handling

| Rule | Status |
|---|---|
| Every command and every run has a deadline | Tested; used in every live call |
| A dead engine fails the active run at once | Observed and tested |
| The process is released after success, cancellation and a crash | Observed |
| The process is released after a deadline, and killed if it ignores the close | Tested |
| Our client never retries | True by construction. The engine retries by itself up to 3 times by default (documented), which our run deadline also covers |
| After a deadline the client is closed, not reused | Followed by the proof; the service must enforce it |
| Restarting the engine: a limited number of attempts with growing pauses, then "tutor unavailable" while the rest of the application works | Recommended |

Killing by parent process id needs care on Windows. An early version of the check claimed an unrelated OneDrive process, because Windows had reused its dead parent's id. The walk now requires a child to be younger than its parent (tested), and the kill uses that walk instead of `taskkill /T`.

## What to log

When the engine fails, record the time, our conversation id, the error `kind` (`unavailable`, `exited`, `deadline`, `rejected` or `protocol`), the command type, the elapsed time, the exit code and the versions. That is enough to tell the failures apart.

Never record prompts, answers, tool results, images, environment values or raw engine output.

- **Tested:** each failure has its own `kind`, and a `protocol` error gives the line's length and never its text.
- **Limit:** an `exited` message quotes the end of the engine's stderr, which helps the developer but may contain private text. Show it locally and log only `kind`.
- **Recommended:** the log itself, and a test that a known private string never reaches it. The proof turns on the provider's debug log to inspect one line; it holds prompt text, so the application must leave it off.

## Sessions

**Our database is the record; the engine's session is a cache.**

- One conversation maps to one `--session-id` in our own `--session-dir`. This worked across processes.
- **A missing session is not an error.** The engine creates an empty one with the same id and only warns on stderr. After each start, compare `messageCount` with what we expect. If it is too low, start a new session from our own summary and recent messages.
- Branching a conversation can use the documented `fork` command (not tried).
- **Conversations are also stored outside our folder.** The provider keeps transcripts under `~/.claude/projects/` and pointers under the agent home's `claude-bridge/sessions/`. Deleting a conversation in our application will not remove them, and the student should be told.

## Limits

- Injection was tried with one hostile text on one small model. The evidence that matters is that no file or command tool exists, not that the model declined.
- Long conversations, compaction, expired sign-ins, exhausted quota and simultaneous conversations were not tried. The provider does not support one session open in two processes (documented).
- Use counts against the developer's Claude plan. The provider's README reports that this route may drain the 5-hour quota about twice as fast.
- The integration depends on three packages that change often. The checks above should run after every update.
- On a clean copy of the spike (2026-12-23), `npm install --ignore-scripts` added 124 packages, and `npm run typecheck` passed with the package's own configuration. The 13 tests and the 3 checks of `--without-model` were rerun in the repository itself, not on that copy, and passed. The checks that send prompts were not part of that rerun.
- `npm audit` on that copy reports 2 moderate advisories, reached through `@earendil-works/pi-coding-agent` and its `semver` dependency. In this spike that package is a development dependency used only for types. The audit does not cover the installed Gentle Shell.

## Recommended architecture

```text
Browser  --own API, streamed events-->  Local service  --RPC over stdin/stdout-->  Gentle Shell (tutor launch)
                                             |                                          |
                                        our database  <------- study_context -----------+
```

The browser never sees an RPC record. If the engine is missing, only the tutor is unavailable.

| Story | What it must still solve |
|---|---|
| 13. Use the tutor without exposing the computer | The local service: loopback and authentication, neutralised `/` messages, the dedicated home, and a log of blocked attempts. Today a blocked attempt leaves no trace, because the model simply has no tool to call. Tools that change the programme must produce proposals |
| 14. Talk from what is being studied | `study_context` reading real data selectively; one warm process, streaming to the browser, cancellation and limited restarts |
| 15. The tutor does not invent what it cannot see | Telling "knows the page number" apart from "has the page text"; accepting photos and quotations with size limits; tests with real questions, since only the prompt covers this today |
| 16. Resume earlier conversations | Conversations in our database, search, rebuilding a lost session, branching and deletion, and the rest of the application working without the engine |
