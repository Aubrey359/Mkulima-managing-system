---
title: 2026-12 Phone Layout Fix
tags:
  - mkulima
  - fix
status: waiting-to-go-live
date: 2026-12-07
---

# 2026-12 Phone Layout Fix

Back to [[Mkulima System]].

## Problem
Three pages were wider than a phone screen, so the whole page slid sideways:
- **Sowing Book:** the Add form ran about twice the screen width
- **Dashboard:** the "Sales — Recent" table
- **Accounting:** the income form

The page stretched to fit the widest table inside it instead of letting the table scroll on its own.

## Fix
- One CSS rule in `assets/css/styles.css`: grid cells and cards get `min-width: 0`, so wide tables scroll inside their own box.
- App cache version in `sw.js` bumped to `mk-app-v10`, so phones load the new styles.
- Commit `c7dd9c5` on branch `claude/gallant-faraday-xztxsm`.

## Checked
- Every page at 320, 375 and 414 px wide (signed in as Loise): nothing goes past the screen edge.
- Pop-up forms weren't checked.
- Tests: forms, buttons, M-Pesa, PDF and sync pass. The offline test fails on the code before the change too.

- [ ] Merge into `main` so it goes live
