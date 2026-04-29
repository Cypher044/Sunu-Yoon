import { NavLink, Route, Routes } from "react-router-dom";
import { DashboardPage } from "./pages/DashboardPage";
import { MapPage } from "./pages/MapPage";
import { ReportsPage } from "./pages/ReportsPage";
import { AlertsPage } from "./pages/AlertsPage";

const navigation = [
  { to: "/", label: "Vue d'ensemble" },
  { to: "/map", label: "Carte & itineraire" },
  { to: "/reports", label: "Signalements" },
  { to: "/alerts", label: "Alertes" },
];

export default function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="eyebrow">Mobilite urbaine</p>
          <h1>SUNU YOON</h1>
          <p className="brand-copy">
            Plateforme web de navigation et de gestion du trafic routier.
          </p>
        </div>

        <nav className="nav-list" aria-label="Navigation principale">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link nav-link-active" : "nav-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="status-card">
          <span className="status-dot" />
          Sprint 1 en cours
        </div>
      </aside>

      <main className="content-area">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
        </Routes>
      </main>
    </div>
  );
}
