# MODAVÉ — B2C Fashion E-Commerce Platform

> **Wear Your Style. Define Your Identity.**

MODAVÉ is a modern B2C fashion e-commerce web application built for **FREELANTHROPY**, designed to simulate a functional online fashion retail business across curated apparel, footwear, eyewear, fragrance, and accessories.

**Live Demo:** [https://client-hunt04-git-main-s-stream.vercel.app](https://client-hunt04-git-main-s-stream.vercel.app)  
**Repository:** [https://github.com/pandeyavinash4079-beep/CLIENT-HUNT](https://github.com/pandeyavinash4079-beep/CLIENT-HUNT)

---

## 1. Project Overview

MODAVÉ provides an end-to-end online shopping experience with clean editorial UI and real business logic across five core modules:
- **Customer Authentication & Profile Management:** Registration, login, logout, password strength validation, salted password hashing (`bcryptjs`), profile & address editing, and password updates.
- **Dynamic Product Catalogue & Filtering:** 16 fashion and lifestyle styles across **Shirts & Overshirts**, **Jackets & Polos**, **Jeans & Bottomwear**, and **Footwear & Accessories**, with live keyword search, category tabs, size filtering, in-stock toggle, and sorting.
- **Product Details & Variant Selection:** Individual product pages with colour swatches, connected size matrix, SKU visibility, live variant stock checking, PIN delivery estimator, and invalid/out-of-stock selection prevention.
- **Shopping Cart Management:** Persistent bag drawer + dedicated `/cart` page, one-click `+` Quick-Add size modal, stock-capped quantity updates, free-shipping progress (`₹1,999` threshold), and promo code redemption (`MODAVE20` for 20% off orders `₹1,500+`, `STYLE10` for 10% off orders `₹999+`).
- **Checkout, Order Confirmation & History:** Shipping & 6-digit PIN validation, UPI/Card/COD selection, atomic stock verification/decrement, printable order receipts (`MDV-YYYYMMDD-XXXX`), and customer order history.

---

## 2. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, React Router v7, Tailwind CSS v4, Lucide React |
| **Backend API** | Node.js, Express 4, CORS, Cookie-Parser *(also Vercel Serverless-ready via `api/index.js`)* |
| **Database** | SQLite (`sql.js`) with explicit relational `schema.sql` & automated seeding |
| **Authentication & Security** | `bcryptjs` password hashing & JWT (`jsonwebtoken`) HTTP-only cookies |
| **Testing** | Node.js built-in test runner (`node --test`) |

---

## 3. Prerequisites

- **Node.js** `v18.18+` (recommended `v20+` / `v22+` / `v24+`)
- **npm** `v9+`
- **Git**

---

## 4. Installation Instructions

Clone the repository and install dependencies:

```bash
git clone https://github.com/pandeyavinash4079-beep/CLIENT-HUNT.git
cd CLIENT-HUNT
npm install
```

If running the full-stack workspace (root + `backend/` + `frontend/`):

```bash
npm run install:all
```

---

## 5. Environment Configuration

For full-stack backend runs, copy `backend/.env.example` to `backend/.env` (safe defaults apply automatically for local evaluation):

```bash
cp backend/.env.example backend/.env
```

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Express API server port | `5001` |
| `NODE_ENV` | Environment (`development` or `production`) | `development` |
| `JWT_SECRET` | Secret key for signing JWT tokens *(replace in production)* | Dev fallback |
| `FRONTEND_URL` | Allowed CORS origin for the storefront | `http://localhost:5173` |
| `DB_PATH` | SQLite file path relative to `backend/` (uses `/tmp/modave.sqlite` on Vercel) | `./data/modave.sqlite` |

> **Security Note:** Never commit `.env` files, passwords, or API secrets to the repository.

---

## 6. Database Setup

The relational SQLite schema is defined across 8 tables (`users`, `products`, `product_variants`, `promo_codes`, `cart_sessions`, `cart_items`, `orders`, `order_items`) in `backend/src/db/schema.sql`.

- **Automatic Setup:** Starting the backend initializes the schema and seeds 16 products, variant SKUs, promo codes (`MODAVE20`, `STYLE10`), and a demo customer account (`ananya@modave.in` / `Modave@2026`) automatically if empty.
- **Manual Reset / Seed:**
  ```bash
  cd backend
  node src/db/seed.js --reset
  ```

---

## 7. Running the Application

### Frontend Storefront (Standalone / Vite)
```bash
npm install
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### Full-Stack Workspace (API + Storefront)
```bash
npm run dev
```
- **Storefront:** `http://localhost:5173`
- **Backend API:** `http://localhost:5001`

### Production Build
```bash
npm run build
```

### Run Backend Integration Tests
```bash
cd backend
npm test
```

---

## 8. Project Structure

```text
CLIENT-HUNT/
├── index.html                   # Entry HTML template (DM Sans typography)
├── package.json                 # Dependencies & Vite scripts
├── vite.config.js               # Vite + Tailwind v4 + /api proxy config
├── public/images/snitch/        # Local product imagery
└── src/
    ├── App.jsx                  # Router, protected routes, toast & scroll-top controls
    ├── index.css                # Design tokens, animations & print receipt styles
    ├── services/
    │   ├── api.js               # REST API client with automatic static-host fallback
    │   └── staticFallback.js    # Client-side catalog/cart fallback for static CDN deploys
    ├── context/
    │   ├── AuthContext.jsx      # Customer session state & profile actions
    │   └── CartContext.jsx      # Persistent bag state, drawer & promo actions
    ├── components/
    │   ├── Navbar.jsx           # Promo strip, category links, search drawer & bag badge
    │   ├── ProductCard.jsx      # Portrait product card with colour swatches & quick-add
    │   ├── QuickAddModal.jsx    # Instant size & colour selection modal
    │   ├── CartDrawer.jsx       # Slide-in shopping bag drawer
    │   └── Footer.jsx           # Dynamic categories, social handles & legal links
    └── pages/
        ├── HomePage.jsx         # Dynamic hero carousel, category grid & trending tabs
        ├── ShopPage.jsx         # Search, category, size, stock & sort filters
        ├── ProductDetailPage.jsx# Variant selector, stock indicator & PIN delivery check
        ├── CartPage.jsx         # Full bag view, quantity controls & promo codes
        ├── LoginPage.jsx        # Sign in + one-click Demo Customer autofill
        ├── RegisterPage.jsx     # Account registration with password strength checks
        ├── ProfilePage.jsx      # Profile, saved address & password update
        ├── CheckoutPage.jsx     # Shipping validation, payment method & order placement
        ├── OrdersPage.jsx       # Customer order history
        ├── OrderConfirmationPage.jsx # Printable digital order receipt
        ├── ManageCatalogPage.jsx# Dynamic Catalog Studio (/manage)
        ├── TermsPage.jsx        # Terms & Conditions (/terms)
        └── PrivacyPage.jsx      # Privacy Policy (/privacy)
```

---

## 9. Implemented Features

- **Module 1 — Authentication & Profile:** Register, login, logout, password strength rules, `bcryptjs` hashing, editable profile & shipping address, password change, and Demo Customer autofill (`ananya@modave.in` / `Modave@2026`).
- **Module 2 — Product Catalogue & Dynamic Categories:** 16 curated products across 4 dynamic categories, live debounced search, size & availability filters, and sorting (`Featured`, `Biggest Discount`, `Price: Low to High`, `Price: High to Low`, `Newest`), plus `/manage` Catalog Studio for dynamic CRUD & stock updates.
- **Module 3 — Product Details & Variant Selection:** Interactive colour swatches, connected `1px` size matrix, live SKU & stock counts, out-of-stock prevention, PIN code delivery check, and `+/-` detail accordions.
- **Module 4 — Shopping Cart Management:** Slide-in drawer + `/cart` page, one-click `+` Quick-Add modal, stock-capped quantities, guest-to-user cart merge, free-shipping progress bar, and promo validation (`MODAVE20`, `STYLE10`).
- **Module 5 — Checkout & Order Management:** Validated Indian mobile & 6-digit PIN checkout, UPI/Card/COD selection, atomic stock decrement, printable receipts, and order history.
- **Brand, Social & Legal Compliance:** Integrated social handles (`@modave.in`, `@modaveofficial`, `@modaveatelier`, `care@modave.in`), `/terms` Terms & Conditions, `/privacy` Privacy Policy, freelance proposal PDF, and brand-consistent marketing poster.

---

## 10. Known Limitations

1. **Simulated Payment Gateway:** UPI and Card selections simulate instant payment confirmation without live external payment gateway keys for competition portability.
2. **Static CDN Fallback:** When deployed as a frontend-only static bundle without the Node/Express backend, catalog, cart, demo auth, and checkout operate via `localStorage` fallback (`src/services/staticFallback.js`); full multi-user SQLite persistence requires running the Node backend (`backend/` or Vercel `api/index.js`).
3. **Static Local Imagery:** Product visuals are bundled locally inside `public/images/snitch/` rather than an external media upload service.
