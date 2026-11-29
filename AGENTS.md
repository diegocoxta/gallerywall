# AGENTS.md

Guidance for AI coding agents. Keep it short — this file is always in context.
`CLAUDE.md` is a symlink to this file. Human-facing detail lives in [README.md](README.md).

## Setup & commands

- Package manager: **Yarn 1.x** (not npm). Node 24.20.0 (`.nvmrc`).
- `yarn install` — dependencies.
- `yarn dev` — dev server.
- `yarn build` — production build.
- `yarn lint` — ESLint. `yarn stylelint` — CSS Modules. `yarn prettier` — format.
- No unit test suite. Verify changes with `yarn lint` + `yarn build`, and for
  behavior, `yarn dev` and exercise the feature manually.

## Before you finish

Run `yarn lint` and `yarn build`. Both must pass.

## Code style

- Only comment corner cases that would otherwise be hard to understand from
  reading the code alone. Omit comments that just restate basic/obvious
  behavior or purely stylistic/static choices.

## Architecture

Single-page, client-only app (deployed on Vercel). There is no backend: the wall
lives in `localStorage` and moves between browsers through an exported JSON.

- [`components/GalleryWall/index.tsx`](components/GalleryWall/index.tsx) loads the app with
  `ssr: false`, so everything below it can read `localStorage` during render.
- [`hooks/useWallStore.ts`](components/GalleryWall/hooks/useWallStore.ts) is the single source of
  truth: document + undo/redo history, autosaved on every change. Every mutation validates
  placement and returns an error message (`string | null`) instead of applying an invalid state.
- [`lib/wall/geometry.ts`](lib/wall/geometry.ts) — all spatial rules: collision (SAT, ellipses as
  circumscribed polygons), the min-gap inflation, drag resolution that slides along obstacles,
  alignment snapping, free-spot search and distance measures. Units are **centimeters** everywhere;
  the stage SVG uses a cm `viewBox` and only converts to pixels for snap thresholds and label sizes.
- [`lib/wall/document.ts`](lib/wall/document.ts) — JSON schema (`version: 1`), import validation
  and storage. Bump `version` and migrate in `parseDocument` if the shape changes.
- [`lib/wall/image.ts`](lib/wall/image.ts) — PNG export drawn on a canvas, positions only.
- [`lib/appImage.tsx`](lib/appImage.tsx) — icons, iOS splash screens and the share image, all drawn with
  `next/og` from the fonts in `assets/fonts/` (`next/font` only ships WOFF2, which `next/og` can't read).
  Images can't read CSS variables, so its `COLORS` must follow the tokens in `app/globals.css`. The iOS splash
  screens are committed PNGs in `public/splash/` (too slow to render in the Vercel build): after changing how they
  look, run `yarn dev` and then `yarn splash`. SEO metadata
  (`app/layout.tsx`, JSON-LD in `app/page.tsx`) is English-only: it is prerendered before the locale is known.

## Conventions

- TypeScript everywhere. `~/*` import alias = repo root (see `tsconfig.json`).
- CSS Modules, co-located per component folder (`components/X/index.tsx` +
  `styles.module.css`). No global CSS beyond `app/globals.css`.
- UI copy lives in [`lib/i18n/translations/`](lib/i18n/translations/) (`pt`, `en`, `es`), never inline.
  Keys are typed from `pt.json`; the build fails if `en`/`es` miss one. Read strings with
  `useTranslator()` (`t(key, params)`, `t.cm(value)`), and `<RichText>` for markup inside a string.
  `lib/` returns message keys (e.g. errors), translated where rendered. The locale is detected client-side
  (stored choice → `navigator.languages` → `en`) and only stored when the user picks one in the switcher.
- Match the style of surrounding code; keep diffs minimal.
- Don't add dependencies without a clear need.
- **Git commits:** [Conventional Commits](https://www.conventionalcommits.org/)
  (`type(scope): subject`).
  - Never add a `Co-Authored-By` trailer (or any other AI attribution) to
    commit messages.

## Gotchas

- An invariant the whole drag logic relies on: the stored layout is always valid (no overlaps,
  inside the wall). Imports and wall edits are rejected rather than accepted half-valid.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
