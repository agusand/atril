# Second copy of the study on GitHub

Research by an AI agent, 2026-12-24, for story 9 and task T11. Nothing was created on GitHub. The sizes are estimates, not measurements.

**Recommendation**

1. **First, a second folder on another device, with the existing `--second`.** An external disk needs no new code and covers the single-disk failure.
2. **Then GitHub as an extra, off-site copy:** gzip the latest verified copy and upload it as a **release asset** in a private repository. Keep about 7 daily and 12 monthly assets, and delete older ones. Unlike commits, deleted assets don't pile up in Git history.
3. **No encryption by default**, unless the person writes things that would hurt them if read.

GitHub should never be the only second copy:
- Its large-files page says "Git is not designed to serve as a backup tool".
- It may suspend an account "with or without cause" ([Terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service), effective 2026-04-27).
- Losing all two-factor recovery methods [loses the account permanently](https://docs.github.com/en/site-policy/other-site-policies/github-account-recovery-policy).

**GitHub rules** (read 2026-12-24; these pages show no date)
- **Files in Git:** warning above 50 MiB, blocked above 100 MiB. Repositories ideally under 1 GB, under 5 GB "strongly recommended" ([large files](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)). Another page gives 10 GB on disk, 1 MB recommended per object and 2 GB per push ([limits](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits)).
- **LFS:** 10 GiB of storage and 10 GiB of monthly downloads free, and every version counts in full ([billing](https://docs.github.com/en/billing/concepts/product-billing/git-lfs)). Not suitable for daily copies.
- **Release assets:** under 2 GiB each, up to 1,000 per release, no total or bandwidth limit ([releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)).
- **Acceptable use:** excessive use can be throttled, and repositories that strain GitHub deleted after notice ([AUP](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies)). I saw no ban on small backups.

**Comparison** (my estimates for 50 changes a day, compression about 3:1, nothing measured)

| Option | Size at 1 / 5 / 20 years | Restore on a new computer | What breaks | Asks of the person |
|---|---|---|---|---|
| (a) Daily database in Git | Up to 0.9 / 21 / 340 GB if Git finds no savings between versions | Clone, `restore` | History bloat; raw file blocked near year 7 | A GitHub account |
| (b) Text export, plus monthly database | Text about 6 / 30 / 120 MB; databases add up to 0.03 / 0.7 / 11 GB | `restore` the last database; later changes are only readable | A single `historial.jsonl` passes 100 MB around year 5 | Same |
| (c) Monthly text journal | About 6 / 30 / 120 MB | **Not possible today:** there is no importer | New code to maintain; format changes | Same |
| (d) Release assets, rotated (encrypted or not) | Up to 0.1 / 0.5 / 1.8 GB | Download, unzip, `restore` | Token revoked; off-label use of releases | Account; key if encrypted |
| (e) External disk or laptop | About 0.3 / 2 / 11 GB with current rotation | `recuperar` | Disk unplugged, laptop asleep; same theft or fire for a disk kept at home | Leave it connected or on |

**Privacy**
- Private does not mean unreadable. GitHub can access content for security, scanning, support, service integrity and legal reasons, and can be compelled to disclose it ([Terms, section E](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)).
- Anyone who takes over the account can read it. If made public, [everyone can](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility).
- **What is sent:** everything, including all written texts, their earlier versions and deleted ones.
- **If encrypting:** use [age](https://github.com/FiloSottile/age) ([specification](https://c2sp.org/age)) rather than a home-made Node format. Encrypt to a public key, so the task holds no secret. Keep the private key printed on paper in two places, plus in a password manager. A lost key means a lost copy.
- For ordinary study notes, encryption costs more than it protects over decades.

**Authentication**
- **For releases:** a fine-grained token limited to that one repository, with Contents read and write. A [deploy key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys) only does Git over SSH, so it cannot upload assets. It would suit (a) to (c): it never expires, but usually has no passphrase.
- **Expiry:** [no expiration is allowed](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) for personal accounts. Tokens [unused for a year are revoked](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/token-expiration-and-revocation). A revoked token just makes uploads fail.
- **Storage:** Windows Credential Manager through Git Credential Manager, with `GCM_INTERACTIVE=never` so it fails instead of prompting. Do not reuse the `gh` login, which is likely much broader.
- **Noticing failure:** show "last successful upload" in the app and in `estado`, and warn after 7 days. Don't rely on GitHub email.

**Fit with what exists**
- Make it a **separate command**, also launched after a successful copy in its own process, with a timeout and never awaited.
- It should not be a `--second` folder.
- **Caution for the laptop option:** `DailyCopies.start` waits for both copies (`packages/server/src/daily-copies.ts:59`). A network folder as `--second` could therefore delay startup while the laptop is unreachable.
- [Taildrive](https://tailscale.com/docs/features/taildrive) and [Taildrop](https://tailscale.com/docs/features/taildrop) are both alpha.

**Questions for the person**
1. "Do you have an external disk you can leave plugged in?" Recommended: yes, use it, and add GitHub as the off-site copy.
2. "GitHub would hold everything you write, readable by whoever gets into your account, and by GitHub in some cases. Is that acceptable without a password of your own?" Recommended: yes, with two-factor on and the recovery codes printed. If not, encrypt.

**Verify in practice**
- The token can be read from the scheduled task with no window, and a revoked one fails cleanly.
- A download on another computer passes `restore`.
- Real compressed sizes.
- Startup time with the disk unplugged or the laptop off.
- Whether `--second` works with a network path.

**Not confirmed**
- I found no GitHub rule deleting inactive accounts or repositories, but that is absence of evidence.
- Tool versions, since I could not run commands:
  - `gh` is installed through WinGet, version unknown.
  - Git's package list shows git 2.55.0.3 and Credential Manager 2.9.0.
  - Node 24.22.3 comes from the repository's note of 2026-12-23.
- Whether a JavaScript age library is mature enough to avoid installing the `age` program.
