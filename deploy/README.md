# Local deployment

Puts Atril to work on this Windows computer, apart from the working tree: the study service with its own copy of the code, the content and the built application. It starts with Windows or when the person asks for it, as they choose, and one command updates it.

## Use it

From the root of the repository. The person who uses these commands does not program, so they speak Spanish.

| Command | Does |
| --- | --- |
| `npm run atril -- configurar` | Shows the configuration, and creates it the first time. `--datos`, `--puerto`, `--publica`, `--segunda` and `--inicio` change it |
| `npm run deploy -- --primera-vez` | Installs it and creates the study. Only the first time. It asks how Atril starts |
| `npm run deploy` | Updates it with what is in the working tree. The code can be uncommitted, but the content and the rules of its format have to be in Git. `--sin-pruebas` skips the tests |
| `npm run atril -- estado` | Whether it runs, its release, addresses, last copy, second folder and last errors |
| `npm run atril -- parar`, `arrancar` | Copies the study and stops it, starts it. `Abrir Atril` and `Apagar Atril`, in the Start menu, do the same with a double click |
| `npm run atril -- volver` | Changes to the other release that is kept |
| `npm run atril -- recuperar` | Puts back the last good copy of the study. It says what would change and asks |
| `npm run atril -- conectar` | Connects a private GitHub repository for the second copy, and sends the first one. It says what is sent, where and who can read it, and asks. `--repositorio` gives it another name |
| `npm run atril -- enviar`, `desconectar` | Sends the last copy now, stops sending. What is in GitHub stays |
| `npm run atril -- recuperar --github` | Brings the best copy from GitHub, checks it and goes on with the usual recovery. On a new computer it connects first |
| `npm run atril -- desinstalar` | Takes away the program, its task and its shortcuts. The study, the copies and the configuration stay. GitHub is disconnected, and `conectar` connects it again |

Once it is installed, `<whole path>\atril.cmd estado` and the rest work from any folder and with any branch, in PowerShell and in cmd, and that is what the messages say and what the application shows to recover (`src/command.ts`). Updating needs the repository. A short name such as `atril` would need a change in the `PATH` of the user, for something that is copied and not typed.

## What is where

