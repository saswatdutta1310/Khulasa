# Deploying Khulasa (Static Hosting on Vercel)

Khulasa is a frontend-only static React + Vite application. There is no backend, database, or runtime API.

## Build Output

```bash
npm ci
npm run build
```

This produces the static bundle in `dist/`.

## Vercel Configuration (`vercel.json`)

[vercel.json](../vercel.json) configures:

1. **SPA Route Fallback (`rewrites`)**: Rewrites all paths (`/(.*)`) to `/index.html` so QR-scanned deep links (such as `/b/:slug`, `/b/:slug/stock`, `/b/:slug/proof`, and `/b/:slug/report`) load directly without a `404`.
2. **Demo `noindex` Rule**: Sends `X-Robots-Tag: noindex, nofollow, noarchive` on all responses so search engines do not index the demonstration site.
3. **Security Headers**:
   - `Content-Security-Policy`: Restricts scripts, styles, images, and fonts to `'self'` (with `'unsafe-inline'` for styles and `data:` for inline QR/assets), sets `connect-src 'none'` to block runtime network requests, `form-action 'none'`, and `frame-ancestors 'none'`.
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: no-referrer`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains`

## Deploying to Vercel

### Option A: Vercel Git Integration

1. Import the repository in Vercel.
2. Set **Framework Preset** to `Vite` (Build Command: `npm run build`, Output Directory: `dist`).
3. Deploy from `main`. Vercel automatically applies `vercel.json`.

### Option B: Vercel CLI

```bash
npx vercel --prod
```

## Post-Deploy Verification

1. Open a deep link directly (e.g., `/b/gomti-hospital-pharmacy/stock` or `/b/gomti-hospital-pharmacy/report`) and confirm it returns HTTP `200` and renders without console or CSP errors.
2. Inspect response headers (`curl -I https://<your-domain>/b/gomti-hospital-pharmacy`) to confirm `X-Robots-Tag: noindex, nofollow, noarchive` and the security headers are present.
