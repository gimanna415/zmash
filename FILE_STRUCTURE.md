# ZMASH — File Structure Documentation

## 1. Production Deployment Package (`zmash-production-deploy.zip`)
Contains **only** runtime files required to serve the 18-page static site:

```text
/
├── index.html                  # Minified homepage
├── 404.html                    # Clean redirect fallback for static hosts
├── pages/                      # 17 minified dedicated HTML pages
│   ├── about.html
│   ├── activity.html
│   ├── cart.html
│   ├── checkout.html
│   ├── contact.html
│   ├── event-detail.html
│   ├── events.html
│   ├── order-confirmation.html
│   ├── orders.html
│   ├── product-detail.html
│   ├── product.html
│   ├── resources.html
│   ├── team-detail.html
│   ├── team.html
│   ├── testimonials.html
│   ├── training-detail.html
│   └── training.html
├── assets/
│   ├── brand/                  # ZMASH shuttlecock vector & raster brand kit
│   │   ├── zmash-logo-dark.svg / .png
│   │   ├── zmash-logo-light.svg / .png
│   │   ├── zmash-logo-mono.svg
│   │   ├── favicon.svg
│   │   ├── favicon-16x16.png
│   │   ├── favicon-32x32.png
│   │   ├── apple-touch-icon.png
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   ├── og-image.png
│   │   └── site.webmanifest
│   ├── css/
│   │   ├── pages.min.css       # Minified subpage & ecommerce styles
│   │   └── style.min.css       # Minified core design tokens & layout
│   ├── images/                 # 6 optimized badminton JPG photographs
│   └── js/
│       ├── core.min.js         # Minified navigation, cart & storage engine
│       ├── data-fallback.min.js# Minified catalog JSON fallback (works on file://)
│       ├── ecommerce.min.js    # Minified shop, checkout & order history logic
│       ├── home.min.js         # Minified homepage interactive widgets
│       └── pages.min.js        # Minified training, events, team & contact views
└── data/                       # 8 structured JSON datasets
    ├── activity.json
    ├── categories.json
    ├── events.json
    ├── products.json
    ├── resources.json
    ├── team.json
    ├── testimonials.json
    └── training.json
```

Excluded from the deployment ZIP: `.env*`, `node_modules/`, `.git/`, `src/`, `granger-source/dev/`, `build*.py`, `*.map`, `*.ts`/`*.tsx`, test scripts, internal docs, chat attachments (`assets/aistudio/`), and unused legacy basketball/tennis images.

## 2. Complete Source Project (`zmash-complete-source.zip`)
Includes all editable files for future development:

```text
/
├── index.html                  # Vite SPA HTML shell
├── package.json / tsconfig.json / vite.config.ts / metadata.json
├── .env.example                # Empty placeholder template (no secrets)
├── README.md / FILE_STRUCTURE.md / SECURITY_AUDIT.md
├── public/brand/               # Logo SVG/PNG kit, favicons, manifest, og-image
├── src/                        # React + TypeScript SPA source
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── assets/images/          # 6 active badminton images only (legacy removed)
│   ├── components/
│   └── data/
└── granger-source/             # Static 18-page site generator & dev sources
    ├── build_multipage.py
    ├── build.py
    ├── data/
    ├── dev/
    ├── assets/
    ├── pages/
    ├── index.html
    └── 404.html
```
