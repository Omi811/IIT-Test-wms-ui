# AI Usage & Technical Ownership

## Tools Used
- **Antigravity (AI coding assistant):** Used to scaffold the Django REST Framework API, React + TypeScript frontend, `animejs` animations, Dockerfiles, GitHub Actions CI workflows, Playwright E2E test suite, and documentation.
- **Libraries & Fonts:** `animejs` v4 for UI transitions, Google Fonts (`Fraunces`, `Hind`, `JetBrains Mono`) for typography.

## Verification & Concrete Fixes Applied
1. **TypeScript `ImportMeta.env` typing:** Initial `npm run build` failed with `TS2339: Property 'env' does not exist on type 'ImportMeta'`; resolved by adding `src/vite-env.d.ts` (`/// <reference types="vite/client" />`).
2. **`animejs` v4 API alignment:** Checked `package.json` (`animejs@^4.5.0`) and used the v4 named exports (`animate`, `stagger`) rather than v3 default-import syntax.
3. **Django API & Idempotency:** Added `APITestCase` tests (`5/5` passing) verifying `seed_demo` idempotency, `A1` transfer-point guards, `MovementLog` audit recording, RBAC `403` enforcement, and admin self-lockout protection.
4. **End-to-End Playwright Verification:** Verified all 5 Playwright Chromium E2E tests (`npm test`) against live local API and UI servers, including mobile viewport (`375×812`) overflow checks and direct API RBAC `403` assertions.

## Remaining Limitations
- Hosted deployment and live URL verification are performed when publishing to free-tier hosting providers.
