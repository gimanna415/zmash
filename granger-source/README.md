# ZMASH — Frontend-Only Badminton E-Commerce Website

A complete, responsive, **18-page HTML5 + CSS3 + Vanilla JavaScript** badminton e-commerce website with **no login system, no admin dashboard, no backend, no database, and no external configuration required**. Ready for instant deployment to **GitHub Pages, Netlify, and Cloudflare Pages**.

## Pages Included (18 Pages)

- `index.html` — Landing page with hero, featured training programs, product showcase carousel, activity tracking preview, events, team, about, player reviews, and footer
- `pages/product.html` — Full badminton product catalog with search, category filter, price filter, sorting, pagination, and add-to-cart
- `pages/product-detail.html` — Product specifications, SKU, variant selector (grip/tension, speed, size, color), stock badge, quantity picker, and related products
- `pages/cart.html` — Shopping cart with variant display, stock-safe quantity controls, demo promo codes (`ZMASH10` = 10% off, `COURT15` = $15 off $100+), item removal, and automatic subtotal/discount/shipping totals
- `pages/checkout.html` — Local demo checkout form (name, email, phone, shipping address, notes), shipping method selection, preferred payment note, validation, and optional browser autofill saving
- `pages/order-confirmation.html` — Order confirmation receipt with unique order ID, discount breakdown, and print view
- `pages/orders.html` — Local browser order history with search, demo status badges, cancel action, and printable receipt links
- `pages/training.html` & `pages/training-detail.html` — Training programs & local demo enrollment
- `pages/events.html` & `pages/event-detail.html` — Tournaments, camps & local registration
- `pages/team.html` & `pages/team-detail.html` — Coaching team profiles
- `pages/activity.html` — Rally activity tracking insights
- `pages/about.html` — Brand story, mission, vision, and philosophy
- `pages/testimonials.html` — Player reviews
- `pages/resources.html` — Recovery & equipment guides plus locally saved favorites
- `pages/contact.html` — Support contact page & local inquiry form

## Data & Browser Storage

All catalog data ships in local JSON files inside `data/` (`products.json`, `categories.json`, `training.json`, `events.json`, `team.json`, `testimonials.json`, `activity.json`, `resources.json`). Dynamic storefront state is stored exclusively in your browser's `localStorage`:

| Key | Purpose |
| --- | --- |
| `granger_cart` | Shopping cart items, selected variants, and quantities |
| `granger_promo_code` | Active demo promo code (`ZMASH10` or `COURT15`) |
| `granger_customer` | Optional saved checkout name, email, phone & shipping address |
| `granger_orders` | Local browser demo order records and printable receipts |
| `granger_products_store` | Local stock deductions after checkout |
| `granger_favorites` | Saved favorites and bookmarks |
| `granger_registrations` | Local training, event, and contact form submissions |

> **Important:** There is no backend server, payment gateway, authentication, or database. All orders are strictly local browser demo records and no real payment is processed or charged.

## Run Locally

Open a terminal inside this folder and run any static HTTP server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to GitHub Pages

1. Push the contents of this folder to a GitHub repository (make sure `index.html`, `pages/`, `assets/`, and `data/` are at the repository root).
2. In GitHub, go to **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.
4. Your live site will be available at `https://<your-username>.github.io/<repo-name>/` within a minute.

## Project Structure

- `index.html` & `pages/*.html` — Production minified HTML pages
- `assets/css/` — Production minified stylesheets
- `assets/js/` — Production minified JavaScript (`data-fallback.min.js`, `core.min.js`, `home.min.js`, `ecommerce.min.js`, `pages.min.js`)
- `assets/images/` — Local bundled badminton photography
- `data/*.json` — Local JSON catalog and content files
- `dev/` — Readable unminified source HTML/CSS/JS
- `build.py` & `build_multipage.py` — Zero-dependency Python rebuild scripts
