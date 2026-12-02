# Likes Station POS

A touch-first React/Vite point-of-sale demo for convenience-store and fuel sales. Store inventory, age-check simulation, scanning, pricing promotions, receipts, tender selection, pump selection, fuel grade, and prepay amounts run locally in the browser. No payment, ID, or pump hardware integrations are connected.

## Run locally

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env` to configure the future loyalty API base URL. Vite exposes `VITE_*` values in browser code, so do not put a client secret or other credentials in this file, the browser bundle, or `sessionStorage`. Browser-side encryption does not protect a secret when the browser also has the key to decrypt it. For production, keep confidential credentials in a server-side environment or secret manager and have a backend loyalty adapter call the provider; see the [loyalty security architecture](docs/architecture.md#loyalty-integration-security).

## Build and deploy

```sh
npm run build
npm run preview
```

The static site is generated in `dist/`. For GitHub Pages, publish `dist/` from a Pages GitHub Actions workflow; Vite is configured with the repository base path `/gas-station-pos/`. For another host or a custom domain, change `base` in `vite.config.js` to `/` (or the required subpath) before building.

Store and fuel views are separate components under `src/components/`. Sample inventory and fuel grades are in `src/data.js`; store promotions and cent-based tax calculations are in `src/pricing.js`.

The `.github/workflows/deploy-pages.yml` workflow builds and deploys the site to GitHub Pages on pushes to `main` or the initial project branch, and on manual runs. Enable GitHub Pages for the repository with **GitHub Actions** as the build source before the first deployment.

See [the architecture overview](docs/architecture.md) for the runtime component diagram and project map.
