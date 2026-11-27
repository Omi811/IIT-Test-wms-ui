# AI Usage & Technical Ownership

## Tools Used
- **Antigravity (AI coding assistant):** Used to scaffold the Django REST Framework API, React + TypeScript frontend, `animejs` animations, Playwright E2E test suite, and documentation.
- **Libraries & Fonts:** `animejs` for UI transitions, Google Fonts (`Fraunces`, `Hind`, `JetBrains Mono`) for typography.

## Verification & Checks Performed
- Ran Django migrations (`python manage.py migrate --noinput`) and verified idempotent seeding (`python manage.py seed_demo`).
- Executed Django `APITestCase` unit/integration tests (`5/5` passed) covering RBAC, `A1` transfer-point guards, load/unload transactions, and admin self-lockout protection.
- Built the TypeScript frontend (`npm run build`) to verify zero TypeScript or Vite bundling errors.
- Executed the Playwright Chromium E2E suite (`3/3` passed) against live local API and UI servers, and verified the live UI in the browser.

## Remaining Limitations
- Hosted deployment and live URL verification are performed when publishing to free-tier hosting providers.
