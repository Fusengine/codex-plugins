---
name: 00-init-branch
description: Create feature branch for design work
prev_step: null
next_step: references/design/01-analyze-design.md
---

# 00 - Init Branch (Design)

**Create a properly named branch before starting design work.**

## Branch Naming

```bash
# Feature design
git checkout -b feat/hero-section

# Redesign
git checkout -b style/redesign-dashboard

# Component
git checkout -b feat/button-variants
```

## Naming Convention

```text
<type>/<scope>

Examples:
- feat/landing-page
- feat/dark-mode
- style/pricing-cards
```

## Pre-flight Checklist

```text
[ ] On latest develop/main
[ ] Branch created with feat/, fix/ or style/ prefix
[ ] Description is clear and short
```

## Commands

```bash
# Ensure latest
git checkout develop && git pull

# Create branch
git checkout -b feat/hero-section

# Verify
git branch --show-current
```

---

## Next Phase

-> Proceed to `01-analyze-design.md`
