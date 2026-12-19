---
name: 00-init-branch
description: Create feature branch following Git best practices
prev_step: null
next_step: references/01-analyze-code.md
---

# 00 - Init Branch

**Create feature branch following Git best practices.**

## When to Use

- Starting ANY new feature, fix, or task
- Before making any code changes
- After receiving a task/issue assignment

---

## Branch Naming Convention

### Format

```text
<type>/<scope>
```

### Types

| Type | Use Case | Example |
| --- | --- | --- |
| `feat/` | New functionality | `feat/user-auth` |
| `fix/` | Bug fixes, urgent production fixes included | `fix/login-error` |
| `refactor/` | Code improvement | `refactor/clean-api` |
| `docs/` | Documentation | `docs/api-guide` |
| `test/` | Test additions | `test/unit-tests` |

Full list of types: rule `06-tooling-rules`.

### Rules

```text
✅ Lowercase only
✅ Hyphens for spaces
✅ Under 50 characters
❌ Issue number alone (`fix/123`)
✅ Descriptive but concise
```

---

## Workflow

### Step 1: Sync with Remote

```bash
git fetch origin
git checkout main
git pull origin main
```

### Step 2: Create Branch

```bash
git checkout -b feat/short-description
```

### Step 3: Verify Branch

```bash
git branch --show-current
git status
```

---

## Best Practices (2025)

### Short-Lived Branches

```text
✅ Merge within 1-3 days
✅ Small, focused changes
✅ One feature per branch
❌ Long-lived feature branches (merge hell)
```

### Sync Frequently

```bash
# Check how far the branch is behind main (read-only)
git fetch origin main
git log --oneline HEAD..origin/main
```

Branch out of date with main → the `commit` agent's flow handles it (`mode: full`, end of mandate); never rebase and force-push a shared branch yourself (force-push needs the owner).

### Clean Commits

```text
✅ Atomic commits (one logical change)
✅ Conventional commit messages
✅ One conventional WIP commit per verified task, made by the `commit` agent — they stay in history (merge is `--merge`, never squash)
```

---

## Validation Checklist

```text
□ Branch created from latest main
□ Branch name follows convention
□ Working directory clean
□ Ready for development
```

---

## Update Task Phase

At the **start** of this phase, record it (and the resolved task subject) in `.codex/apex/task.json` — the harness reads `tasks[current_task].phase` to brief sub-agents, so a stale/missing value shows them the wrong step:

```bash
jq --arg p "init-branch" --arg s "$TASK_SUBJECT" \
  '.tasks[.current_task].phase = $p | .tasks[.current_task].subject = $s' \
  .codex/apex/task.json > .codex/apex/task.json.tmp && mv .codex/apex/task.json.tmp .codex/apex/task.json
```

Replace `$TASK_SUBJECT` with the real task description (the branch name or the user's request), quoted for the shell.

---

## Next Phase

→ Proceed to `01-analyze-code.md`
