import { useEffect, useState } from "react";
import { api } from "../lib/api";

function getCreatedAtLabel(value) {
  return new Date(value).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ReportsPage() {
  const [reportType, setReportType] = useState("embouteillage");
  const [location, setLocation] = useState("");
  const [comment, setComment] = useState("");
  const [reportStatus, setReportStatus] = useState("");
  const [reportList, setReportList] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadReports() {
      try {
        const data = await api.getReports();
        if (!cancelled) {
          setReportList(data);
        }
      } catch (error) {
        if (!cancelled) {
          setReportStatus(error.message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadReports();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmitReport(event) {
    event.preventDefault();

    const normalizedLocation = location.trim();
    const normalizedComment = comment.trim();

    if (!normalizedLocation) {
      setReportStatus("Indiquez une localisation avant d'envoyer le signalement.");
      return;
    }

    setIsSubmitting(true);

    try {
      const nextReport = await api.createReport({
        type: reportType,
        location: normalizedLocation,
        description: normalizedComment,
      });

      setReportList((currentReports) => [nextReport, ...currentReports]);
      setComment("");
      setLocation("");
      setReportType("embouteillage");
      setReportStatus(`Signalement enregistre pour ${normalizedLocation}.`);
    } catch (error) {
      setReportStatus(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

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
          <form className="search-form" onSubmit={handleSubmitReport}>
            <label>
              Type d'incident
              <select value={reportType} onChange={(event) => setReportType(event.target.value)}>
                <option value="embouteillage">Embouteillage</option>
                <option value="accident">Accident</option>
                <option value="obstacle">Obstacle</option>
                <option value="travaux">Travaux</option>
                <option value="voie-rouverte">Voie rouverte</option>
              </select>
            </label>

            <label>
              Localisation
              <input
                type="text"
                placeholder="Ex: VDN, CICES"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              />
            </label>

            <label>
              Commentaire
              <textarea
                rows="4"
                placeholder="Precision utile..."
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
            </label>

            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {isSubmitting ? "Envoi..." : "Envoyer le signalement"}
            </button>

            {reportStatus ? <p className="helper-text search-feedback">{reportStatus}</p> : null}
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>File de moderation</h3>
            <span>{isLoading ? "Chargement..." : `${reportList.length} elements`}</span>
          </div>

          <div className="stack">
            {reportList.map((report) => (
              <article key={report.id} className="report-row">
                <div>
                  <strong>{report.type}</strong>
                  <p>{report.location}</p>
                  <small>
                    {report.author} - {getCreatedAtLabel(report.createdAt)}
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
