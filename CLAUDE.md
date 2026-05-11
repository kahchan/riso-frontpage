# Kah — Project Context

## What it is
Single-page portfolio site. Vibe-first, risograph print aesthetic. No backend.

## Stack
- Vite + React + TypeScript (strict mode)
- Plain CSS modules — no Tailwind, no styled-components
- ESLint + Prettier
- Deploy: GitHub Pages via `gh-pages`

## Commands
- `npm run dev` — local dev server
- `npm run build` — production build to `dist/`
- `npm run preview` — preview production build locally
- `npm run lint` — ESLint + Prettier check
- `npm run deploy` — build + push to `gh-pages` branch

## Palette (strict — no other colours without asking)
- Fluorescent pink: `#FF48B0`
- Cornflower blue: `#4169E1`
- Soy ink black: `#1A1A18`

## Conventions
- Functional components + hooks only
- No external state library
- CSS vars for all theme-sensitive values
- Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`)
- Ask before installing any dependency
- No pre-commit hooks
