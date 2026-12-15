# Wood Forger

[![CI](https://github.com/XYIAN/wood-forger/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/XYIAN/wood-forger/actions/workflows/ci.yml)

A small woodshop tracker: wood inventory, a project log with cost and profit, orders and a dashboard.
It runs entirely in the browser; there is no backend and no account.

**Live demo: <https://wood-forger.netlify.app>**

| Inventory                                          | Projects                                      |
| -------------------------------------------------- | --------------------------------------------- |
| ![Inventory table](docs/screenshots/inventory.png) | ![Project log](docs/screenshots/projects.png) |

| Dashboard                                    | Orders                                 |
| -------------------------------------------- | -------------------------------------- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Orders](docs/screenshots/orders.png) |

Screenshots are of a local production build with the sample data, in the dark colour scheme.

## What it does

- **Inventory** (`/inventory`): a table of stock by species, dimensions, quantity, unit cost and
  location. Add, edit and delete items.
- **Projects** (`/projects`): a log of projects with hours, material cost, sold price and profit. Add,
  edit, delete, and mark a project complete with its sold price (profit = sold price - cost).
- **Orders** (`/orders`): a list of orders with status. A pending order can be marked as processed.
- **Dashboard** (`/dashboard`): total stock, inventory value, completed projects, total profit, and
  the most recent projects and orders.

### Your data stays in your browser

Everything you add or change is saved to your browser's `localStorage` (keys
`wood-forger:v1:inventory`, `wood-forger:v1:projects`, `wood-forger:v1:orders`). Nothing is sent to a
server, nothing is shared between browsers or devices, and clearing site data removes it. The app
starts with sample data; **Reset sample data** in the page footer puts it back.

### Not built yet

- Orders cannot be created, viewed in detail or deleted from the UI, and the phone-width menu button
  does not open a menu
  ([#9](https://github.com/XYIAN/wood-forger/issues/9)). The order hook already deducts stock for an
  order's line items, but no screen creates such an order yet.
- The dashboard's "Profit Over Time" chart is a placeholder; `chart.js` and `animejs` are installed
  but not used yet ([#11](https://github.com/XYIAN/wood-forger/issues/11)).
- In the light colour scheme the page background is white, which makes the amber text hard to read
  ([#10](https://github.com/XYIAN/wood-forger/issues/10)).

## Stack

|                                                         | Version                               |
| ------------------------------------------------------- | ------------------------------------- |
| Next.js (App Router, all routes statically prerendered) | 16.5.1                                |
| React / React DOM                                       | 19.3.1                                |
| TypeScript                                              | 6.0                                   |
| PrimeReact (lara-dark-amber theme)                      | 10.9.9                                |
| PrimeIcons / PrimeFlex                                  | 7.0.0 / 4                             |
| Tailwind CSS                                            | 4.1                                   |
| ESLint (flat config, eslint-config-next)                | 10                                    |
| Vitest + Testing Library (jsdom)                        | 5 / 16                                |
| Node.js                                                 | 26 (`.nvmrc`); `engines` allows >= 24 |

PrimeReact and PrimeIcons are pinned to the last MIT-licensed releases on purpose.

## Getting started

```sh
nvm use          # Node 26
npm ci
npm run dev      # http://localhost:3000
```

| Script                        | What it runs                                 |
| ----------------------------- | -------------------------------------------- |
| `npm run dev`                 | Next dev server (Turbopack)                  |
| `npm run build` / `npm start` | production build / serve it                  |
| `npm run lint`                | `eslint .`                                   |
| `npm run typecheck`           | `tsc --noEmit`                               |
| `npm test`                    | Vitest, once (`npm run test:watch` to watch) |

CI (GitHub Actions) runs lint, typecheck, tests and build on every push and pull request.

## Project layout

```
src/app/            routes: /, /inventory, /projects, /dashboard, /orders
src/components/     page sections, the two dialogs, header and footer
src/hooks/          useInventory, useProjects, useOrders (+ sample data, tests)
src/lib/            persistentStore (localStorage-backed store), reset, PrimeReact provider
src/types/          data model
```

The three hooks read from one shared store per list through `useSyncExternalStore`. The server
snapshot is always the sample data, so the prerendered HTML and the first client render match and
stored data is applied after hydration.

## Deployment

The live demo is a Netlify site that builds the `main` branch (`netlify.toml` pins Node 26).

## License

[MIT](LICENSE)
