# ZMASH — Deployment Security Audit & Source Protection Summary

## 1. Secrets & Sensitive File Audit
- **API Keys / Credentials Scan:** Scanned `src/`, `granger-source/`, and `index.html` for `AIza`, `sk-`, `ghp_`, `AKIA`, `Bearer `, passwords, secrets, and API key literals — **0 findings**.
- **Environment Files:** No `.env` file or secret values are bundled in either ZIP (only empty `.env.example` template exists in the source ZIP).
- **Console / Debug Statements:** Scanned `src/` and `granger-source/dev/` for `console.log`/`debug`/`info`/`warn` and `debugger` — **0 findings**. Vite & esbuild builds also explicitly enforce `drop: ['console', 'debugger']`.
- **Excluded Artifacts from Production Deploy ZIP:**
  - `node_modules/`, `.git/`, `.env*`, test scripts, and temporary caches.
  - Original TypeScript/React source (`src/`, `*.ts`, `*.tsx`) and unminified static dev files (`granger-source/dev/`, `build*.py`).
  - All source maps (`sourcemap: false`, zero `.map` files).
  - Internal documentation (`README.md`, `FILE_STRUCTURE.md`, `SECURITY_AUDIT.md`).
  - Unused user chat attachments (`public/assets/aistudio/`).
  - 6 unused legacy basketball/tennis JPG images (deleted from `src/assets/images/`).

## 2. Source Code Protection Implemented
- **Production Minification & Comment Stripping:** All HTML, CSS, and JavaScript assets in both React `dist/` and the 18-page static deployment package are minified with comments stripped (`legalComments: 'none'`).
- **Hashed Output Filenames (React SPA):** `vite.config.ts` emits hashed asset/chunk names (`assets/[hash].js`, `assets/[hash].css`) without exposing module paths or component filenames.
- **No Source Maps:** `build.sourcemap` is disabled (`false`), preventing browsers from reconstructing original TypeScript/JSX files.
- **Minimal Production HTML Shell (`Ctrl+U`):** Both `dist/index.html` and all 18 static HTML pages serve concise, single-line minified HTML containing only public SEO/icon metadata and deferred minified script references.

## 3. Honest Limitations (Client-Side Static Web Apps)
A static frontend website executes directly inside the visitor's browser. Because browsers must download and parse HTML, CSS, and JavaScript in order to render the site:
- It is **technically impossible** to make frontend source code, images, or JSON product data completely impossible to inspect, view via DevTools, or copy.
- Minification, bundling, hashed filenames, stripping comments, disabling source maps, and excluding dev/config files raise the effort required for casual inspection while keeping performance fast, SEO clean, and rendering bug-free.
- Any real future secrets (payment gateway keys, database credentials, admin authentication) must live strictly on a server-side backend, never inside static frontend assets.
