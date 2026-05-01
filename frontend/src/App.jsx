import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { AlertsPage } from "./pages/AlertsPage";
import { MapPage } from "./pages/MapPage";

function AdminShell() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <p className="eyebrow">Administration</p>
          <h1>SUNU YOON</h1>
          <p className="brand-copy">
            Espace ministere pour publier et suivre les alertes routieres officielles.
          </p>
        </div>

        <nav className="nav-list" aria-label="Navigation administration">
          <NavLink to="/ministere" end className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}>
            Tableau ministere
          </NavLink>
          <NavLink to="/" className="nav-link">
            Retour conducteur
          </NavLink>
        </nav>

        <div className="status-card">
          <span className="status-dot" />
          API alerte & signalement connectee
        </div>
      </aside>

      <main className="admin-content">
        <Routes>
          <Route path="/ministere" element={<AlertsPage />} />
        </Routes>
      </main>
    </div>
  );
}

function DriverShell() {
  return (
    <Routes>
      <Route path="/" element={<MapPage />} />
      <Route path="/map" element={<MapPage />} />
      <Route path="*" element={<MapPage />} />
    </Routes>
  );
}

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/ministere");

  return isAdminRoute ? <AdminShell /> : <DriverShell />;
}
