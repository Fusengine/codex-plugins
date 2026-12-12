# Runs 44 and 45 — preserved outputs

Copied from the session scratchpad (`/private/tmp/claude-501/s/635742353094/scratchpad/`) on 2026-12-10 15:47 CET,
before a Mac restart wipes `/private/tmp`.

Contents per run (`site-test-44a/b/c`, `site-test-45a/b/c`): site files, `design-process/`, `capture-*.png`, plus the run log
`site-test-NNx.log` next to the folder. Excluded: `node_modules`, `.harness/cache`, `.codex/fuse-browser`.
Helper scripts are in `scripts/` (`run-site-test-4*.sh`, `watch4*.sh`, `snap4*.sh`, `capture44.mjs`).

## Run 44 (finished)

Deployed: design-expert 2.1.91, ai-pilot 1.2.87. Rounds: 44a 3, 44b 5, 44c 1 (see the run-44 report).

## Run 45 (interrupted, state at 15:47 CET, started 15:30:20)

Deployed: design-expert 2.1.91 (with `references/ref-bar/` shipped in the plugin), ai-pilot 1.2.87. The 3 `codex exec`
were still running when this was written; the restart kills them.

| Run | Review rounds on disk (`04-review-*`) | Last file mtime | Last file |
|---|---|---|---|
| 45a (bakery) | 0 | 15:45:14 | `boulangerie/design-process/frame-desktop.png` |
| 45b (Facturo) | 0 | 15:46:47 | `docs/verify/design-overview.png` |
| 45c (Argile & Feu) | 0 | 15:46:11 | `design-process/mobile-schemes.png` |

No run had reached round 1 of the Claude judge yet; `reference-study.md` exists for 45b. No round-1 snapshot was taken
(`snap45.sh` only snapshots once `04-review-1/` or `04-review-01/` exists).

## Relaunch after the restart

1. Check the cache is still deployed: `ls ~/.codex/plugins/cache/fusengine-codex/design-expert` must show `2.1.91` only, and
   `diff -r plugins/design-expert ~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.91` must be empty
   (same for `ai-pilot/1.2.87`). If not, redeploy from source first.
2. Launch with the same scripts, in fresh folders (rename or remove the old `site-test-45*` first):
   `scripts/run-site-test-45a.sh`, `45b`, `45c` (each runs `codex exec --skip-git-repo-check` with the same one-line prompt),
   then `scripts/snap45.sh` and `scripts/watch45.sh`. The scripts hardcode the old scratchpad path
   (`/private/tmp/claude-501/s/635742353094/scratchpad`): recreate it or edit `S=` / `D=` first.
