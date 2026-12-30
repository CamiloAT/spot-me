# Spot Me

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat&logo=vite&logoColor=white)](https://vite.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?style=flat&logo=pwa&logoColor=white)](https://vite-pwa-org.netlify.app/)
[![Neon](https://img.shields.io/badge/Neon-Postgres-00E599?style=flat&logo=neon&logoColor=black)](https://neon.tech/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat&logo=vercel&logoColor=white)](https://vercel.com/)

Spot Me is a mobile-first Progressive Web App for tracking personal loans and debtors: record loans and payments, check who still owes you, and keep every account in sync across devices. It signs users in with Google through Neon Auth and stores each user's ledger in Neon Postgres, protected by Row Level Security.

---

## Main Features

* **Dashboard & balances:** Shows the total amount owed to you, the pending count, and each debtor's live balance (loans minus payments) with clear pending, settled, and credit states.
* **Debtors & movements:** Create, edit, and delete debtors; register loans and payments with amount, editable date (past or future), and reason, and browse a monthly chronological history where every transaction can be edited or removed.
* **Cloud sync per account:** Every signed-in Google account gets its own ledger in `public.debtors`, synchronized automatically when the app regains focus or reconnects; legacy `localStorage` data is migrated once to the cloud.
* **Search & filters:** Quick search by name (accent- and case-insensitive), phone, or note, plus filters for all, pending, settled, and in-favor accounts.
* **Avatars & quick actions:** Debtors can use initials or one of ten built-in illustrations, and a floating action button on Home lets you add a debtor or register a loan/payment from anywhere.
* **Installable PWA:** Includes a web manifest, generated icons, Workbox service worker with precaching, an install prompt, and offline app shell; the live ledger itself requires a connection to Neon.
* **Clean notebook UI:** Mobile-first pure CSS with a light/dark theme toggle, skeleton loading states, Spanish date picker, local typography (Bebas Neue + Nunito), accessible modals, and a desktop layout from `960px`.

---

## Pages & Views

| View | Description |
| --- | --- |
| **Login** (`/`) | Google-only sign-in screen with session checking and a setup notice when Neon environment variables are missing. |
| **Home / Dashboard** (`/`) | Total balance card, debtor list with individual balances, search, filters, quick actions, install banner, theme toggle, and account menu. |
| **Debtor Detail** (`/debtor/:id`) | Debtor header with editable profile, balance summary, loan/payment actions, chronological transaction history, and delete option. |
| **Not Found** (`*`) | Friendly 404 view with a link back to the dashboard (also shown for private routes when signed out). |

---

## Execution and Development Guide

### Prerequisites

* **Node.js** 22.12+ and npm 10+
* A **Neon** project with a branch that has **Managed Better Auth (Neon Auth)** and the **Data API** enabled (AWS regions only; incompatible with IP Allow and Private Networking)
* A **Google OAuth** client for production (Neon's shared development keys work for local testing)

### 1. Clone the repository

```bash
git clone https://github.com/CamiloAT/spot-me.git
cd spot-me
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create your local env file from the template:

```bash
cp .env.example .env.local
# PowerShell: Copy-Item .env.example .env.local
```

Fill in the values from your Neon branch:

```env
VITE_NEON_AUTH_URL=https://ep-xxxx.neonauth.<region>.aws.neon.tech/neondb/auth
VITE_NEON_DATA_API_URL=https://ep-xxxx.apirest.<region>.aws.neon.tech/neondb/rest/v1
```

> **Note:** `VITE_NEON_AUTH_URL` is the **Auth Base URL** (Neon Console → Auth → Project Info). `VITE_NEON_DATA_API_URL` is the **API URL** (Postgres database → Data API → API). If you omit the second one and the Auth URL uses the standard `*.neonauth.*/.../auth` format, the app derives it automatically. Never put private secrets (`NEON_API_KEY`, Google Client Secret) in `VITE_*` variables.

### 4. Prepare Neon (auth, Data API, and table)

1. In [Neon Console](https://console.neon.tech), open your project and select the branch you will use.
2. Enable **Auth (Managed Better Auth)** if it is not enabled yet, copy the **Auth Base URL**, and turn off **Email & Password** so Google is the only sign-in method.
3. Go to **Postgres database → Data API**, check **Use Neon Auth** and **Grant public schema access**, and click **Enable Data API**.
4. Open **SQL Editor** on the same branch and run the full contents of [`src/database/neon-schema.sql`](src/database/neon-schema.sql). It creates `public.debtors` (transactions stored as `jsonb`), an index, the `manage_own_debtors` RLS policy (`auth.user_id() = user_id`), and grants for the `authenticated` role.
5. Return to **Postgres database → Data API** and click **Refresh schema cache**.
6. In **Auth → Configuration → Domains**, add every origin that will run the app (for example `http://localhost:5173` and your production URL) with protocol and no trailing slash.

> **Note:** Each branch has its own users, Auth URL, Data API URL, and database. If you switch branches, repeat these steps and update both environment variables. Google's shared Neon keys are for development only; for production, create your own Google OAuth Web client with redirect URI `{VITE_NEON_AUTH_URL}/callback/google` and configure it in **Auth → OAuth providers**.

### 5. Run locally

```bash
npm run dev
```

Open `http://localhost:5173`, click **Continuar con Google**, and sign in with your Google account. Changes are saved to Neon immediately and appear on any other device signed in with the same account.

### 6. Build and test the PWA

```bash
npm run build
npm run preview
```

Open `http://localhost:4173` and check DevTools → **Application** for the manifest, service worker, and precache. The service worker is only generated in production builds.

> **Note:** Installing the PWA requires HTTPS (or `localhost`). On iOS use **Safari → Share → Add to Home Screen**. The automatic install banner only appears in browsers that support `beforeinstallprompt` (Chrome/Edge on Android and desktop).

### 7. Deploy to Vercel

1. Import the repository at [vercel.com/new](https://vercel.com/new); Vercel detects Vite (`npm run build`, output `dist`). `vercel.json` already adds SPA rewrites for `/debtor/:id` and a no-cache header for `sw.js`.
2. Add `VITE_NEON_AUTH_URL` and `VITE_NEON_DATA_API_URL` in **Project Settings → Environment Variables** for Production (and Preview if needed), then deploy or redeploy.
3. Add the Vercel domain (`https://your-project.vercel.app`) to **Auth → Configuration → Domains** in Neon, and optionally to **Data API → Settings → Advanced settings → CORS allowed origins**.
4. For production Google login, register `{VITE_NEON_AUTH_URL}/callback/google` as an authorized redirect URI and `https://your-project.vercel.app` as an authorized JavaScript origin in Google Cloud Console, then replace the shared Google keys in Neon with your own Client ID and Secret.

### Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with HMR |
| `npm run build` | Build for production and generate the PWA service worker |
| `npm run preview` | Serve the production build locally to test the PWA |

---

## Project Structure

```text
spot-me/
├─ public/
│  ├─ favicon.ico                        ← Multi-size favicon
│  └─ icons/                             ← PWA icons (192, 512, maskable, apple-touch)
├─ src/
│  ├─ assets/images/                     ← logo.png and 10 profile illustrations (.webp)
│  ├─ auth/
│  │  ├─ authClient.js                   ← @neon/neon-js client (Auth + Data API URLs)
│  │  └─ AuthProvider.jsx                ← Session, Google sign-in and sign-out
│  ├─ components/                        ← Reusable UI (forms, modals, avatars, skeletons, icons…)
│  ├─ data/
│  │  └─ debtorApi.js                    ← CRUD for public.debtors via Neon Data API
│  ├─ database/
│  │  └─ neon-schema.sql                 ← Table, index, RLS policy and grants
│  ├─ hooks/
│  │  └─ useDebtors.js                   ← Cloud state, sync, migration and balances
│  ├─ pages/
│  │  ├─ Home/                           ← Dashboard: total, search, filters, quick actions
│  │  ├─ DebtorDetail/                   ← Balance, transaction history, edit/delete
│  │  ├─ Login/                          ← Google sign-in screen
│  │  └─ NotFound/                       ← 404 view
│  ├─ styles/                            ← CSS reset, design tokens, light/dark themes
│  ├─ theme/ThemeProvider.jsx            ← Persistent theme provider
│  ├─ utils/                             ← Dates, money, debtor normalization, avatars, IDs
│  ├─ App.jsx                            ← Auth gate, routes and data wiring
│  ├─ config.js                          ← App name, tagline, currency and locale
│  └─ main.jsx                           ← Entry point, fonts, providers, service worker
├─ .env.example                          ← Template for Neon environment variables
├─ index.html                            ← HTML shell, theme bootstrap, favicon/meta tags
├─ vite.config.js                        ← Vite + vite-plugin-pwa manifest and Workbox config
├─ vercel.json                           ← SPA rewrites and service worker cache headers
├─ package.json                          ← Dependencies, scripts and Node version
└─ README.md
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, JavaScript (ES modules), Vite 8 |
| Routing | React Router DOM 7 (`/` and `/debtor/:id`, legacy redirects) |
| Styling | Pure CSS with custom properties, mobile-first, light/dark themes |
| State & data | Custom `useDebtors` hook, `@neon/neon-js` (`BetterAuthReactAdapter` + Data API) |
| Authentication | Neon Auth (Managed Better Auth) with Google OAuth 2.0 |
| Database | Neon Postgres (`public.debtors`, JSONB transactions, Row Level Security) |
| PWA | `vite-plugin-pwa` 2 + Workbox 7 (manifest, service worker, precache) |
| UI helpers | `react-day-picker` 10 + `date-fns` 4 (Spanish date picker), `react-loading-skeleton` |
| Fonts | `@fontsource/bebas-neue`, `@fontsource/nunito` (bundled locally) |
| Dev tooling | `@vitejs/plugin-react`, npm, Node 22.12+ |
| Deployment | Vercel (SPA rewrites, env vars, HTTPS) |

---

## Authors

| Name | Role | GitHub |
| --- | --- | --- |
| **Camilo Andres Arias Tenjo** | Full-Stack Development · UI/UX Design · Database & Deployment | [@CamiloAT](https://github.com/CamiloAT) |

*Personal loan management PWA deployment.*
