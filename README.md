# Khulasa

> **Frontend demo only** — Khulasa uses synthetic sample data for demonstration purposes. There is no backend, API, database, or user login. This site is not medical advice, is not government-approved, and does not guarantee regulatory compliance.

## What it is

Khulasa is a bilingual (English and Hindi) pharmacy disclosure register prototype for Uttar Pradesh. It demonstrates how a pharmacy branch can publish clear, verifiable counter disclosures on a mobile-friendly web page:

- **Branch landing page (`/b/:slug`)**: Pharmacy name, address, open/closed hours (IST), disclosed licence numbers, registered pharmacist details, counter enquiry contact, and an optional browser `speechSynthesis` **Listen** control (local voices only).
- **Stock availability (`/b/:slug/stock` & `/b/:slug/stock/:medicineId`)**: Searchable and filterable medicine availability table (with mobile cards at narrow viewports), individual medicine detail view, prescription schedule badges (`OTC`, `H`, `H1`, `X`), hospital PTR/PTC/MRP columns where applicable, and CSV export.
- **Licence, pharmacist, about & contact (`/b/:slug/licence`, `/b/:slug/pharmacist`, `/b/:slug/about`, `/b/:slug/contact`)**: Dedicated counter disclosure views for regulatory licences, on-duty pharmacist registration, branch overview, and enquiry/grievance contact details.
- **Proof & counter check (`/b/:slug/proof`, `/b/:slug/check`)**: Full licence register with last-confirmed date stamp and a guided three-step verification check with prefilled grievance message copy.
- **Policies (`/policies`)**: Plain-language disclosure, pricing, schedule, privacy, grievance, and PvPI ADR helpline (`1800-180-3024`) notes.
- **Owner & ADR demo tools**: Sample stock CSV diff console (`/console`), printable QR counter poster (`/b/:slug/poster`), inspection record (`/b/:slug/inspection`), update timeline (`/b/:slug/updates`), and ADR report builder (`/b/:slug/report`).

## Screenshots

| Directory (Desktop, English)                                         | Branch Landing (360px, Hindi)                                                   | Stock Availability (360px, Dark)                                                    |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| ![Khulasa directory desktop view](docs/screenshots/home-desktop.png) | ![Khulasa branch page in Hindi at 360px](docs/screenshots/branch-mobile-hi.png) | ![Khulasa stock page in dark mode at 360px](docs/screenshots/stock-mobile-dark.png) |

## Quick start

```bash
npm install
npm run dev
```

Other useful scripts:

```bash
npm run build      # Typecheck and build production bundle
npm run check      # Format check, ESLint, TypeScript, and Vitest suite
npm run test       # Run Vitest unit and component tests
```

## Structure

```text
src/
├── components/        # Shared UI components (DateStamp, LanguageToggle, PublicHeader/Footer, UI primitives)
├── data/              # Synthetic sample branch and stock data
├── features/
│   ├── adr/           # Adverse drug reaction report builder
│   ├── owner/         # Owner console, CSV diff, poster, inspection, and update timeline
│   └── public/        # Branch summary, listen button, licence/pharmacist cards, stock table
├── i18n/              # English and Hindi translation resources (public, owner)
├── layouts/           # Public page layout shell with skip link and loading state
├── lib/               # Freshness, IST hours, validation helpers, and shared types
├── pages/             # Route-level pages for public, owner, and ADR views
└── styles/            # Tailwind v4 theme tokens (light and dark ink-paper surfaces)
```

## Limits

- **Frontend demo only**: All branch, licence, pharmacist, and stock records are static synthetic data in `src/data/`. Changes made in browser tools are not persisted to a server.
- **No commerce or medical claims**: No cart, ordering, promotional pricing, product photos, or therapeutic claims.
- **No network calls or tracking**: No runtime API requests, cookies, or analytics.
- **Browser speech synthesis**: The Listen button relies on `window.speechSynthesis` with `localService === true` voices matching the selected language; the button is hidden when no suitable local voice is available.
