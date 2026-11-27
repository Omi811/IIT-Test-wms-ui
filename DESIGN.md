# System Design & Engineering Decisions

## 1. Interpretation of the Brief
The warehouse is modeled as a 5×5 grid (`A1`–`E5`) where `A1` is a transient transfer point and the remaining 24 locations each store at most one pallet. Shuttle operations complete atomically in the database without physical hardware simulation.

## 2. System Architecture

```mermaid
flowchart LR
  UI["React + TypeScript SPA (Vite)"] -->|"JWT Bearer + REST JSON"| API["Django REST Framework API"]
  API -->|"Django ORM (Atomic Transactions)"| DB["SQLite (Local Eval) / PostgreSQL (Hosted)"]
```

- **Frontend:** React 18 + TypeScript + Vite SPA with `animejs` transitions, live pallet search, and responsive 5×5 grid.
- **Backend:** Django + Django REST Framework + `djangorestframework-simplejwt`.
- **Database Models:**
  - `User` (`ADMIN`, `AUDITOR`, `TECHNICIAN` role enum)
  - `Location` (`A1`–`E5`, with `is_transfer_point=True` only on `A1`)
  - `Pallet` (`OneToOneField` to `Location` enforcing 1 pallet per slot at the DB level; `pallet_number` unique among active stock)
  - `Shuttle` (single DB-backed record with `identifier`, `status`, `battery_percent`)
  - `OccupancyHistory` (daily `occupied_count` and `free_count` out of 24)
  - `MovementLog` (immutable audit trail of every `LOAD` and `UNLOAD` event with actor and timestamp)

## 3. Authentication & Access Control
- **JWT Bearer tokens** are used instead of cross-origin cookies so local (`127.0.0.1`) and cross-domain hosted deployments behave identically without CSRF/cookie `SameSite` friction.
- Role restrictions are enforced on **both** the UI (hiding unauthorized navigation/actions) and the backend API via DRF `BasePermission` classes (`IsAdminRole`, `IsTechnicianOrAdmin`, `IsAuditorOrAdmin`).

## 4. Failure Modes, Concurrency & Safeguards
| Scenario | Safeguard Implemented | HTTP Status |
| --- | --- | --- |
| Concurrent loads to same slot | `transaction.atomic()` + `select_for_update()` on `Location` | `409 Conflict` |
| Load onto transfer point `A1` | Explicit `is_transfer_point` guard before creating `Pallet` | `400 Bad Request` |
| Unload empty slot or `A1` | Existence & transfer-point check inside transaction | `400 Bad Request` |
| Duplicate `pallet_number` or `quantity < 1` | DRF serializer validation + DB unique constraint | `400 Bad Request` |
| Admin self-delete or self-demotion | Explicit self-guard in `UserViewSet.update` / `destroy` | `400 Bad Request` |
| Unauthorized role action | Backend DRF permission classes (`IsTechnicianOrAdmin`, etc.) | `403 Forbidden` |

## 5. Workflows & Sync
- **≤ 5s Multi-Session Sync:** The Warehouse Map polls `GET /api/warehouse/map/` every 3 seconds while active.
- **Accessibility:** Free slots use green + `"FREE"` label; occupied slots use red + `"OCCUPIED"` label + pallet number; `A1` uses blue + `"TRANSFER"`.

## 6. 7-Day Historical Chart Definition
- Displays `today - 6 days` through `today` (7 days).
- Days `D-6` through `D-1` are reproducibly seeded by `seed_demo` (`get_or_create`) as representative historical snapshots.
- Today (`D`) is always synchronized with the live `Pallet` count whenever stock changes or the dashboard is fetched, so Load/Unload actions immediately reflect on the chart.

## 7. Trade-offs & Deferred Work
- **Polling vs. WebSockets:** 3-second polling was chosen over Django Channels/WebSockets to keep deployment simple and compatible with free-tier WSGI hosting while comfortably meeting the 5-second sync requirement.
- **Token Refresh:** Short-lived access tokens (8h) simplify client state; automatic silent refresh rotation is deferred.
