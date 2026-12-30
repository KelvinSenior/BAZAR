# BAZAR

Order from kitchens near you, or design the dish yourself and have a kitchen cook it. One React app covers all three sides of a delivery: customer, kitchen and rider.

It is frontend only. Data lives in the browser, the kitchens are invented and no money moves.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type check, then production build in dist/
npm test           # unit tests: pricing, opening hours, recipes, order rules
npm run e2e        # browser tests in your installed Chrome; needs `npm run dev` running
```

Node 22 or newer.

## See the whole delivery

1. Open `/work/kitchen`, choose Night Rice (open 24 hours) and switch on **I am on shift**.
2. Open `/work/rider` in a second tab and go online.
3. Open `/` in a third tab and order from Night Rice. The order rings in the kitchen, then reaches the rider, and the customer page follows along.

If nobody is on shift or online, a demo autopilot plays those roles and finishes an order in about two minutes.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/config/market.ts` | City, currency, fees, delivery radius, areas, payment methods |
| `src/data/` | Kitchens and menus, ingredients, Studio formats, options, weekly briefs |
| `src/art/` | The renderer that draws every dish from its ingredients. No image files |
| `src/lib/` | Pricing, opening hours, recipe rules, order state machine. Pure functions, unit tested |
| `src/services/api.ts` | The contract between the interface and a backend |
| `src/services/mock/` | The browser-only implementation of that contract |
| `src/pages/`, `src/components/` | Screens and shared interface |
| `e2e/` | Browser tests, and `art.html`, a contact sheet of every drawing |
| `legacy/` | The original prototype, kept as it was |

Built with React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Zustand, dnd-kit, Motion, Radix and Leaflet.

## Going live

Write an HTTP version of `BazarApi` (`src/services/api.ts`) and change the one line in `src/services/index.ts`. The screens do not need to change. Before real customers use it you also need:

- **Server-side rules.** Reuse `src/lib/pricing.ts` and `src/lib/orders.ts` on the server. The mock already works out prices again when an order is placed; a real server must too.
- **Sign-in and roles.** The kitchen and rider consoles are open to anyone in this demo. The delivery PIN must only be sent to the customer.
- **Payments.** A provider that covers mobile money and cards. Checkout currently waits two seconds and approves.
- **Live updates.** Back `subscribe()` with a WebSocket or server-sent events.
- **Maps.** A paid tile provider, real road routes (`sketchRoute` in `src/lib/geo.ts` draws a curve) and rider GPS.
- **Real content.** Kitchens, prices, and nutrition and allergen data confirmed by each kitchen. The current figures are estimates.
