import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { ReportIcon } from "../components/ReportIcon";
import { reportCategories } from "../data/mockData";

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
        iconKey: selectedCategory?.icon,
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

  const selectedCategory =
    reportCategories.find((category) => category.id === reportType) ??
    reportCategories.find((category) => category.id === "embouteillage");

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

            <div className="report-type-preview" aria-live="polite">
              <div className="report-type-preview-icon">
                <ReportIcon type={selectedCategory?.id} className="report-type-svg" />
              </div>
              <div className="report-type-preview-copy">
                <strong>{selectedCategory?.label ?? "Signalement"}</strong>
                <span>Le visuel aide a identifier plus vite la nature du signalement.</span>
              </div>
            </div>

            <div className="report-type-chip-grid">
              {["embouteillage", "accident", "obstacle", "travaux", "voie-rouverte"].map((type) => {
                const category =
                  reportCategories.find((item) => item.id === type) ??
                  { id: type, label: type.replace("-", " ") };

                return (
                  <button
                    key={type}
                    type="button"
                    className={reportType === type ? "report-type-chip report-type-chip-active" : "report-type-chip"}
                    onClick={() => setReportType(type)}
                  >
                    <span className="report-type-chip-icon">
                      <ReportIcon type={type} className="report-type-chip-svg" />
                    </span>
                    <span>{category.label}</span>
                  </button>
                );
              })}
            </div>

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
                <div className="report-row-icon">
                  <ReportIcon type={report.type} iconKey={report.iconKey} className="report-row-svg" />
                </div>
                <div className="report-row-copy">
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
