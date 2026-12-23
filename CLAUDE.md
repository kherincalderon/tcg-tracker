# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

PTCG Tracker: a match journal and probability calculator for Pokémon TCG players. It works offline and stores everything on the device, with no accounts or server. It is an unofficial fan project. `README.md` (in Spanish) is the product and architecture spec.

**Current state:** `src/` is still the untouched Vite + React + TS template. The MVP, structure and much of the stack below are planned, not built.

## Commands

Use pnpm.

```bash
pnpm install
pnpm dev
pnpm build      # tsc -b (type check) then vite build
pnpm lint       # oxlint
pnpm preview    # serve the production build; use it to test offline/PWA behavior
```

There is no test runner or `test` script yet. Vitest is the planned one.

## Stack

- Installed: Vite, React 19, TypeScript, React Compiler (through Babel in `vite.config.ts`), Oxlint.
- Planned, not yet installed: Tailwind CSS, React Router, Zustand with `persist` (localStorage), vite-plugin-pwa, Vitest, Cloudflare Pages for hosting.

TypeScript has `verbatimModuleSyntax` (use `import type` for type-only imports) and `erasableSyntaxOnly` (no enums, namespaces or constructor parameter properties).

## MVP scope

- **Decks:** name and decklist as plain text.
- **Matches:** own deck, opponent deck, who went first, result and a note; tournament and round are optional. History can be edited, deleted and filtered by deck.
- **Stats:** overall and per-matchup win rate, always shown with the number of matches.
- **Calculator:** odds of a mulligan, of opening with a given card, and of having at least one copy prized.
- **Backup:** export and import all data as JSON.

Listed in the README as later ideas, so outside the MVP: importing/validating Pokémon TCG Live lists, deck versions, per-game detail for Bo3, test hands, cross-device sync, meta data.

## Architecture

Feature-based layout:

- `src/app/`: composition only (`App.tsx`, `router/` with the tabbed layout, `providers/`).
- `src/features/<domain>/`: `decks`, `matches` (entry and history), `stats` (reads from matches and decks), `calculator`, `backup`.
- `src/shared/`: reusable code with no business rules (`ui/`, `hooks/`, `lib/` for storage, `utils/` for dates and percentages).

Inside a feature, create only the folders it needs: `components/` (UI used by several screens), `hooks/`, `screens/<Name>/index.tsx` (with its own `components/`), `store/` (Zustand + persist), `utils/` (with tests), `types.ts`, and `index.ts` as the public API.

Dependency rules (Oxlint is not configured to enforce them):

- `app` may import from `features` and `shared`.
- A feature imports another feature only through its `index.ts`, with no cycles.
- `shared` never imports from `features` or `app`.
- `utils/` holds pure functions only: no React, no storage access.
