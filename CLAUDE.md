# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A static Arabic (RTL) course-catalog landing page for the fictional brand "نبراس أكاديمي". Plain HTML + CSS + vanilla JS — no frameworks, no package manager, no build step, no tests. Deployed via GitHub Pages from `main` / root (https://magedmesallam2026.github.io/claude-pro/), so every push to `main` goes live.

The owner reads code but does not write it: keep code readable and commented, and explain changes in plain language (they often write in Egyptian Arabic — reply in Arabic when they do).

## Running

Open `index.html` directly in a browser. There is no dev server, linter, or test suite. Node is not installed on this machine, so JS cannot be syntax-checked from the shell — verify in a browser.

## Architecture

- `index.html` — static shell: navbar, an empty `#courseGrid`, `#emptyState`, the floating chat button (`#chatFab`) and its toast. Card markup is NOT in the HTML.
- `script.js` — the `COURSES` array at the top is the single source of truth for course data (`title`, `instructor`, `duration`, `isNew`, `hue`). `renderCourses(list)` builds card HTML from it (escaping text via `escapeHTML`) and updates the count/empty state. Search re-renders a filtered list using `normalize()`, which folds Arabic letter variants (أإآ→ا, ة→ه, ى→ي, strips diacritics).
- Card images: every card shows the same photo, `image/image_for_all.jpg` (path in the `CARD_PHOTO` constant in `script.js`, relative to `index.html`). It renders as an absolutely positioned `<img class="card__photo">` inside `.card__image`, with a semi-transparent blue tint (`.card__image::after`) on top so the white title stays readable. The `<img>` has `onerror="this.remove()"`, so if the photo fails to load the card falls back to the blue gradient background on `.card__image`. Layering is z-index 0 photo → 1 tint → 2 title/badge.
- `style.css` — all colors are CSS variables in `:root`; dark mode overrides them under `[data-theme="dark"]`. `script.js` sets/removes `data-theme` on `<html>` and persists it in `localStorage` (`"theme"`), falling back to `prefers-color-scheme`. Each card's gradient and tint use a `--hue` custom property set inline from the course's `hue`.
- Responsive breakpoints: grid is 4 cols → 2 at ≤1100px → 1 at ≤600px. At ≤1100px the navbar collapses into `#navMenu`, toggled by `#menuToggle` (adds `.open`).

## Conventions

- Page is `dir="rtl"`: prefer logical properties (`margin-inline-start`, etc.); "right" is the start side. The chat button is intentionally bottom-left.
- Content must stay original — no copied logos, course names, or instructor photos from reference screenshots. The card photo is the owner's own file in `image/`; keep the gradient as the fallback.
