# Profiles and the multiplexed gateway

## What a profile is

A profile is a separate Hermes home: its own `config.yaml`, `.env`, `SOUL.md`,
memories, sessions, skills, cron jobs and `state.db`. The default profile is
`~/.hermes/`; named profiles live in `~/.hermes/profiles/<name>/`. A directory
there counts as a profile only if it holds one of `config.yaml`, `.env`,
`SOUL.md`, `profile.yaml`, `auth.json`, `state.db`.

Use one profile per agent identity (assistant, coder, researcher...). Two agent
processes must never share one home.

## Commands

Deployed profiles are **distributions** (a dir with `distribution.yaml`),
installed and re-installed from a source-of-truth tree - hermes-deploy
`references/company-tree.md`. `profile create` is for ad-hoc local profiles.

```bash
hermes profile install <dir|git-url> --name <name> --yes --force  # install / re-install; config.yaml from the dist, user data kept
hermes profile update <name> [--force-config] [-y]   # re-pull from the RECORDED source; config.yaml kept unless --force-config
hermes profile describe <name> --text "..."          # description used by Kanban routing
hermes profile info <name>                           # installed manifest (version, source)
hermes profile create <name>                         # blank profile + <name> command alias
hermes profile create <name> --description "..."     # description used by Kanban routing
hermes profile create <name> --clone                 # copy config, .env, SOUL.md, skills, MEMORY.md/USER.md, plugins
hermes profile create <name> --clone-all             # full copy except history (sessions, state.db) and cron
hermes profile create <name> --clone-from <src>      # clone from a specific profile
hermes profile create <name> --clone --clone-channels  # also keep messaging bot credentials (refused if they would clash)
hermes profile create <name> --isolated-auth         # copy the logins (auth.json) once instead of sharing the default profile's
hermes profile create <name> --no-credentials        # copy no keys, logins or model; run `<name> setup` afterwards (not with --clone*)
hermes profile use <name>                            # sticky default for later commands
hermes profile                                       # current profile, path, model, gateway status
hermes -p <name> <subcommand>                        # one-off run under a profile
<name> <subcommand>                                  # same, via the alias in ~/.local/bin/<name>
```

Facts that change a design:

- **Cron jobs are never cloned** (a clone would fire every job twice).
- **Messaging channels are never cloned** unless `--clone-channels`.
- OAuth logins with single-use refresh tokens (Anthropic, OpenAI Codex, xAI,
  Nous Portal) stay in the root `~/.hermes/auth.json`; give a profile its own
  login with `hermes -p <name> auth add <provider>`.
- **Logins are shared with the default profile unless you say otherwise.** A
  new profile reads the default profile's logins for every provider it has not
  signed in to itself: a profile meant to hold a different (or no) credential
  is not separated by `profile create` alone. `--isolated-auth` copies the
  logins once instead (single-use OAuth logins are left out of the copy and
  still read from the default, unless the copy kept another credential for
  that provider); `--no-credentials` copies no keys, logins or model, but the
  default profile's logins stay readable for providers the new profile has not
  signed in to. For a private/company seal, give each profile its own login
  per provider and check with `hermes -p <name> auth list` (hermes-security
  `privacy-partition.md`).
- Edits to `SOUL.md` reach new sessions; for running sessions use
  `hermes sessions refresh-prompts` (see sessions-and-context.md).

## Profiles are not sandboxes

On the `local` terminal backend the agent has your user's filesystem access
whatever the profile. For a predictable working directory set an absolute
path per profile:

```yaml
terminal:
  backend: local
  cwd: /absolute/path/to/workspace   # "." means "where Hermes was launched", not the profile dir
```

Real isolation (containers, write-safe root, approvals) belongs to hermes-security.

## One gateway for all profiles (default since v0.22.0)

Hermes runs **one messaging gateway per machine** that serves every profile.
Each turn resolves the routed profile's config, skills, memory, SOUL and
provider keys; credentials are never shared across profiles. `hermes update`
folds old per-profile gateways into the multiplexed default when nothing
conflicts. Since v0.23.0 that gateway also owns every local session (CLI, TUI,
Desktop, ACP editors, bots, cron). Since v1.0.0 `hermes profile create` goes
through the running gateway, the old `hermes dashboard` / `hermes serve`
backends are deprecated in favour of the gateway's Webapp (`hermes webapp`) and
Desktop, and `hermes doctor` / `hermes status` show which process owns your chat
sessions when an old standalone serve or dashboard is still running.

| Key | Value |
|-----|-------|
| `gateway.multiplex_profiles` | only valid value is `true`; unset resolves on after a safety preflight; `false` is retired and rewritten to `true` |
| `gateway.standalone: true` | temporary per-profile opt-out, documented as a shim to be removed |

Preflight blockers (gateway then serves the default profile only and prints a
boxed warning): a secondary profile still running its own gateway, a
duplicate bot credential, a port-binding platform without `/p/<profile>/` ingress.

```bash
hermes gateway status                  # served profiles, blockers
hermes gateway migrate --dry-run       # plan and blockers, changes nothing
hermes gateway migrate                 # consolidate per-profile gateways onto the default gateway: NO rollback
hermes -p <name> gateway stop          # park one profile, others keep running
hermes -p <name> gateway start         # unpark
hermes -p <name> gateway restart       # reconnect that profile only
hermes gateway restart                 # restart the host multiplexer
```

`hermes gateway migrate` (1.0.7 help: "By default, consolidate per-profile
gateways onto the default gateway for this host. This removes secondary gateway
services and has no rollback"): always run `--dry-run` first and take a
`hermes backup` before (a backup is for the profile data; the removed service
units are not restored by it, so note them from the dry-run plan). `--multiplex` is
a hidden, suppressed flag: do not write it. `--backends` is a different job: it
only lists the old dashboard/serve services and previews the move to the
gateway's Webapp; `--backends --apply` performs it; `--backends --restore`
undoes a finished backend move from its manifest; `--backends --status` shows
the last or ongoing one. `--restore` therefore never restores the plain
consolidation. `hermes update` also folds per-profile gateways by itself unless
a boundary blocks it (different service manager, several units, different UNIX
user, a `HERMES_HOME` outside `profiles/`); there is no command to split them
again, only `gateway.standalone: true` as a temporary per-profile opt-out.

Under a multiplexed gateway, `${VAR}` references in a profile's `config.yaml`
resolve against **that profile's** `.env`, including for its cron jobs.

Messaging adapters, voice and per-channel overrides: see hermes-gateways.

## Sources

- https://hermes-agent.nousresearch.com/docs/user-guide/profiles
- `hermes profile install|update|describe --help` and `hermes_cli/profile_distribution.py` on 0.23.0; https://hermes-agent.nousresearch.com/docs/reference/cli-commands (`hermes profile`, `hermes gateway migrate`, 1.0.7); `hermes_cli/subcommands/profile.py` and `gateway.py` at v1.0.7
- https://hermes-agent.nousresearch.com/docs/user-guide/multi-profile-gateways
- https://hermes-agent.nousresearch.com/docs/user-guide/configuration (Environment Variable Substitution)
- https://github.com/NousResearch/hermes-agent/releases/tag/v0.22.0 (one gateway per machine)
- https://github.com/NousResearch/hermes-agent/releases/tag/v0.23.0 (gateway owns every session)
