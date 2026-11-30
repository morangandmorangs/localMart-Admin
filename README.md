# Local Mart Admin

The admin web app for Local Mart. It calls localMart-BE's admin API directly. Built with Vite, React 19 and TypeScript, using Redux Toolkit (RTK Query) for server data, React Router 7 (`react-router-dom`) for pages, Tailwind CSS 4 with shadcn/ui (base-nova style on Base UI), and lucide-react icons.

## Run it

```bash
npm install
npm run dev      # http://localhost:5174
npm run build    # tsc -b && vite build -> dist/
npm run lint     # oxlint
```

From the workspace root, `npm run dev` (or `npm run dev:web`) starts it together with the gateway and localMart-BE.

In dev, Vite proxies `/api` to the Nginx gateway on `http://localhost:8000`, which sends these paths to localMart-BE. The gateway and localMart-BE must be running. The port is pinned to 5174 because localMart-BE's CORS allowlist (`src/config/allowOrigins.ts`) names that origin. Set `VITE_API_URL` to call another API base; the default is `/api` on the same origin.

Sign in with a localMart-BE admin account. `npm run db:seed` in localMart-BE creates them from its `SEED_*` variables.

Routes are client-side (`/login`, `/`, and so on), so whatever serves `dist/` in production must answer unknown paths with `index.html`.

## Theme

One dark theme in deep green and lime, from the login and dashboard mockups, set as CSS variables in `src/index.css` (`:root`), with `class="dark"` on `<html>` so shadcn's dark styles apply:

- Page background `#061011`, text `#F2F5F4`; cards `#0E2218`, outlined in `#264436` (`card-border`).
- Lime `#8CEF5A` (`primary`): main actions, the brand, chart highlights. Buttons on it use dark text (`#04170F`).
- Sidebar `#021514`, its active item `#285326` (`sidebar-accent`).
- Muted text, links (`text-link`) and the error colour are light tints that stay readable on the dark green (at least 4.5:1).
- Charts use `chart-1` to `chart-5` (lime, green, dark green, teal, grey).

The login page adds a few greener shades of its own (`.login-theme`). Its **Remember me** box, when unticked, ends the session when the browser closes (`src/lib/session.ts`, checked in `endForgottenSession` before the app renders).

Use these tokens (`bg-card`, `text-muted-foreground`, …), not raw colours. The exception is order and approval status tints (amber, sky, violet), which name their state in words too.

## Layout

| Path | What |
| --- | --- |
| `src/api/base-api.ts` | The one RTK Query API (`adminApi`). It adds the bearer token, turns localMart-BE's error envelope into an `ApiError`, and signs out on a 401 |
| `src/api/*-api.ts` | Endpoints per feature, added with `adminApi.injectEndpoints`. Unwrap the `{ success, data }` envelope in `transformResponse` |
| `src/store/` | The store, the auth slice (token, kept in `localStorage` under `lm-admin-token`), and typed `useAppDispatch` / `useAppSelector` |
| `src/router.tsx` | Every route. Signed-in screens go under `RequireAuth` (which sends a visitor without a token to `/login` and back afterwards) and `AdminLayout` |
| `src/components/AdminLayout.tsx` | The sidebar (`NAV_SECTIONS`: links and collapsible groups, only pages that exist), the header (the welcome on the dashboard, the page name elsewhere) and the account menu with sign-out |
| Dashboard | `DashboardPage` (headline counts) plus `PeakHoursCard`, `PlatformOverviewCard`, `AppDownloadsCard` (placeholder numbers, marked Mock), `PendingApprovalsCard`, `RecentOrdersCard` (`GET /api/orders`) and `CatalogueCard`. Order totals, GMV, sales trends and category sales have no backend source yet, so they are not shown |
| `src/pages/` | Screens, one per sidebar entry (`DashboardPage`, `AddProductPage`, `ProductsPage`, `BannersPage`, `ApprovalsPage`, `PartnersPage` for merchants, drivers and farmers, `CultivationPage`), plus `BannerFormPage` (`/banners/new` and `/banners/:bannerId`), `LoginPage` and `NotFoundPage` |
| Banners | `BannersPage` lists them; `BannerFestivalsPage` (`/banners/festivals`) is the gallery of ready-made festival banners, coming up first, and **Use** opens `/banners/new?festival=<key>` filled in from one. `BannerFormPage`'s **Write with Claude** box sends the request and the form to `POST /api/banners/generate` and fills the form with the draft (Undo in the toast); nothing is saved until **Save**. It needs `ANTHROPIC_API_KEY` on localMart-BE |
| `src/lib/banner-design.ts`, `src/components/BannerPreview.tsx` | Designed banners (no picture): the themes' colours and each art's icons, mirrored from the customer app so the preview and list thumbnails match the phone. Change them together with CustomerApp's `bannerThemes` and `banner-art.tsx` |
| `src/components/ui/` | shadcn components. Add more with `npx shadcn@latest add <name>` |
