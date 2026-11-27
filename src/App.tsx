import { useEffect, useState } from "react";
import {
  BrowserRouter,
  NavLink,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import { api, clearAuthSession, getStoredToken, getStoredUser } from "./api";
import { AuditorDashboardPage } from "./pages/AuditorDashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { ShuttlePage } from "./pages/ShuttlePage";
import { UsersPage } from "./pages/UsersPage";
import { WarehouseMapPage } from "./pages/WarehouseMapPage";
import type { User } from "./types";

export function App() {
  const [user, setUser] = useState<User | null>(() =>
    getStoredToken() ? getStoredUser() : null
  );

  useEffect(() => {
    if (!getStoredToken()) return;
    api
      .me()
      .then(setUser)
      .catch(() => {
        clearAuthSession();
        setUser(null);
      });
  }, []);

  function handleLogout() {
    clearAuthSession();
    setUser(null);
  }

  if (!user) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage onLogin={setUser} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  const canAudit = user.role === "AUDITOR" || user.role === "ADMIN";
  const isAdmin = user.role === "ADMIN";

  return (
    <BrowserRouter>
      <header className="navbar">
        <NavLink to="/" className="nav-brand">
          WMS Control
        </NavLink>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Warehouse Map
          </NavLink>
          <NavLink
            to="/shuttle"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Shuttle Status
          </NavLink>
          {canAudit && (
            <NavLink
              to="/auditor"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Auditor Dashboard
            </NavLink>
          )}
          {isAdmin && (
            <NavLink
              to="/users"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Users
            </NavLink>
          )}
        </nav>

        <div className="nav-user">
          <span>{user.username}</span>
          <span className="role-badge">{user.role}</span>
          <button type="button" className="btn btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<WarehouseMapPage user={user} />} />
          <Route path="/shuttle" element={<ShuttlePage />} />
          {canAudit && (
            <Route path="/auditor" element={<AuditorDashboardPage />} />
          )}
          {isAdmin && (
            <Route path="/users" element={<UsersPage currentUser={user} />} />
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
