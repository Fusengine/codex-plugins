# Supply chain and minimum safe version

What can change the code a profile runs without the owner reading it, and how
to bound it. Facts below were read at v1.0.7 (source and docs) and in the
repository's published security advisories.

## 1. Minimum safe version: 1.0.1

Four GitHub security advisories on `NousResearch/hermes-agent` concern an
agent that acts for an owner. All are fixed at or below 1.0.1, so **1.0.1 is the
floor and 1.0.7 the baseline**; a server older than 1.0.1 is a finding.

| Advisory | Severity | What it was | Fixed in |
|----------|----------|-------------|----------|
| GHSA-jhq9-2fj9-wjvq | high | dashboard git review routes passed `base`/`ref` to git as an option (file overwrite through `--output=`, cross-site GET in gated mode); affects `<= 1.0.0` | 1.0.1 |
| GHSA-rfch-f32v-386j | medium | a plugin installed with `--no-enable` ran by naming an enabled plugin (enable-gate bypass) | 0.23.4 |
| GHSA-p22p-9ph6-gmrh | high | a Desktop screen env file from the terminal backend set arbitrary environment variables for agent processes | 0.23.2 |
| GHSA-8hwc-9vw4-p6q9 | high | any allowed chat user could run host shell commands through `/goal gate add` | 0.21.1 |

Source: `gh api repos/NousResearch/hermes-agent/security-advisories` (the
advisories are not in the source tree). Re-run it in the Freshness check: new
ones appear without a release note (hermes-core `release-watch.md`).

## 2. Unattended plugin updates

`plugins.auto_apply` is `true` by default in 1.0.7 (it was `false` at 1.0.2).
The gateway checks every `plugins.auto_update_check_hours` (24) and applies
catalog and tracked-Git plugin updates by itself. Hermes runs them through the
same security scan as `hermes plugins update`, never accepts a widened catalog
pin or new capabilities unattended, and skips pinned, manual, drifted and
pip-distribution rows. A one-time notice in the next chat names what changed.

Decision for a profile that acts for an owner (state it in the checklist, do
not leave the default):

- Prefer `plugins.auto_apply: false` and update on purpose
  (`hermes plugins check-updates`, then `hermes plugins update <name>`), or
- keep it on only with every plugin pinned to a reviewed SHA
  (`hermes plugins install owner/repo --ref <40-char-sha>`), which auto-update
  does not move.

Read what a plugin declares before enabling it (`hermes plugins capabilities`);
installing never enables it (`plugins.enabled` is the consent step).

## 3. Package downloads

`security.require_https_downloads` (default `false`): Hermes's package manager
may fetch its own pnpm/npm tools from a plain-`http://` npm mirror when the
npm config points to one (bytes are checked against a pinned SHA256, and it
falls back to the pinned HTTPS archive on failure). Set it to `true` to refuse
a plain-http mirror outright (`refusing non-https url`); then point `registry=`
at an `https://` mirror. Set it on every profile on a host with a proxy or
mirror.

## 4. Audits to run

```bash
hermes security audit            # OSV.dev scan: venv, plugin requirements, pinned npx/uvx MCP servers; --fail-on <severity>
hermes doctor                    # also lists active advisories on known-compromised packages; hermes doctor --ack <id> once acted on
hermes plugins list              # Source column: pinned@<sha8> vs unpinned
```

`hermes security audit` does not scan globally installed packages or editor
or browser extensions.

## 5. A route that answers the public

A webhook route that replies publicly (for example a `github_comment` route)
runs the agent with the profile's built-in memory in its system prompt, so a
reply can repeat private notes. Run such a route as a dedicated agent with no
personal memory: give the route its own `profile` (needs
`gateway.multiplex_profiles`; served at `/p/<agent>/webhooks/<route>`), or set
`memory.memory_enabled: false` and `memory.user_profile_enabled: false` on the
agent that runs it. A private or company profile never serves a public route
(hermes-security `privacy-partition.md`, hermes-gateways).

## Sources

- https://github.com/NousResearch/hermes-agent/security/advisories (GHSA ids above; read through `gh api repos/NousResearch/hermes-agent/security-advisories`)
- https://hermes-agent.nousresearch.com/docs/user-guide/features/plugins (Auto-update)
- https://hermes-agent.nousresearch.com/docs/reference/package-management (`security.require_https_downloads`)
- https://hermes-agent.nousresearch.com/docs/user-guide/security (Supply-chain advisory checking)
- https://hermes-agent.nousresearch.com/docs/user-guide/messaging/webhooks (Mind what the agent remembers)
- `hermes_cli/config_defaults.py` (`plugins.auto_apply`, `security.require_https_downloads`) and `hermes_cli/subcommands/security.py` at v1.0.7
