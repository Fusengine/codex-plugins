# motion-expert

Short product films from a real UI or CLI: launch clips, social ads, README GIFs, terminal demos. A film is code (an HTML scene driven by `window.seek(t)`), captured frame by frame in headless Chrome and encoded with ffmpeg.

## Agents (2)

| Agent | Description |
|-------|-------------|
| `motion-expert` | Builds the film: brief, beat map, art direction, real screenshots, scene, stills, draft, verified master. Stops at every owner gate |
| `motion-critic` | Judges drafts and masters blind, from frames and measured numbers only. One pass, one verdict: PASS, REVISE, FAIL or UNCERTAIN |

## Skills (6)

| Skill | Description |
|-------|-------------|
| `motion-method` | Pipeline, brief lock (`genre: ad` or `demo`), beat map, stage flags, owner gates, exit contract. Read first |
| `motion-art-direction` | Gate G0: tone sketches, reference board, `.motion/look.md`, key frames, first scene templates |
| `motion-craft` | Timing, density, easing, colour and type for video, and the single list of banned effects |
| `motion-assets` | Real screenshots, masking, "Example data" label, provenance in `.motion/assets.json` |
| `motion-render` | Seek contract, Chrome capture, mp4 and GIF encoding, VHS, audio, delivery |
| `motion-review` | Review pack, hard-fails, rubric, symptom and cause table, verdict format |

## Commands

| Command file | Description |
|---------|-------------|
| `motion` | Reference workflow (custom prompts are no longer run by Codex): ask for a product film in plain words or name `$motion-expert:motion-method` to start the pipeline with `motion-expert` |

## Owner Gates

| Gate | You approve | Enforcement |
|------|-------------|-------------|
| G0 | `.motion/look.md` and 3 key frames, before any scene file | Instruction only: the agent stops and waits |
| G1 | The stills contact sheet, before the draft | Harness `motion` scope, once the plugin's hooks are trusted |
| G2 | The draft video, before the master | Harness `motion` scope, once the plugin's hooks are trusted |

For G1 and G2 the denial shows a code. You type `MOTION-APPROVE stills <code>` or `MOTION-APPROVE draft <code>` as the whole prompt in the main session. The approval is tied to the file's sha256, so a new render needs a new approval. `.motion/project.json` is yours to create; agents cannot write it.

## Hooks

`hook codex motion` on `PreToolUse` and `PostToolUse` (`Bash`, `apply_patch`), `UserPromptSubmit`, `SubagentStart`, `SubagentStop` and `Stop`.

## Known Limits

- The critic's shell runs only `ffprobe`, `ffmpeg`, `ls` and `stat`. It cannot open text files, so the builder sends it the pack's text, and its agent file carries a copy of the `motion-review` references. Change those references and the copy together.
- While the critic runs, the main session's shell is held to the same sandbox.
- With the default `agents.max_depth` of 1, `motion-expert` cannot launch the critic or the challenger itself and asks `/root` to do it.
- Codex describes tool hooks as a guardrail, not a complete enforcement boundary.

## Requirements

Chrome or Chromium, ffmpeg with ffprobe, and bun. VHS and ttyd for terminal demos only. The `design-expert`, `ai-pilot` and `solid` plugins.

## Installation

Ships with the Fusengine Codex marketplace (plugin `motion-expert`):

```bash
codex plugin marketplace add https://github.com/fusengine/codex.git
~/.codex/.tmp/marketplaces/fusengine-codex/setup.sh
```
