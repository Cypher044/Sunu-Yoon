import { alerts, reports, summaryCards } from "../data/mockData";

export function DashboardPage() {
  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">MVP v1</p>
          <h2>Socle produit et pilotage</h2>
        </div>
        <div className="header-note">React SPA + API Express</div>
      </header>

      <div className="summary-grid">
        {summaryCards.map((card) => (
          <article key={card.label} className={`metric-card tone-${card.tone}`}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </article>
        ))}
      </div>

      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <h3>Objectifs immediats</h3>
            <span>Sprint 1</span>
          </div>
          <ul className="clean-list">
            <li>Initialiser les applications frontend et backend</li>
            <li>Mettre en place l'authentification et les roles</li>
            <li>Preparer la carte et la recherche d'itineraire</li>
            <li>Poser la base du back-office de moderation</li>
          </ul>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>Alertes officielles</h3>
            <span>{alerts.length} actives</span>
          </div>
          <div className="stack">
            {alerts.map((alert) => (
              <article key={alert.id} className="list-card">
                <strong>{alert.title}</strong>
                <p>{alert.location}</p>
                <small>{alert.schedule}</small>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>Signalements recents</h3>
            <span>{reports.length} visibles</span>
          </div>
          <div className="stack">
            {reports.map((report) => (
              <article key={report.id} className="list-card">
                <strong>{report.type}</strong>
                <p>{report.location}</p>
                <small>
                  {report.status} • {report.createdAt}
                </small>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
