# Warehouse Management System — UI

React + TypeScript frontend for the 5×5 Warehouse Management System, paired with the Django REST Framework API.

- **Live UI:** https://iit-test-wms-ui.pages.dev/
- **Live Login:** https://iit-test-wms-ui.pages.dev/login
- **Live API:** https://iit-test-wms-api.onrender.com
- **UI Repository:** https://github.com/Omi811/IIT-Test-wms-ui
- **API Repository:** https://github.com/Omi811/IIT-Test-wms-api
- **Design & Architecture:** [DESIGN.md](./DESIGN.md)
- **AI Usage & Verification:** [AI_USAGE.md](./AI_USAGE.md)
- **API Setup:** See [wms-api README](https://github.com/Omi811/IIT-Test-wms-api/blob/main/README.md)

## Supported Runtime
- Node.js **20+** (verified on Node.js 24)

## Local Setup & Run

1. Start the API (`wms-api`):
   ```bash
   python manage.py migrate --noinput
   python manage.py seed_demo
   python manage.py runserver 127.0.0.1:8000 --noreload
   ```

2. Install and start the UI (`wms-ui`):
   ```bash
   npm install
   npm start
   ```
   `npm start` honours `HOST` (default `127.0.0.1`) and `PORT` (default `5173`), and reads `VITE_API_BASE_URL`, `API_BASE_URL`, or `REACT_APP_API_BASE_URL`.

## Demo Usernames
- `demo_admin` (Admin)
- `demo_auditor` (Auditor)
- `demo_technician` (Technician)

*(Passwords are supplied via `EVAL_*_PASSWORD` environment variables locally or in the submission form for the hosted demo; never committed to the repository.)*

## Playwright E2E Tests & Recorded Results

With both the API and UI servers running and `EVAL_*` credentials exported:

```bash
npx playwright install chromium
npm test
```

Playwright outputs both console results and a full JSON report to `PLAYWRIGHT_JSON_OUTPUT_FILE` (or `playwright-report.json` by default).

- **Playwright E2E (`npm test`):** 5/5 passed on Chromium (Technician Load/Unload + Shuttle Status, Auditor read-only + 7-day dashboard, Admin user create/remove, mobile `375×812` layout without overflow, backend RBAC `403` enforcement).
- **Django API (`python manage.py test`):** 5/5 passed.

## Known Limitations
- Multi-session sync uses 3-second polling rather than WebSockets.
- Free-tier hosted services may experience cold starts after inactivity.
