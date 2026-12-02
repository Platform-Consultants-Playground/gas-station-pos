# Likes Station POS Architecture

## Runtime structure

```mermaid
flowchart TD
    HTML["index.html"] --> Main["src/main.jsx<br/>React root + global styles"]
    Main --> App["src/App.jsx<br/>active view + completed sales"]
    App --> TopBar["TopBar.jsx<br/>view navigation + register identity"]
    App --> Store["StoreCheckout.jsx<br/>catalog, search, scanner, age gate, cart"]
    App --> Fuel["FuelCheckout.jsx<br/>pump, grade, prepay, tender"]
    Store --> Cart["CartPanel.jsx<br/>totals, tender"]
    Cart --> Receipt["ReceiptModal.jsx<br/>shared printable receipt"]
    Fuel --> Receipt
    Store --> Data["data.js<br/>products, categories, fuel grades"]
    Cart --> Pricing["pricing.js<br/>promotions, tax, totals"]
    Cart --> Data
    Fuel --> Data
    Store --> StoreState[("Local store-view state<br/>cart, search, scanner, age check")]
    Cart --> CartState[("Local checkout state<br/>tax, promotions, tender, receipt")]
    Fuel --> FuelState[("Local fuel-view state<br/>pump, grade, amount")]
    Store --> App
    Fuel --> App
```

`App.jsx` owns the selected top-level view, sale count, and last transaction receipt. It keeps both workflow components mounted and toggles their visibility, so switching between Store and Fuel does not discard an in-progress transaction. The store and fuel workflows report completed sales back to `App`. Store checkout passes cart data and callbacks to `CartPanel`; the panel calls the pure pricing functions to calculate discounts, taxable totals, and tax. Fuel checkout prompts for cash or simulated card tender and calculates cash change. Both workflows use `ReceiptModal.jsx` for a consistent printable receipt with promotion and loyalty fields. Canceling or completing the store sale clears its cart. All transaction state stays in the browser.

## Project map

| Path | Responsibility |
| --- | --- |
| `src/main.jsx` | Mounts React and imports the global stylesheet |
| `src/App.jsx` | Switches Store/Fuel views and tracks completed sales and the last receipt |
| `src/components/TopBar.jsx` | Likes brand, register status, and view navigation |
| `src/components/StoreCheckout.jsx` | Product browsing, name/UPC search, quick keys, manual/scanner UPC entry, age verification, cart state |
| `src/components/CartPanel.jsx` | Promotion controls, tax/totals, tender simulation |
| `src/components/FuelCheckout.jsx` | Pump selection, fuel grade, prepay amount, cash/card tender, local fuel sale and receipt |
| `src/components/ReceiptModal.jsx` | Shared printable store/fuel receipt, including promotion and loyalty details |
| `src/data.js` | Mock inventory, categories, fuel grades, recent-sale examples, money formatting |
| `src/pricing.js` | Cent-based promotion and sales-tax calculations |
| `src/styles.css` | Responsive dark POS design system and print styles |
| `vite.config.js` | SPA build and GitHub Pages base path |
| `.github/workflows/deploy-pages.yml` | Builds `dist/` and deploys it to GitHub Pages |

## Build and deployment

Vite builds the client app into `dist/`. The Pages workflow runs on pushes to `main` or the initial project branch and on manual dispatch. No payment, identity, scanner hardware, or fuel-pump service is connected; those interactions are simulated locally.

## Loyalty integration security

The current app has no loyalty API integration. Keep `VITE_LOYALTY_API_BASE_URL` limited to a public endpoint; Vite embeds every `VITE_*` value in the browser bundle. Do not put a provider `client_secret`, API key, or confidential token in `.env`, `sessionStorage`, `localStorage`, or browser-side encryption. If JavaScript can decrypt a value, a user or injected script running in that browser can retrieve it too.

For a confidential client-credentials integration, use a backend loyalty adapter. Store the provider secret in the deployed backend's environment or managed secret store (encrypted at rest by the hosting platform), and have the backend perform authenticated provider calls. The browser should call the adapter and receive only the minimum customer-specific rewards/discount data it needs; the provider secret and provider access tokens stay server-side.

```mermaid
flowchart LR
    Browser["React POS in browser"] -->|"same-origin session-authenticated request"| Adapter["Backend loyalty adapter"]
    Adapter -->|"client credentials"| Provider["External loyalty API"]
    Secrets[("Deployment secret manager")] -->|"secret available only at runtime"| Adapter
```

If the provider explicitly supports a public browser client, use its Authorization Code + PKCE flow instead of a client secret. A `client_id` is generally an identifier, not a secret; follow the provider's guidance for token handling. Prefer a server-managed `HttpOnly; Secure; SameSite` session cookie over storing bearer tokens in web storage. Apply CSRF protection when using cookies.
