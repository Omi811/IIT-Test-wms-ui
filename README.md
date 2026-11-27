# 📦 WMS Control — 5×5 Warehouse Management System (UI)

> **A dark-mode, shuttle-driven 5×5 warehouse floor controller** built with **React + TypeScript + Vite + Anime.js**, powered by a **Django REST Framework + PostgreSQL** API.

---

## 🌐 Live Demo & Repositories

| Resource | Link |
| --- | --- |
| **Live App (Cloudflare Pages)** | https://iit-test-wms-ui.pages.dev/ |
| **Browser Login** | https://iit-test-wms-ui.pages.dev/login |
| **Live API (Render)** | https://iit-test-wms-api.onrender.com |
| **UI Repository** | https://github.com/Omi811/IIT-Test-wms-ui |
| **API Repository** | https://github.com/Omi811/IIT-Test-wms-api |

* **Architecture & Engineering Decisions:** [DESIGN.md](./DESIGN.md)
* **AI Usage & Verification Log:** [AI_USAGE.md](./AI_USAGE.md)
* **Backend Setup Guide:** [IIT-Test-wms-api README](https://github.com/Omi811/IIT-Test-wms-api/blob/main/README.md)

---

## 🏭 How the Floor Works

```text
  A (Dock)   B          C          D          E
1 [ A1 🔄 ]  [ B1 🟢 ]  [ C1 🟢 ]  [ D1 🔴 ]  [ E1 🟢 ]
2 [ A2 🟢 ]  [ B2 🔴 ]  [ C2 🟢 ]  [ D2 🟢 ]  [ E2 🟢 ]
3 [ A3 🟢 ]  [ B3 🟢 ]  [ C3 🔴 ]  [ D3 🟢 ]  [ E3 🟢 ]
4 [ A4 🟢 ]  [ B4 🟢 ]  [ C4 🟢 ]  [ D4 🔴 ]  [ E4 🔴 ]
5 [ A5 🟢 ]  [ B5 🔴 ]  [ C5 🟢 ]  [ D5 🟢 ]  [ E5 🟢 ]
```

* **`A1` (Transfer Dock):** Transient entry/exit point. Pallets enter here and leave warehouse stock immediately on unload.
* **`A2`–`E5` (24 Storage Slots):** Each holds at most one pallet (enforced at the database level).
* **Live 3-Second Sync:** Changes made in another browser session show up automatically within 3 seconds.
* **Color + Text Accessibility:** Every cell pairs `FREE` / `OCCUPIED` / `TRANSFER` labels with green/red/blue status styling.

---

## 👥 Roles & Capabilities

| Role | Demo Username | What They Can Do |
| --- | --- | --- |
| **Admin** | `demo_admin` | Everything + create users, assign roles, reset passwords, remove accounts |
| **Auditor** | `demo_auditor` | Read-only floor & shuttle view + **7-Day Occupancy Dashboard** & **Movement Audit Trail** |
| **Technician** | `demo_technician` | **Load** pallets via `A1` and **Unload** occupied slots back out of stock |

*(Hosted passwords are never committed to GitHub; local evaluation reads `EVAL_*_PASSWORD` from the environment.)*

---

## 🛠️ Local Setup & Run

**Supported Runtime:** Node.js **20+** (verified on Node.js 24)

1. **Start the API (`IIT-Test-wms-api`):**
   ```bash
   python manage.py migrate --noinput
   python manage.py seed_demo
   python manage.py runserver 127.0.0.1:8000 --noreload
   ```

2. **Install & start the UI:**
   ```bash
   npm install
   npm start
   ```
   `npm start` honours `HOST` (default `127.0.0.1`) and `PORT` (default `5173`), and maps `VITE_API_BASE_URL`, `API_BASE_URL`, or `REACT_APP_API_BASE_URL`.

### Environment Variables
See [.env.example](./.env.example):
* `VITE_API_BASE_URL` / `API_BASE_URL` / `REACT_APP_API_BASE_URL` — Backend API base URL
* `HOST`, `PORT` — Dev server bind host and port
* `UI_BASE_URL` / `BASE_URL` — Target URL for Playwright
* `EVAL_ADMIN_USERNAME`, `EVAL_ADMIN_PASSWORD`, `EVAL_AUDITOR_USERNAME`, `EVAL_AUDITOR_PASSWORD`, `EVAL_TECHNICIAN_USERNAME`, `EVAL_TECHNICIAN_PASSWORD` — Demo credentials for Playwright E2E tests

---

## 🧪 Tests & Recorded Results

With both API and UI running and `EVAL_*` credentials exported:

```bash
npx playwright install chromium
npm test
```

Playwright writes console output plus a full JSON report to `PLAYWRIGHT_JSON_OUTPUT_FILE` (default `playwright-report.json`).

* **Playwright Chromium E2E (`npm test`):** **5/5 passed**
  1. Technician Load/Unload + Shuttle Status
  2. Auditor read-only guard + 7-day dashboard
  3. Admin user create & remove
  4. Mobile viewport (`375×812`) grid without horizontal overflow
  5. Direct backend RBAC `403 Forbidden` enforcement
* **Django API (`python manage.py test`):** **5/5 passed**

---

## ⚠️ Known Limitations
* Multi-session sync uses 3-second polling instead of WebSockets to stay compatible with standard free-tier WSGI hosting.
* Render's free tier sleeps after inactivity, so the first hosted request may take ~30–50 seconds to cold-start.
