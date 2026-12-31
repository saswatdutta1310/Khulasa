# Khulasa

> **Frontend demo only** — Khulasa uses synthetic sample data for demonstration purposes. There is no backend, API, database, or user login. This site is not medical advice, is not government-approved, and does not guarantee regulatory compliance.

## What it is

Khulasa is a bilingual (English and Hindi) pharmacy website prototype for Uttar Pradesh with a public visitor view and a pharmacist demo workspace:

- **Home (`/`)**: Pharmacy overview with a switch between the retail and hospital samples, opening hours (IST), disclosed drug licence numbers and holder, registered pharmacist details with photo, services, and counter enquiry contact.
- **Medicines (`/medicines` & `/medicines/:id`)**: Searchable and filterable medicine availability table (with mobile cards at narrow viewports), individual medicine detail view, prescription schedule badges (`OTC`, `H`, `H1`, `X`), hospital manufacturer, brand, generic, PTR, PTC, and MRP columns where applicable, last updated date, and CSV export.
- **About (`/about`)**: Pharmacy introduction, services, weekly opening hours (IST), drug licence details, and registered pharmacist details.
- **Contact (`/contact`)**: Counter enquiry contact, grievance officer details, and branch address.
- **Policies (`/policies`)**: Disclaimer, pricing and schedule notes, privacy, grievance, and PvPI ADR helpline (`1800-180-3024`) on one page linked from the footer.
- **Pharmacist workspace (`/owner`)**: Linked from the footer via **Pharmacist login (demo)** without a password to edit pharmacy details, manage medicines, upload stock CSVs, and generate a printable QR counter poster. Legacy `/b/*` and `/console` paths redirect to `/`.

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
│   ├── owner/         # Owner workspace, pharmacy setup, stock CSV upload, and QR poster
│   └── public/        # Branch summary, licence/pharmacist cards, and medicine stock table
├── i18n/              # English and Hindi translation resources (public, owner)
├── layouts/           # Public page layout shell with skip link and loading state
├── lib/               # Freshness, IST hours, validation helpers, and shared types
├── pages/             # Route-level pages for public and owner views
└── styles/            # Tailwind v4 theme tokens (light and dark ink-paper surfaces)
```

## Limits

- **Frontend demo only**: All branch, licence, pharmacist, and stock records are static synthetic data in `src/data/`. Changes made in browser tools are not persisted to a server.
- **No commerce or medical claims**: No cart, ordering, promotional pricing, product photos, or therapeutic claims.
- **No network calls or tracking**: No runtime API requests, cookies, or analytics.
