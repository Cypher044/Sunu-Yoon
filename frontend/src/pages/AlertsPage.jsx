import { useEffect, useMemo, useRef, useState } from "react";
import { AlertZonePicker } from "../components/AlertZonePicker";
import { ReportIcon } from "../components/ReportIcon";
import { api } from "../lib/api";

const DEFAULT_ZONE_RADIUS_METERS = 600;

function formatAlertSchedule(alert) {
  if (!alert.startsAt && !alert.endsAt) {
    return "Diffusion immediate";
  }

  const formatDate = (value) =>
    new Date(value).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

  if (alert.startsAt && alert.endsAt) {
    return `${formatDate(alert.startsAt)} - ${formatDate(alert.endsAt)}`;
  }

  return alert.startsAt ? `Debut ${formatDate(alert.startsAt)}` : `Fin ${formatDate(alert.endsAt)}`;
}

function formatZoneCoordinates(center) {
  return `${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}`;
}

function formatZoneRadius(radiusMeters) {
  return `${Math.round(radiusMeters)} m`;
}

export function AlertsPage() {
  const [type, setType] = useState("travaux");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [alerts, setAlerts] = useState([]);
  const [reports, setReports] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusTone, setStatusTone] = useState("success");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedZone, setSelectedZone] = useState(null);
  const [isResolvingZoneLabel, setIsResolvingZoneLabel] = useState(false);
  const zoneLookupRef = useRef(0);

  useEffect(() => {
    let cancelled = false;

    async function loadAlerts() {
      try {
        const [alertsData, reportsData] = await Promise.all([api.getAlerts(), api.getReports()]);
        if (!cancelled) {
          setAlerts(alertsData);
          setReports(reportsData);
        }
      } catch (error) {
        if (!cancelled) {
          setStatusTone("error");
          setStatusMessage(error.message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadAlerts();

    return () => {
      cancelled = true;
    };
  }, []);

  async function resolveZoneLabel(center) {
    const lookupId = ++zoneLookupRef.current;
    setIsResolvingZoneLabel(true);

    try {
      const reverse = await api.reverseSearch(center.lat, center.lng);

      if (lookupId !== zoneLookupRef.current) {
        return;
      }

      const nextLabel = reverse.name || reverse.displayName || `Zone (${formatZoneCoordinates(center)})`;

      setSelectedZone((currentZone) =>
        currentZone
          ? {
              ...currentZone,
              label: nextLabel,
            }
          : currentZone,
      );
    } catch {
      // no-op: fallback label based on coordinates remains visible
    } finally {
      if (lookupId === zoneLookupRef.current) {
        setIsResolvingZoneLabel(false);
      }
    }
  }

  function handleZoneSelect(center) {
    const nextZone = {
      center,
      radiusMeters: selectedZone?.radiusMeters ?? DEFAULT_ZONE_RADIUS_METERS,
      label: `Zone (${formatZoneCoordinates(center)})`,
    };

    setSelectedZone(nextZone);
    setStatusTone("success");
    setStatusMessage("Zone selectionnee sur la carte. Ajustez le rayon puis publiez.");
    void resolveZoneLabel(center);
  }

  function handleClearZone() {
    zoneLookupRef.current += 1;
    setIsResolvingZoneLabel(false);
    setSelectedZone(null);
    setStatusTone("success");
    setStatusMessage("Zone effacee.");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim() || !selectedZone) {
      setStatusTone("error");
      setStatusMessage("Renseignez le titre et selectionnez la zone concernee sur la carte.");
      return;
    }

    setIsSubmitting(true);

    try {
      const createdAlert = await api.createAlert({
        title,
        type,
        location: selectedZone.label,
        zone: selectedZone,
        description,
      });

      setAlerts((currentAlerts) => [createdAlert, ...currentAlerts]);
      setTitle("");
      setDescription("");
      setType("travaux");
      zoneLookupRef.current += 1;
      setIsResolvingZoneLabel(false);
      setSelectedZone(null);
      setStatusTone("success");
      setStatusMessage(`Alerte publiee pour ${createdAlert.location}.`);
    } catch (error) {
      setStatusTone("error");
      setStatusMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const stats = useMemo(
    () => [
      { label: "Alertes actives", value: alerts.length },
      { label: "Fermetures", value: alerts.filter((alert) => alert.type === "fermeture").length },
      { label: "Deviations", value: alerts.filter((alert) => alert.type === "deviation").length },
      { label: "Signalements recus", value: reports.length },
    ],
    [alerts, reports],
  );

  function formatReportDate(value) {
    return new Date(value).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <section className="ministere-page">
      <header className="ministere-header">
        <div>
          <p className="eyebrow">Ministere des Transports</p>
          <h2>Publication et supervision des alertes</h2>
          <p className="brand-copy">
            Espace dedie aux communications officielles avant travaux, fermetures et deviations.
          </p>
        </div>
      </header>

      <div className="ministere-stats">
        {stats.map((stat) => (
          <article key={stat.label} className="metric-card tone-cyan">
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </div>

      <div className="ministere-grid">
        <section className="panel">
          <div className="panel-heading">
            <h3>Publier une alerte officielle</h3>
            <span>Canal institutionnel</span>
          </div>

          <form className="search-form" onSubmit={handleSubmit}>
            <label>
              Titre
              <input
                type="text"
                placeholder="Ex: Deviation officielle"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </label>

            <label>
              Type
              <select value={type} onChange={(event) => setType(event.target.value)}>
                <option value="travaux">Travaux</option>
                <option value="fermeture">Fermeture</option>
                <option value="deviation">Deviation</option>
                <option value="evenement">Evenement</option>
              </select>
            </label>

            <div className="search-form-field">
              <span>Zone concernee</span>
              <div className="alert-zone-picker">
                <div className="alert-zone-toolbar">
                  <span className="helper-text">Cliquez directement sur la carte pour definir le centre.</span>
                  {selectedZone ? (
                    <button type="button" className="alert-zone-clear" onClick={handleClearZone}>
                      Effacer
                    </button>
                  ) : null}
                </div>

                <AlertZonePicker value={selectedZone} onSelect={handleZoneSelect} />

                <div className="alert-zone-range">
                  <div className="alert-zone-toolbar">
                    <strong>Rayon de diffusion</strong>
                    <span>{formatZoneRadius(selectedZone?.radiusMeters ?? DEFAULT_ZONE_RADIUS_METERS)}</span>
                  </div>
                  <input
                    type="range"
                    min="200"
                    max="5000"
                    step="50"
                    value={selectedZone?.radiusMeters ?? DEFAULT_ZONE_RADIUS_METERS}
                    disabled={!selectedZone}
                    onChange={(event) =>
                      setSelectedZone((currentZone) =>
                        currentZone
                          ? {
                              ...currentZone,
                              radiusMeters: Number(event.target.value),
                            }
                          : currentZone,
                      )
                    }
                  />
                </div>

                <div className="alert-zone-summary">
                  <strong>{selectedZone?.label ?? "Aucune zone selectionnee"}</strong>
                  <span>
                    {selectedZone
                      ? `Centre ${formatZoneCoordinates(selectedZone.center)}`
                      : "Selectionnez la zone de diffusion officielle sur la carte."}
                  </span>
                  {isResolvingZoneLabel ? <span>Recherche de l'intitule cartographique...</span> : null}
                </div>
              </div>
            </div>

            <label>
              Description
              <textarea
                rows="5"
                placeholder="Description de l'alerte..."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>

            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {isSubmitting ? "Publication..." : "Publier l'alerte"}
            </button>

            {statusMessage ? (
              <p
                className={
                  statusTone === "error"
                    ? "helper-text search-feedback search-feedback-error"
                    : "helper-text search-feedback search-feedback-success"
                }
              >
                {statusMessage}
              </p>
            ) : null}
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>Alertes officielles recentes</h3>
            <span>{isLoading ? "Chargement..." : `${alerts.length} alertes`}</span>
          </div>

          <div className="stack">
            {alerts.map((alert) => (
              <article key={alert.id} className="ministere-alert-row">
                <div className="ministere-alert-top">
                  <strong>{alert.title}</strong>
                  <span className="ministere-badge">{alert.type}</span>
                </div>
                <p>{alert.location}</p>
                <small>
                  {formatAlertSchedule(alert)}
                  {alert.zone ? ` - Rayon ${formatZoneRadius(alert.zone.radiusMeters)}` : ""}
                </small>
                {alert.description ? <span className="ministere-note">{alert.description}</span> : null}
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <h3>Signalements recents</h3>
          <span>{isLoading ? "Chargement..." : `${reports.length} signalements`}</span>
        </div>

        <div className="stack">
          {reports.map((report) => (
            <article key={report.id} className="report-row">
              <div className="report-row-icon">
                <ReportIcon type={report.type} iconKey={report.iconKey} className="report-row-svg" />
              </div>
              <div className="report-row-copy">
                <strong>{report.type}</strong>
                <p>{report.location}</p>
                <small>{formatReportDate(report.createdAt)}</small>
                {report.description ? <span className="ministere-note">{report.description}</span> : null}
              </div>
              <span className="badge">{report.status}</span>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
