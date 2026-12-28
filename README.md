# ZMASH — Badminton E-Commerce & Sportainment Platform (2026)

This project ships in two clean packages:

1. **`zmash-production-deploy.zip`** — Ready-to-upload **18-page static production website** (plus `404.html` redirect) with minified HTML/CSS/JS, hashed/optimized assets, ZMASH shuttlecock logo suite, favicons, Apple touch icon, and web app manifest. Works with zero backend on **GitHub Pages**, **Netlify**, **Vercel**, or **cPanel `public_html`**.
2. **`zmash-complete-source.zip`** — Complete React + TypeScript + Vite source project and static generator (`granger-source/dev/`, `build_multipage.py`) for future development.

## Deploying `zmash-production-deploy.zip`

### GitHub Pages
1. Create a GitHub repository and unzip `zmash-production-deploy.zip` into the root (or `docs/`).
2. Commit and push all files.
3. Open **Settings → Pages → Build and deployment**, select **Deploy from a branch** (`main` / `/(root)`).
4. All internal links use relative paths (`./`, `../`), so subpages, assets, favicons, and refresh work on both root domains and `/repo-name/` subpaths.

### Netlify / Vercel / cPanel
- **Netlify:** Drag and drop the unzipped folder onto Netlify Drop.
- **Vercel:** Upload/deploy as a static site (no build command required).
- **cPanel:** Upload and extract into `public_html/`.

## Developing from `zmash-complete-source.zip`

```bash
npm install
npm run dev      # Local React SPA dev server
npm run lint     # TypeScript type-check (tsc --noEmit)
npm run build    # Hardened production build into dist/ (sourcemap: false)
```

To regenerate the 18-page static site after editing `granger-source/dev/` or `granger-source/data/`:
```bash
python3 -B granger-source/build_multipage.py
```

## Notes on Demo Commerce State
- Cart, demo promo codes (`ZMASH10`, `COURT15`), demo orders, stock deductions, favorites, and event registrations are stored locally in browser `localStorage` with no backend server, database, or live payment gateway.
- Never enter real credit card information in the demo checkout.
