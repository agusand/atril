# Local deployment

Puts Atril to work on this Windows computer, apart from the working tree: the study service with its own copy of the code, the content and the built application. It starts with the session of the user, and one command updates it.

## Use it

From the root of the repository. The person who uses these commands does not program, so they speak Spanish.

| Command | Does |
| --- | --- |
| `npm run atril -- configurar` | Shows the configuration, and creates it the first time. `--datos`, `--puerto`, `--publica` and `--segunda` change it |
| `npm run deploy -- --primera-vez` | Installs it and creates the study. Only the first time |
| `npm run deploy` | Updates it with what is in the working tree, committed or not. `--sin-pruebas` skips the tests |
| `npm run atril -- estado` | Whether it runs, its release, addresses, last copy, second folder and last errors |
| `npm run atril -- parar`, `arrancar` | Stops it until the next session, starts it |
| `npm run atril -- volver` | Changes to the other release that is kept |
| `npm run atril -- recuperar` | Puts back the last good copy of the study. It says what would change and asks |
| `npm run atril -- desinstalar` | Takes away the program and its task. The study, the copies and the configuration stay |

Once it is installed, `<whole path>\atril.cmd estado` and the rest work from any folder and with any branch, in PowerShell and in cmd, and that is what the messages say and what the application shows to recover (`src/command.ts`). Updating needs the repository. A short name such as `atril` would need a change in the `PATH` of the user, for something that is copied and not typed.

## What is where

| Place | Holds |
| --- | --- |
| `%LOCALAPPDATA%\Programs\Atril\config.json` | The configuration |
| `…\releases\<date>-<commit>\` | Each release, whole: the active one, the other one and one more. `release.json` is its last file |
| `…\releases.json` | Which release is active, which one is the other, and the copy of the study made between them |
| `…\atril.mts`, `atril.cmd` | Run the code of the active release |
| `…\errors.json` | The last 30 falls, as the service said them. Losing it or damaging it changes nothing |
| `%LOCALAPPDATA%\Atril` | The study and its copies. Only the commands of the service write in it. Its `service.log` has the details |
| Task Scheduler, task `Atril` | The start with Windows |

The port is 4187 because Tailscale already publishes it. `--publica` has to be that exact address, or the service refuses who comes through it.

## How an update goes

1. It checks types and content, tests the packages that changed since their tests last passed, and builds. What was deployed with `--sin-pruebas` is tested by the next update that does not skip.
2. It writes the new release. If the working tree changed meanwhile, it stops: that is not what was checked.
3. It copies the study, and starts the new release **with that copy**, in another folder and port. The active one goes on. A release that cannot start, or cannot read the study, ends here.
4. It stops the active release, copies the study again, writes down the new one as active and starts it. This takes a second or two.
5. It asks the new one for its page, its files, its content, its own name and all that is recorded about each program. If something is wrong, it goes back to the previous one by itself. Step 3 asks for the same.

**What another version recorded.** A release can record something that another one does not know, without a migration. The other one starts, and cannot read the study. That is why steps 3 and 5 ask for it, also in `volver`. Nothing is damaged then: only a release that knows it can be used. If the new one fails in step 5 and the former one cannot read what was recorded meanwhile, the new one stays, and it says so.

**A newer database.** When a release adds a migration, the older release cannot read the study any more. So if it fails in step 5, it does not go back by itself: that would need the copy from step 4, and what was recorded after it would be missing. It says so, and `volver` does it after asking. The study that is there is renamed and not deleted. If the service already deleted the copy from step 4, `volver` uses the one that the service makes before a migration, which it never deletes. It says its date and how many changes would be missing.

This compares the number of migrations. A migration that is edited after it was used here is not noticed by number: step 3 stops that release, because it cannot read the copy.

**If the computer turns off**, the active release starts with the next session:

| When | What is active |
| --- | --- |
| Steps 1 to 3 | The one of before. The next update deletes what was half done |
| Step 4, before writing it down | The one of before, and the study is as it was |
| From then on | The new one. It already worked with a copy, and it can read the study before and after a migration. Step 5 was not done: look at `estado`, and use `volver` if needed |

Closing the window during step 4 is the same, but nothing starts until `arrancar` or the next session.

## How it keeps running

The task runs `supervise` when the user enters Windows. It starts the service, and starts it again a minute after it falls. After five falls without an hour of work in between it gives up, until `arrancar` or the next session. `errors.json` says why, `gave-up.json` is there until somebody starts or stops it, and `estado` says both. The configuration is read again each time.

**A service that hangs** is started again too. The supervisor asks it for `release.json` each minute, and three times without an answer count as a fall. `arrancar` does the same at once: it only says that Atril runs if it answers.

- **Never two:** the supervisor holds a named pipe, the task ignores a second start, and the service locks the study.
- **Nothing left behind:** the service stops when its supervisor ends, in whatever way (`src/leash.ts`). Ending the task in the Task Scheduler ends only `conhost`, so use `parar`.
- **Why a scheduled task:** it starts only for this user, needs no administrator rights, and can be started again without opening a session. The Startup folder cannot do that, and a Windows service needs an administrator and another account.
- **No window:** the task runs Node inside `conhost.exe --headless`. Windows uses that option itself but does not document it. The documented way, a task without a session, was refused without administrator rights (tested on Windows 11, build 26300).

## If something fails

| What happens | What to do |
| --- | --- |
| It does not open | `estado`, and then what it says |
| The port is taken | Close the other program, or change `--puerto` and what Tailscale publishes |
| The new release is worse | `volver` |
| The study is damaged or missing | `recuperar` |
| Node was moved or installed again somewhere else | `npm run deploy`: the task has its whole path |
| `releases.json` or `config.json` is damaged, or everything seems broken | `npm run atril -- desinstalar`, from the repository, and then `npm run deploy` without `--primera-vez`. The study stays. If the configuration was damaged it is put aside, and `configurar` goes in between, with the folder of the study if it was not the usual one |

## Move it to another computer

1. Install Node 24 and Git, copy the repository, and run `npm ci`.
2. Bring the folder of copies, or the newest `personal-*.db`, to a folder outside the repository.
3. `npm run atril -- configurar --publica <address> --segunda <that folder>`
4. `npm run atril -- recuperar`
5. `npm run deploy`, without `--primera-vez`.
6. Publish the port with Tailscale. The name of the new computer is another one, so its address is too.

On the old one: `npm run atril -- desinstalar`. Do not go on studying in both: they do not synchronize.

## Tests

`npm run test:deploy` and `npm run typecheck:deploy`. They use temporary folders, free ports and processes of their own, and never create a scheduled task. `ATRIL_HOME` says another folder for the program; the task then has another name, so a trial never touches the real one.
