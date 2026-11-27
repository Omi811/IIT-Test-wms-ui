# System Design & Engineering Decisions

## 1. Interpretation of the Brief
The warehouse is modeled as a 5×5 grid (`A1`–`E5`) where `A1` is a transient transfer point and the remaining 24 locations each store at most one pallet. Shuttle operations complete atomically in the database without physical hardware simulation.

## 2. Architecture & Data Model
- **Frontend:** React 18 + TypeScript + Vite SPA communicating via REST + JSON.
- **Backend:** Django + Django REST Framework + `djangorestframework-simplejwt`.
- **Database Models:**
  - `User` (`ADMIN`, `AUDITOR`, `TECHNICIAN` role enum)
  - `Location` (`A1`–`E5`, with `is_transfer_point=True` only on `A1`)
  - `Pallet` (`OneToOneField` to `Location` enforcing 1 pallet per slot at the DB level; `pallet_number` unique among active stock)
  - `Shuttle` (single DB-backed record with `identifier`, `status`, `battery_percent`)
  - `OccupancyHistory` (daily `occupied_count` and `free_count` out of 24)

## 3. Authentication & Access Control
- **JWT Bearer tokens** are used instead of cross-origin cookies so local (`127.0.0.1`) and cross-domain hosted deployments behave identically without CSRF/cookie `SameSite` friction.
- Role restrictions are enforced on **both** the UI (hiding unauthorized navigation/actions) and the backend API via DRF `BasePermission` classes (`IsAdminRole`, `IsTechnicianOrAdmin`, `IsAuditorOrAdmin`).

## 4. Workflows, Sync & Validation
- **≤ 5s Multi-Session Sync:** The Warehouse Map polls `GET /api/warehouse/map/` every 3 seconds while active.
- **Accessibility:** Free slots use green + `"FREE"` label; occupied slots use red + `"OCCUPIED"` label + pallet number; `A1` uses blue + `"TRANSFER"`.
- **Concurrency & Safeguards:**
  - `load` and `unload` run inside `transaction.atomic()` with `select_for_update()` on the target `Location` to prevent double-loading races.
  - Loading onto `A1`, loading into an occupied slot, unloading `A1`, unloading an empty slot, and `quantity < 1` are rejected with `400`/`409`.
  - Admins cannot delete their own account, deactivate themselves, or strip their own `ADMIN` role.

## 5. 7-Day Historical Chart Definition
- Displays `today - 6 days` through `today` (7 days).
- Days `D-6` through `D-1` are reproducibly seeded by `seed_demo` (`get_or_create`) as representative historical snapshots.
- Today (`D`) is always synchronized with the live `Pallet` count whenever stock changes or the dashboard is fetched, so Load/Unload actions immediately reflect on the chart.

## 6. Trade-offs & Deferred Work
- **Polling vs. WebSockets:** 3-second polling was chosen over Django Channels/WebSockets to keep deployment simple and compatible with free-tier WSGI hosting while comfortably meeting the 5-second sync requirement.
- **Pallet History Log:** Unloading removes the `Pallet` row directly as `A1` is transient; a separate `MovementAuditLog` table is deferred.
