import { reports } from "../data/mockData";

export function ReportsPage() {
  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Contribution citoyenne</p>
          <h2>Signalements et moderation</h2>
        </div>
      </header>

      <div className="content-grid reports-grid">
        <section className="panel">
          <div className="panel-heading">
            <h3>Nouveau signalement</h3>
            <span>Formulaire MVP</span>
          </div>
          <form className="search-form">
            <label>
              Type d'incident
              <select defaultValue="embouteillage">
                <option value="embouteillage">Embouteillage</option>
                <option value="accident">Accident</option>
                <option value="obstacle">Obstacle</option>
                <option value="travaux">Travaux</option>
                <option value="voie-rouverte">Voie rouverte</option>
              </select>
            </label>

            <label>
              Localisation
              <input type="text" placeholder="Ex: VDN, CICES" />
            </label>

            <label>
              Commentaire
              <textarea rows="4" placeholder="Precision utile..." />
            </label>

            <button type="button" className="primary-button">
              Envoyer le signalement
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>File de moderation</h3>
            <span>{reports.length} elements</span>
          </div>

          <div className="stack">
            {reports.map((report) => (
              <article key={report.id} className="report-row">
                <div>
                  <strong>{report.type}</strong>
                  <p>{report.location}</p>
                  <small>
                    {report.author} • {report.createdAt}
                  </small>
                </div>
                <span className="badge">{report.status}</span>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
