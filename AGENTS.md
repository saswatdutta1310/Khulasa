# AGENTS.md

Rules for all contributors and coding agents working on **Khulasa**.

## Project Overview

Khulasa is a frontend-only demo of a pharmacy disclosure site for Uttar Pradesh.

- **No backend, no API calls, no database, no login.**
- **Synthetic data only**, with a visible **"Sample data"** ribbon on every screen.
- **`localStorage` is allowed only for demo owner edits.**

## Tech Stack

- **Framework**: React + TypeScript (`strict: true`) + Vite
- **Styling & UI**: Tailwind CSS, shadcn/ui, `lucide-react`, Motion (`motion`)
- **Routing**: React Router (`react-router-dom`)
- **Data & Tables**: TanStack Table (`@tanstack/react-table`), PapaParse (`papaparse`)
- **i18n**: `react-i18next` (`i18next`)
- **QR Codes**: `qrcode.react`
- **Testing**: Vitest (`vitest`)
- **Package Manager**: `npm` (exact pinned versions, stable releases at least 14 days old)

## Hard Prohibitions (NEVER)

Never include or implement any of the following:

- Cart, buy, or order buttons
- WhatsApp order links
- Discounts, coupons, or promotional pricing
- Product photos
- Cure claims or therapeutic efficacy claims
- Cookies or tracking/analytics
- Runtime network requests to other hosts
- Real personal data (names, phone numbers, addresses, license numbers of real people/businesses)
- Text stating or implying the site is government-approved or guarantees regulatory compliance

## Code Style & Comments

- Code comments only explain a non-obvious reason.
- No commented-out code, banner comments, TODO notes, or `console` logs.

## File Ownership

A second agent works in parallel on `main` from another clone. **Never edit a file you do not own.** If you need a change in a file you do not own or a frozen file, stop and report it.

- **agy 1** owns:
  - `src/pages/owner/` (including `UpdatesPage.tsx`, `PosterPage.tsx`, `InspectionPage.tsx`, and owner panel pages)
  - `src/features/owner/`
  - `src/pages/adr/`
  - `src/features/adr/`
  - `src/i18n/owner.ts`
  - Deploy files (e.g., `vercel.json`, `netlify.toml`, `.github/workflows/`, `Dockerfile`)

- **agy 2** owns:
  - `src/pages/public/`
  - `src/features/public/`
  - `src/layouts/`
  - `src/components/` (except `src/components/ui/`)
  - `src/i18n/public.ts`
  - `README.md`

- **Frozen after U0** (do not modify after foundation is complete):
  - `src/App.tsx` (routes)
  - `src/lib/types.ts` (types)
  - `src/lib/`
  - `src/data/` (sample data)
  - `src/hooks/` (data hook)
  - `src/components/ui/`
  - `src/styles/theme.css`
  - `package.json`
  - `package-lock.json`
  - Config files (`tsconfig*.json`, `vite.config.ts`, `eslint.config.js`, `.prettierrc`, `components.json`, `index.html`, etc.)

## Git Workflow

- **`main` branch only.** No feature branches, no worktrees, no stashes, no force pushes.
- Run `git pull --rebase` before starting work.
- Stage files **by name** (`git add path/to/file`). Never use `git add -A` or `git add .`.
- After each commit, run `git pull --rebase`, then `git push`.
- On any merge/rebase conflict, **stop and report**.

## Commit Conventions

- Use **Conventional Commits** (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `style:`).
- Imperative mood, lowercase, **maximum 72 characters** in the subject line.
- **One logical change per commit.**
- No emoji.
- No tool or assistant mentions.
- No `Co-authored-by:` or `Generated-by:` trailers.
- No `"wip"` commits.
- Use the configured git author.

## Quality Gate

- `npm run check` (format, lint, types, tests) **must pass before every commit**.

## End-of-Task Reporting

- At the end of a task, list your commits and anything not done.
- Do not start another task unprompted.