| Place | Holds |
| --- | --- |
| `%LOCALAPPDATA%\Programs\Atril\config.json` | The configuration |
| `…\releases\<date>-<commit>\` | Each release, whole: the active one, the other one and one more. `release.json` is its last file |
| `…\releases.json` | Which release is active, which one is the other, and the copy of the study made between them |
| `…\atril.mjs`, `atril.cmd` | Run the code of the active release |
| `…\errors.json` | The last 30 falls, as the service said them. Losing it or damaging it changes nothing |
| `…\github\` | The connection with GitHub, its access key, how the last sending went, and a cache. Only this user can read it |
| `…\tutor\` | Where the engine of the tutor works. It holds nothing of the study, and uninstalling deletes it |
| `%LOCALAPPDATA%\Atril` | The study and its copies. Only the commands of the service write in it, except for the next file. Its `service.log` has the details |
| `…\Atril\installed-contents.jsonl` | For each installation: the fingerprint of its content, and the commit that has it |
| Task Scheduler, task `Atril` | What starts it without a window. It has a trigger only if it starts with Windows |
| Start menu, folder `Atril` | The two shortcuts |

The port is 4187 because Tailscale already publishes it. `--publica` has to be that exact address, or the service refuses who comes through it.

## How it starts

`configurar --inicio con-windows` or `a-mano`, at any time. The first installation asks, and does nothing without an answer.

- **By hand**, it takes nothing while it is off, and it cannot be opened from other devices then. `npm run deploy` and `volver` start it to check the release, and leave it off if it was off.
- **Copies when it is on for only an hour a day:** the service copies each time that it starts, and stopping it copies again. If the computer is turned off without stopping it, nothing recorded is lost, and the next start copies it.
- **What it takes** (Node 24.22, 2026-12-24): about 100 MB of memory of its own and no processor at rest. Two things keep it there. Node keeps what it compiles in the `cache` of each release, so it does not load the compiler. And the process that stays apart (`src/keep-running.ts`) loads no library.

## Which content was in view

The study keeps with each thing the fingerprint of the content that was on screen. `installed-contents.jsonl` says in which commit that content is. `git show <commit>:content/…` has it, also in many years. It stays next to the study after an update and after uninstalling. It is not in the copies of the study: if the disk is lost, the same fingerprints can be computed again from each commit with `packages/server/src/content-fingerprint.ts`.

So `npm run deploy` refuses content, or rules of its format, with changes that are not in Git.

## How an update goes

1. It checks types and content, tests the packages that changed since their tests last passed, and builds. What was deployed with `--sin-pruebas` is tested by the next update that does not skip.
2. It writes the new release. If the working tree changed meanwhile, it stops: that is not what was checked.
3. It copies the study, and starts the new release **with that copy**, in another folder and port. The active one goes on. A release that cannot start, or cannot read the study, ends here.
4. It stops the active release, copies the study again, writes down the new one as active and starts it. This takes a second or two.
5. It asks the new one for its page, its files, its content, its own name and all that is recorded about each program. If something is wrong, it goes back to the previous one by itself. Step 3 asks for the same.

**It always ends.** A step that goes on for 3 minutes says so. At 20 it is ended with the programs that it started, and the release that there was stays in use (`src/step.ts`, `src/run.ts`). The slowest step takes one minute, and two and a half with the computer busy. Step 4 on is not ended in the middle, because that would leave the person without Atril: each thing that it waits for has a limit of its own, and then it goes back. Git, the Task Scheduler and the process that keeps Atril running have theirs too. Only the children that began after their parent are ended, because Windows gives the number of a process that ended to another one, and that could be Atril.

**What another version recorded.** A release can record something that another one does not know, without a migration. The other one starts, and cannot read the study. That is why steps 3 and 5 ask for it, also in `volver`. Nothing is damaged then: only a release that knows it can be used. If the new one fails in step 5 and the former one cannot read what was recorded meanwhile, the new one stays, and it says so. `volver` only finds it out when the other one starts: it goes back to the one that was running, which takes a few seconds, and says why.

**A newer database.** When a release adds a migration, the older release cannot read the study any more. So if it fails in step 5, it does not go back by itself: that would need the copy from step 4, and what was recorded after it would be missing. It says so, and `volver` does it after asking. The study that is there is renamed and not deleted. If the service already deleted the copy from step 4, `volver` uses the one that the service makes before a migration, which it never deletes. It says its date and how many changes would be missing.

This compares the number of migrations. A migration that is edited after it was used here is not noticed by number: step 3 stops that release, because it cannot read the copy.

**If the computer turns off**, the active release starts the next time:

| When | What is active |
| --- | --- |
| Steps 1 to 3 | The one of before. The next update deletes what was half done |
| Step 4, before writing it down | The one of before, and the study is as it was |
| From then on | The new one. It already worked with a copy, and it can read the study before and after a migration. Step 5 was not done: look at `estado`, and use `volver` if needed |

Closing the window during step 4 is the same, but nothing starts until `arrancar` or the next session.

## How it keeps running

The task runs `supervise`. It starts the service, and starts it again a minute after it falls. After five falls without an hour of work in between it gives up, until `arrancar` or the next session. `errors.json` says why, `gave-up.json` is there until somebody starts or stops it, and `estado` says both. The configuration is read again each time.

**A service that hangs** is started again too. The supervisor asks it for `release.json` each minute, and three times without an answer count as a fall. `arrancar` does the same at once: it only says that Atril runs if it answers.

- **Never two:** the supervisor holds a named pipe, the task ignores a second start, and the service locks the study.
- **Nothing left behind:** the service stops when its supervisor ends, in whatever way (`src/leash.ts`). Ending the task in the Task Scheduler ends only `conhost`, so use `parar`.
- **Why a scheduled task:** it starts only for this user, needs no administrator rights, and can start it without a window at any time, also when nobody chose the start with Windows. The Startup folder cannot do that, and a Windows service needs an administrator and another account.
- **No window:** the task runs Node inside `conhost.exe --headless`. Windows uses that option itself but does not document it. The documented way, a task without a session, was refused without administrator rights (tested on Windows 11, build 26300).

## The second copy, in GitHub

The supervisor looks every 5 minutes whether there is a new copy of the study, and starts another process that sends it (`src/github/`). The study never waits for it, and its failures are not failures of the study. Stopping Atril starts that process too, which goes on by itself. If the computer turns off first, the next start sends it.

The service reads how that goes from `github\state.json`, which it gets with `--outside-copies`, so the application can say it too. The rehearsal of a new release does not get it. Each release starts its service with its own code, so one from before that option never gets it. The same goes for `--tutor`, which turns the tutor on.

- **What is there:** one branch, `copias`, with the compressed copies, `atril.json` with what each one has, and `LEEME.md`, which explains how to recover without Atril. A copy of more than 40 MB goes in parts, because GitHub refuses files over 100 MiB.
- **It does not grow for ever:** the branch is always one commit without history. Each sending replaces it with the last copy of each of 7 days and 12 months. What is no longer there is unreachable, and GitHub deletes it when it cleans. It does not say when.
- **A better copy is never lost:** a copy that has some change that the present study does not is kept, whatever its date. So an older or empty study cannot push the good one out. If another computer sent meanwhile, Git refuses the push and it looks again.
- **Only sound copies:** each one is read whole before it is sent. When it comes back, it has to be the same byte by byte.
- **It stays private:** when it starts to send, and again just before the push, it asks GitHub about the repository without an account. If it answers, the repository is public: nothing more is sent, Windows tells the person, and it goes on only after `conectar`. If it cannot know, it does not send. It asks once more after the push. A repository that turns public in that last moment cannot be avoided, but it is said.
- **Two studies:** if what is there has two different ones, `recuperar --github` brings the one with more changes and says that there is another. `LEEME.md` says how to get it by hand.
- **Leaving it:** disconnecting deletes nothing there. Deleting the repository does. Losing the account of GitHub loses this copy.
- **It never hangs in silence:** a sending that takes 2 hours is ended, with what it started, and counts as a failure (`src/github/send-apart.ts`).
- **If it stops working** it tries each hour. `estado` says why, and after 7 days Windows shows a notice each day.

**The access** is a deploy key that the program makes: it opens only that repository and does not expire. A connection that is cut in the middle leaves its key in `github.new` or `github.old`, and the next `conectar`, `desconectar` or `desinstalar` deletes it, here and in GitHub. The private part never leaves this computer, is not printed and has no password, because nobody is there to write it. `conectar` uses the `gh` of the person once, and nothing else uses that account. GitHub removes the key if the person takes away the permission of GitHub CLI from their account.

A release with a token was the alternative. The person has to make the token by hand in the browser, and GitHub removes one that is not used for a year.

## If something fails

| What happens | What to do |
| --- | --- |
| It does not open | `estado`, and then what it says |
| GitHub does not let it in, or the repository was made public | Do what `estado` says, and then `conectar` |
| The port is taken | Close the other program, or change `--puerto` and what Tailscale publishes |
| The new release is worse | `volver` |
| The study is damaged or missing | `recuperar` |
| Node was moved or installed again somewhere else | `npm run deploy`: the task has its whole path |
| `releases.json` or `config.json` is damaged, or everything seems broken | `npm run atril -- desinstalar`, from the repository, and then `npm run deploy` without `--primera-vez`. The study stays. If the configuration was damaged it is put aside, and `configurar` goes in between, with the folder of the study if it was not the usual one |

## Move it to another computer

1. Install Node 24 and Git, copy the repository, and run `npm ci`.
2. `npm run atril -- configurar --publica <address>`
3. With the copies in GitHub: `gh auth login`, and then `npm run atril -- recuperar --github`.
4. Without them: bring the folder of copies, or the newest `personal-*.db`, to a folder outside the repository, and then `npm run atril -- configurar --segunda <that folder>` and `npm run atril -- recuperar`.
5. `npm run deploy`, without `--primera-vez`.
6. Publish the port with Tailscale. The name of the new computer is another one, so its address is too.

On the old one: `npm run atril -- desinstalar`. Do not go on studying in both: they do not synchronize. Bring `installed-contents.jsonl` too.

## Tests

`npm run test:deploy` and `npm run typecheck:deploy`. Each test has a limit of 5 minutes (`test/it.ts`), so one that waits for ever says its name. A program that a test waits for without letting anything else run cannot be noticed that way. They use temporary folders, free ports and processes of their own, and never create a scheduled task or touch the Start menu. `ATRIL_HOME` says another folder for the program; the task then has another name, so a trial never touches the real one. `test/fixtures.ts` moves the folders of the user and of `gh` to a temporary one, so a test that forgets to say where does not reach the real installation either.
