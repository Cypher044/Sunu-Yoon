import { alerts } from "../data/mockData";

export function AlertsPage() {
  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Source institutionnelle</p>
          <h2>Alertes officielles</h2>
        </div>
      </header>

      <div className="content-grid reports-grid">
        <section className="panel">
          <div className="panel-heading">
            <h3>Publier une alerte</h3>
            <span>Role AdminMinistere</span>
          </div>
          <form className="search-form">
            <label>
              Type
              <select defaultValue="travaux">
                <option value="travaux">Travaux</option>
                <option value="fermeture">Fermeture</option>
                <option value="deviation">Deviation</option>
                <option value="evenement">Evenement</option>
              </select>
            </label>

            <label>
              Zone concernee
              <input type="text" placeholder="Ex: Avenue Cheikh Anta Diop" />
            </label>

            <label>
              Description
              <textarea rows="4" placeholder="Description de l'alerte..." />
            </label>

            <button type="button" className="primary-button">
              Publier l'alerte
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>Alertes en cours</h3>
            <span>{alerts.length} actives</span>
          </div>
          <div className="stack">
            {alerts.map((alert) => (
              <article key={alert.id} className="list-card">
                <strong>{alert.title}</strong>
                <p>{alert.location}</p>
                <small>
                  {alert.source} • {alert.schedule}
                </small>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
