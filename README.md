# Khulasa

> **Frontend demo only** — Khulasa uses synthetic sample data for demonstration purposes. There is no backend, API, database, or user login. This site is not medical advice, is not government-approved, and does not guarantee regulatory compliance.

Khulasa is a bilingual (**English** and **Hindi**) pharmacy disclosure website prototype for Uttar Pradesh. It pairs a public visitor experience—showing drug licences, registered pharmacist details, IST opening hours, and searchable medicine availability—with a browser-only pharmacist demo workspace for editing branch details, importing stock CSVs, and printing a QR counter poster.

---

## Table of Contents

- [Architecture & Data Flow](#architecture--data-flow)
- [Workflows](#workflows)
  - [Public Visitor & Counter QR Flow](#public-visitor--counter-qr-flow)
  - [Pharmacist Workspace Flow](#pharmacist-workspace-flow)
  - [Live State Sync Sequence](#live-state-sync-sequence)
- [Routes & Screens](#routes--screens)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start & Scripts](#quick-start--scripts)
- [Deployment](#deployment)
- [Demo Boundaries](#demo-boundaries)

---

## Architecture & Data Flow

Khulasa runs **100% client-side** with zero runtime network requests. Synthetic branch records live in `src/data/branches.ts`, while any edits made in the pharmacist demo workspace are persisted locally in `localStorage` (`khulasa:owner-edits:v1`) and merged reactively by `useBranch()` in `src/hooks/useBranch.ts`.

```mermaid
flowchart LR
    subgraph Static["Static Bundle (No Backend)"]
        Data["src/data/branches.ts\n(Hospital & Retail Samples)"]
        I18n["src/i18n/\n(EN & HI Resources)"]
        Theme["src/styles/theme.css\n(Light & Dark Surfaces)"]
    end

    subgraph Browser["Browser Storage & Events"]
        LS[("localStorage\nkhulasa:owner-edits:v1")]
        Evt["Window Custom Events\n(owner-edits-changed /\nactive-sample-changed)"]
    end

    subgraph Hook["Reactive State Layer"]
        Merge["useBranch / useBranches\n(mergeBranchWithEdits)"]
    end

    subgraph Public["Public Visitor Views"]
        Home["Home (/)"]
        Stock["Medicines (/medicines)"]
        Detail["Medicine Detail (/medicines/:id)"]
        Info["About, Contact & Policies"]
    end

    subgraph Owner["Pharmacist Demo Workspace (/owner)"]
        Setup["Setup Form"]
        StockMgr["Stock & CSV Importer"]
        Poster["Printable QR Poster"]
    end

    Data --> Merge
    LS --> Merge
    Evt --> Merge
    I18n --> Public
    I18n --> Owner
    Theme --> Public
    Theme --> Owner

    Merge --> Home
    Merge --> Stock
    Merge --> Detail
    Merge --> Info

    Owner -->|"Save / Import / Reset"| LS
    Owner -->|"Dispatch event"| Evt
```

---

## Workflows

### Public Visitor & Counter QR Flow

Visitors can arrive directly or by scanning a printed counter QR poster. A persistent **Sample data** ribbon appears on every screen, and visitors can switch between the Hospital (`gomti-hospital-pharmacy`) and Retail (`civil-lines-chemist`) sample profiles, toggle English/Hindi, and inspect disclosures or export stock as CSV.

```mermaid
flowchart TD
    Start(["Visitor lands or scans Counter QR"]) --> Ribbon["Sample Data Ribbon\n+ Public Header (EN/HI, Sample Switch)"]
    Ribbon --> Home["Home (/)\nBranch summary, IST hours,\nLicences, Pharmacist, Services"]

    Home -->|"Browse availability"| Stock["Medicines (/medicines)\nSearch, schedule filter (OTC/H/H1/X),\nPTR/PTC/MRP, CSV export"]
    Stock -->|"Select medicine"| Detail["Medicine Detail (/medicines/:id)\nGeneric, brand, manufacturer,\nschedule badge, freshness stamp"]

    Home -->|"View credentials"| About["About (/about)\nWeekly IST hours, drug licences,\nregistered pharmacist card"]
    Home -->|"Enquiry / Grievance"| Contact["Contact (/contact)\nCounter phone, address,\ngrievance officer details"]
    Home -->|"Footer link"| Policies["Policies (/policies)\nDisclaimer, pricing/schedule notes,\nprivacy & PvPI ADR helpline (1800-180-3024)"]
```

### Pharmacist Workspace Flow

Accessible from the footer via **Pharmacist login (demo)** (`/owner`) without a password. All edits stay in the visitor's browser `localStorage` and can be exported, imported, or reset at any time.

```mermaid
flowchart TD
    Owner(["Pharmacist Workspace (/owner)"]) --> Controls["OwnerDataControls\nExport JSON / Import JSON / Reset to Sample"]
    Owner --> Tabs{"Workspace Tabs"}

    Tabs -->|"Setup"| SetupTab["OwnerSetupForm\nEdit name, address, IST hours,\nlicences & pharmacist details"]
    SetupTab --> ValidateSetup["ownerSetupValidation.ts"]
    ValidateSetup --> SaveLocal["Save to localStorage\n(khulasa:owner-edits:v1)"]

    Tabs -->|"Stock"| StockTab["OwnerStockManager"]
    StockTab -->|"Single item"| ItemDialog["OwnerStockItemDialog\nAdd / edit medicine row"]
    StockTab -->|"Bulk upload"| CSVDrop["StockDropZone\n(PapaParse CSV)"]
    CSVDrop --> MapCols["csvMapping.ts\nMap CSV columns"]
    MapCols --> ValidateCSV["csvValidation.ts\nValidate rows & schedules"]
    ValidateCSV --> Preview["StockPreviewTable\nReview & confirm"]
    ItemDialog --> SaveLocal
    Preview --> SaveLocal

    Tabs -->|"Poster"| PosterTab["CounterPoster\nSelect branch & paper size (A4 / A5)"]
    PosterTab --> QR["Generate QR Code (qrcode.react)\n& Print Counter Poster"]
```

### Live State Sync Sequence

```mermaid
sequenceDiagram
    actor Pharmacist
    participant UI as Owner Workspace (/owner)
    participant Store as localStorage (khulasa:owner-edits:v1)
    participant Hook as useBranch() Hook
    participant Public as Public Pages (/, /medicines)

    Pharmacist->>UI: Edit branch details or import stock CSV
    UI->>UI: Validate inputs / CSV rows
    UI->>Store: saveOwnerEdits(slug, edits)
    Store-->>UI: Dispatch "khulasa:owner-edits-changed"
    Hook->>Store: loadOwnerEdits(slug)
    Hook->>Hook: mergeBranchWithEdits(baseBranch, edits)
    Hook-->>Public: Re-render updated disclosures & stock table
```

---

## Routes & Screens

| Route              | Purpose                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| `/`                | Pharmacy overview with sample switcher (Hospital / Retail), IST hours, licences, pharmacist, CTA    |
| `/medicines`       | Searchable & filterable medicine availability table (mobile cards on small viewports) + CSV export  |
| `/medicines/:id`   | Individual medicine detail view with schedule badge (`OTC`, `H`, `H1`, `X`), pricing, and freshness |
| `/about`           | Pharmacy introduction, services, weekly IST opening hours, drug licences, and pharmacist details    |
| `/contact`         | Counter enquiry contact, grievance officer details, and branch address                              |
| `/policies`        | Disclaimer, pricing and schedule notes, privacy, grievance, and PvPI ADR helpline (`1800-180-3024`) |
| `/owner`           | Passwordless demo workspace to edit pharmacy setup, manage/import stock, and print QR posters       |
| `/b/*`, `/console` | Legacy paths that redirect cleanly to `/`                                                           |

---

## Screenshots

| Directory (Desktop, English)                                         | Branch Landing (360px, Hindi)                                                   | Stock Availability (360px, Dark)                                                    |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| ![Khulasa directory desktop view](docs/screenshots/home-desktop.png) | ![Khulasa branch page in Hindi at 360px](docs/screenshots/branch-mobile-hi.png) | ![Khulasa stock page in dark mode at 360px](docs/screenshots/stock-mobile-dark.png) |

---

## Tech Stack

| Layer        | Tools                                                           |
| ------------ | --------------------------------------------------------------- |
| Framework    | React 19, TypeScript (`strict: true`), Vite 8                   |
| Routing      | `react-router-dom` v7 (lazy-loaded route chunks)                |
| Styling & UI | Tailwind CSS v4, shadcn/ui (`radix-ui`), `lucide-react`, Motion |
| Data & CSV   | `@tanstack/react-table` v9, `papaparse`                         |
| i18n         | `i18next`, `react-i18next` (English & Hindi namespaces)         |
| QR Codes     | `qrcode.react` (printable A4/A5 counter posters)                |
| Quality      | Vitest, Testing Library, ESLint, Prettier                       |

---

## Project Structure

```text
src/
├── components/        # Shared UI components (DateStamp, LanguageToggle, PublicHeader/Footer, SearchPalette, ui/)
├── data/              # Synthetic sample branch and stock data (branches.ts)
├── features/
│   ├── owner/         # Owner setup form, stock manager, CSV mapping/validation, JSON transfer, QR poster
│   └── public/        # Branch summary, licence/pharmacist cards, stock table & CSV export
├── hooks/             # Reactive branch state & localStorage merge (useBranch.ts)
├── i18n/              # English and Hindi translation resources (public, owner)
├── layouts/           # Public page layout shell with skip link and loading state
├── lib/               # Freshness, IST hours, validation helpers, and shared TypeScript types
├── pages/
│   ├── owner/         # Pharmacist demo workspace route (OwnerPage.tsx)
│   └── public/        # Home, Stock, MedicineDetail, About, Contact, Policies, NotFound + e2e tests
└── styles/            # Tailwind v4 theme tokens (light and dark ink-paper surfaces)
```

---

## Quick Start & Scripts

```bash
npm install
npm run dev
```

Available scripts:

```bash
npm run dev           # Start Vite development server
npm run build         # Typecheck and build production bundle into dist/
npm run preview       # Preview the production build locally
npm run check         # Run format:check, lint, typecheck, and Vitest suite
npm run test          # Run Vitest unit, component, and e2e tests once
npm run test:watch    # Run Vitest in watch mode
npm run format        # Format codebase with Prettier
```

---

## Deployment

Khulasa builds to a static `dist/` bundle and includes a `vercel.json` configuration documented in [docs/DEPLOY.md](docs/DEPLOY.md):

- **SPA Fallback**: Rewrites all routes to `/index.html` for direct deep-link loading.
- **Demo Indexing Block**: Sends `X-Robots-Tag: noindex, nofollow, noarchive`.
- **Strict CSP & Security Headers**: Enforces `connect-src 'none'`, `form-action 'none'`, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, and `Referrer-Policy: no-referrer`.

---

## Demo Boundaries

- **Frontend demo only**: All branch, licence, pharmacist, and stock records are static synthetic data in `src/data/`. Browser edits are stored only in `localStorage` and are never sent to a server.
- **No commerce or medical claims**: No cart, buy/order buttons, WhatsApp order links, promotional pricing, product photos, or therapeutic/cure claims.
- **No network calls or tracking**: No runtime API requests, cookies, or analytics.
- **Not regulatory approval**: Nothing in this prototype constitutes medical advice, government approval, or a guarantee of regulatory compliance.
