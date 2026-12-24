# Second verification of the installation, on a009690

By an AI agent that did not write it, 2026-12-24.

**Yes, I would install it today for this person, and connect the copy.** F1 to F8 are fixed, and nothing recorded was lost in any cut. I found four new failures (N1 to N4) and none of them endangers the study. Fix N2 to N4, which are mostly wording, before connecting. The first real connection should be made with the developer present, because I never touched the real GitHub.

I tested the code of a009690. HEAD moved to a docs commit (40e60f2) while I worked, with the same code.

## Verdict per point

| # | Verdict | Evidence |
|---|---|---|
| 1. F1 to F8 | Hold | Same steps as before, and both proposed tests pass. For "gives up" I used a wrong port and a limit of two falls, not five real falls. |
| 2. First day | Holds, with wording to fix | Installing with every test took 145 s. Exports were identical after both updates and after uninstalling. No task, process or shortcut was left. |
| 3. By hand, 24 simulated days | Holds | One day in three ended in a sudden power-off. At most that day's work was missing from the copies, and the next start copied it. It reaches GitHub 5 minutes after that start. |
| 4. Second copy | Holds, except N1 to N4 | Details below. |
| 5. Cuts in an update | Holds | 13 cuts, 3 of them just after the change with a migration, plus one while going back with `volver`. Atril always started, with the whole study. |
| 6. Memory and processor | Holds | 99 MB at rest, 101 MB after studying, nothing while off. No processor use in 6 minutes at rest. |

**What held in the second copy:**
- **Recovery:** on "another computer" the exports were equal byte for byte. Following `LEEME.md` by hand gives the same file.
- **Older study:** it did not push out the good copy.
- **Two computers:** sending at the same time, neither lost anything.
- **Cuts:** eight cuts while sending left the repository whole every time.
- **Refusals:** no connection, access revoked, disk full (simulated) and a tampered copy were all refused with a clear message.
- **Privacy:** the key and the texts never appeared in any output, log or `gh` call. The key file and the folder can only be read by this user.

## Failures

**N1. Medium: a cut in the first connection leaves the key behind.**
- **Steps:** kill `conectar` while it makes the key, then run `desinstalar`.
- **Expected:** nothing of the connection remains.
- **Observed:** `github.new\access`, the private key, stays there. In my cut GitHub did not have the key yet. From the code, a slightly later cut would leave a key that works.
- **Fix:** also delete `github.new` in `forget` (`connect.ts`), and have `desinstalar` look for it. The test below fails today.

**N2. Medium: false text when recovering on a new computer.**
- **Steps:** run `recuperar --github` where there is no study.
- **Observed:** "El estudio no se puede leer, así que se perdería lo que anotaste después de esa copia." There is no study there, and this is the moment of most worry.
- **Fix:** if `personal.db` does not exist, say "En esta computadora todavía no hay un estudio".

**N3. Low-medium: something can be sent to a public repository once.**
- **Steps:** the repository turns public just after Atril asks whether it is private.
- **Observed:** the copy is sent and it says "Copia enviada", with no warning. In every other case nothing was sent.
- **Fix:** ask again just before the push, and once more after it to warn. The gap cannot be closed completely.

**N4. Low-medium: the text before connecting leaves things out.**
- "Las demás se borran" is not quite true: the README says GitHub deletes them at an unknown time.
- It does not say that disconnecting deletes nothing, how to delete everything, or that losing the GitHub account loses this copy.
- **Fix:** two more sentences.

**Low severity**
- With two different studies in GitHub, `recuperar --github` brings the one with more changes, and there is no way to choose the other.
- `estado`, `arrancar` and the "Abrir Atril" window take about 5 s longer to close when Atril is on, probably because of open connections.
- `conectar` can say "(privado)" and on the next line "es PÚBLICO".
- After one wrong option, `estado` says "se cayó varias veces seguidas".
- The same date appears as "13:02" and "1:02 p. m.".
- The first `configurar` does not say what to do next.
- `access.pub` can be read by everyone. It is only the public half, but the README says otherwise.

## Specs
- **S10: met** in what can be tested without installing for real. I did not test Tailscale.
- **S14: met** against a pretended GitHub, with N1 to N4 pending.
- **S8, updates and copies: met.**

## Not checked
- The real GitHub: its SSH access, its identity check, and its real answers. I only tested the real `ssh` program against a closed port.
- The Windows notices. I avoided them so they would not appear on the developer's screen.
- A real logon or power cut, a disk that is really full, and reading the key from another Windows account.
- Copies over 40 MB, which go in parts.
- The browser opening. I intercepted it and only checked the address.

## Test to add
`deploy/test/corte-al-conectar.test.ts` (S14, N1). It is ready in `.local/probes/install-2/`, and I confirmed that it fails today.

## Cleanup
- **Nothing of mine remains running or installed:** no tasks, shortcuts, processes or ports. The task list, Start menu, environment variables and program folders match the lists from before.
- **One folder does remain:** `C:\Users\amand\AppData\Local\Temp\atril-verif-Bq8o`. I am not allowed to delete folders recursively, so please delete it. It holds invented texts and throwaway keys that open nothing.
- **Probes and logs:** they are in `.local/probes/install-2/`, with a README.
- **Guard:** it blocked `git checkout -- packages` in my own clone. I left that clone as it was and used a new one.
- **Setup:** the packaged preparation helper failed twice, so I used the plain clone you asked for.
- **Processor:** it showed 100% several times. When I looked, none of my processes were using it.

Risk: medium (items 1, 2 and 5). The study survived every cut, and the exports came back identical. What remains is the first contact with the real GitHub: right after connecting, run `recuperar --github` in a test folder and compare.
