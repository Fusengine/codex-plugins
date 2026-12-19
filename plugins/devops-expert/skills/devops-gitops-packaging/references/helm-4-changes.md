---
name: helm-4-changes
description: What changed between Helm 3 and Helm 4 - flags, server-side apply, wait strategies, plugins, OCI, charts v3
when-to-use: Upgrading a pipeline or workstation from Helm 3, reading an old tutorial, or writing a flag in CI
keywords: helm 4, server-side apply, rollback-on-failure, force-replace, wait watcher, post-renderer plugin, registry login, chart v3
priority: high
related: helm-release-ops.md, helm-chart-authoring.md
---

# Helm 4 versus Helm 3

**Load when:** a command, flag or doc page may date from Helm 3. Helm 4 keeps charts working ("maintaining backwards compatibility for charts") but breaks CLI and SDK details.

## Version

Latest Helm 4 release: **4.3.3** (2026-12-06, https://github.com/helm/helm/releases/tag/v4.3.3), a security release for seven advisories; run **4.3.3 or later** (Helm 3: 3.22.2, security fixes only until 2027-02-10). Overview page: https://helm.sh/docs/overview/. Several docs pages still carry the banner "This page has not yet been updated for Helm 4" (charts, registries): treat their prose as Helm 3 text and confirm flags with `helm <cmd> --help` on the installed binary.

## Decision table

| Area | Helm 4 behaviour | Action |
|------|------------------|--------|
| Apply method | New installs default to **server-side apply**; upgrade and rollback follow the previous release's method; Helm 3 releases stay client-side apply after the upgrade to 4. Override with `--server-side=true\|false\|auto` | Keep `auto`; set `--force-conflicts` only on purpose (it takes fields from other managers) |
| `--atomic` | Renamed `--rollback-on-failure` (old flag still works, prints a deprecation warning); it defaults `--wait` to `watcher` | Rename in CI scripts |
| `--force` | Renamed `--force-replace` (replacement of resources) | Rename; same risk as `kubectl replace --force` |
| `--wait` | Strategies `watcher` (kstatus), `hookOnly` (default when the flag is omitted), `legacy`; bare `--wait` = `watcher` | Use bare `--wait` or `--wait=watcher` in pipelines; add `--wait-for-jobs` if Jobs gate readiness |
| `--dry-run` | Takes a value: `none`, `client`, `server` | `--dry-run=server` validates against the API server and needs cluster access |
| Post-renderer | Implemented as a **plugin**; `--post-renderer` takes a plugin name, no longer an executable path | Wrap old scripts as a plugin |
| `helm registry login` | Takes a registry host only (`ghcr.io`, `localhost:5000`); a scheme or a path is rejected | Fix login steps (`ghcr.io/org` fails) |
| OCI install by digest | `oci://registry/charts/app@sha256:...`; a digest mismatch is not installed | Pin production installs by digest |
| Values | Multi-document values files; `--set-json`, `--set-literal`, `--set-file` | Prefer `-f` files in Git over `--set` |
| Schema | JSON Schema 2020 support listed in the v4 changelog (PR #13283) | Test schemas on Helm 4 before relying on 2020-only keywords |
| Schema `$ref` (4.3.3, GHSA-93vf-7wpc-3qjq) | `$ref` to `http`, `https` or `file` locations in `values.schema.json` is refused (`external schema $ref resolution is not supported: <url>`), subcharts included; `#/...` references still work. Install, upgrade, template and lint fail on such a chart | Chart authors copy the definitions into the chart schema; `--skip-schema-validation` is the stop-gap and disables all schema validation |
| Credentials (4.3.3, GHSA-qjw6-785x-f32h) | `--username`/`--password` go only to the registry named on the command line, not to dependency registries; `--pass-credentials` is deprecated for `--pass-credentials-all` (unsafe) | Use `helm registry login <host>` per registry |
| `dependency build --verify` (4.3.3) | Fails when a dependency has no provenance file (it only warned before) | Sign dependencies or drop `--verify` on purpose |
| Content cache (4.3.3, GHSA-7jrj-346p-74mh, High) | Poisoned entries stay poisoned after the upgrade | After upgrading Helm 4, clear it: `rm -Ir "$(helm env HELM_CONTENT_CACHE)"` (review the path first; destructive, propose it) |
| Plugins | New plugin system with optional Wasm runtime; three types: CLI, getter, post-renderer; existing plugins keep working | Re-test `helm-diff`, `helm-secrets`; `helm-diff` needs Helm 3.18+ per its README |
| `helm rollback` | New `--description` flag (max 256 chars) and a rollback-revision column in `helm history` (changelog) | Record the reason |
| `helm template` | `--hide-notes` and `--render-subchart-notes` are deprecated and removed in Helm 5 | Stop using them |
| Cache | Content-based chart cache at `~/.cache/helm/content` | Clear it when a pulled chart looks stale |
| Charts v3 | Experimental (`HELM_EXPERIMENTAL_CHART_V3=1`, `helm create --chart-api-version=v3`) | Do not use for production; v2 charts are unchanged |

## Pitfalls

| Trap | Consequence |
|------|-------------|
| Old CI uses `--atomic` or `--force` | Works with a warning today; the aliases can go in a later major |
| SSA on a release already managed by another controller | Field-ownership conflicts; resolve ownership, do not force |
| `--wait` omitted | Default `hookOnly`: the command can return before workloads are ready |
| Argo CD renders Helm itself | Argo CD 3.6.6 bundles Helm 4.3.3 (its release notes), so a chart with an external schema `$ref` fails manifest generation there too; `spec.source.helm.skipSchemaValidation: true` on the Application is the stop-gap. The `helm.version` field of the spec sample accepts `v2` or `v3` only: test chart rendering through the controller |
| Flux renders Helm itself | Flux 2.10.2 updates Helm to v4.3.3 (its release notes), so the same external `$ref` failure applies to a `HelmRelease` | Fix the chart; the Flux field that skips schema validation was not read |

## Verification

`helm version` (client), `helm template` on a real chart with the production values file, then `helm upgrade --dry-run=server` against a non-production context. A passing `helm lint` is not proof of a valid upgrade.

## Sources (read 2026-11-10; the 4.3.3 items read 2026-12-12)

- https://helm.sh/blog/security-release-v4.3.3-v3.22.2 (advisories, breaking changes, cache clearing, Helm 3 end of life)
- https://github.com/helm/helm/releases/tag/v4.3.3
- https://github.com/argoproj/argo-cd/releases/tag/v3.6.6 and https://github.com/fluxcd/flux2/releases/tag/v2.10.2 (bundled Helm 4.3.3)
- https://helm.sh/docs/overview/
- https://helm.sh/docs/changelog/
- https://helm.sh/docs/helm/helm_upgrade/ , https://helm.sh/docs/helm/helm_rollback/ , https://helm.sh/docs/helm/helm_template/
- https://helm.sh/docs/topics/registries/
- https://helm.sh/blog/path-to-helm-v4/ (planned release at KubeCon North America 2025, 6 years after Helm 3)
- https://helm.sh/community/release_policy/ (patch monthly, minor every 4 months)

## Not verified

- Whether the SDK path `registry.ClientOptBasicAuth` is fixed (the Helm blog says embedders using it stay affected); only relevant when embedding Helm as a Go library.
- The Flux `HelmRelease` field that skips schema validation (not read).
