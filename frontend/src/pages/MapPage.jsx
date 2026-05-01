import { useEffect, useMemo, useState } from "react";
import {
  Circle,
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
} from "react-leaflet";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import {
  alertZones,
  destinationSuggestions,
  mapMarkers,
  quickDestinations,
  reportCategories,
  routeOptions,
  routePolyline,
} from "../data/mockData";

const defaultCenter = [14.7065, -17.4677];

const zoneStyles = {
  success: { fillColor: "#22c55e", color: "#86efac" },
  warning: { fillColor: "#f59e0b", color: "#fde68a" },
  danger: { fillColor: "#ef4444", color: "#fecdd3" },
};

const markerStyles = {
  success: { fillColor: "#22c55e", color: "#dcfce7" },
  warning: { fillColor: "#f59e0b", color: "#fef3c7" },
  danger: { fillColor: "#ef4444", color: "#ffe4e6" },
  primary: { fillColor: "#38bdf8", color: "#e0f2fe" },
};

const preferenceCopy = {
  fastest: "Meilleur itineraire, trafic normal",
  balanced: "Trajet plus stable avec zones a eviter",
  economy: "Sans peage, un peu plus long mais plus economique",
};

function formatCoordinates(latitude, longitude) {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

function updateDuration(duration, delta) {
  const baseValue = Number.parseInt(duration, 10);
  return `${baseValue + delta} min`;
}

function reportLabelToApiType(label) {
  return label.toLowerCase().replace(/\s+/g, "-");
}

function renderReportGlyph(icon) {
  switch (icon) {
    case "cars":
      return <span className="glyph-cars" aria-hidden="true" />;
    case "badge":
      return <span className="glyph-badge" aria-hidden="true" />;
    case "burst":
      return <span className="glyph-burst" aria-hidden="true" />;
    case "warning":
      return <span className="glyph-warning" aria-hidden="true">!</span>;
    case "barrier":
      return <span className="glyph-barrier" aria-hidden="true" />;
    case "cone":
      return <span className="glyph-cone" aria-hidden="true" />;
    case "map":
      return <span className="glyph-map" aria-hidden="true" />;
    case "cloud":
      return <span className="glyph-cloud" aria-hidden="true" />;
    case "fuel":
      return <span className="glyph-fuel" aria-hidden="true" />;
    default:
      return <span className="glyph-default" aria-hidden="true" />;
  }
}

export function MapPage() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [preference, setPreference] = useState("fastest");
  const [isLocating, setIsLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState("");
  const [searchStatus, setSearchStatus] = useState("");
  const [searchStatusTone, setSearchStatusTone] = useState("neutral");
  const [userPosition, setUserPosition] = useState(null);
  const [displayedRoutes, setDisplayedRoutes] = useState(routeOptions);
  const [activeRouteId, setActiveRouteId] = useState(routeOptions[0]?.id ?? null);
  const [showDestinationSuggestions, setShowDestinationSuggestions] = useState(false);
  const [showReportSheet, setShowReportSheet] = useState(false);
  const [reportStatus, setReportStatus] = useState("");
  const [alerts, setAlerts] = useState([]);
  const [reports, setReports] = useState([]);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  const mapCenter = useMemo(() => userPosition ?? defaultCenter, [userPosition]);
  const activeRoute = displayedRoutes.find((route) => route.id === activeRouteId) ?? displayedRoutes[0];

  const filteredDestinationSuggestions = useMemo(() => {
    const normalizedDestination = destination.trim().toLowerCase();

    if (!normalizedDestination) {
      return destinationSuggestions.slice(0, 5);
    }

    return destinationSuggestions
      .filter((suggestion) => {
        const haystack = `${suggestion.primary} ${suggestion.secondary}`.toLowerCase();
        return haystack.includes(normalizedDestination);
      })
      .slice(0, 5);
  }, [destination]);

  useEffect(() => {
    let cancelled = false;

    async function loadRoadData() {
      try {
        const [alertsData, reportsData] = await Promise.all([api.getAlerts(), api.getReports()]);

        if (!cancelled) {
          setAlerts(alertsData);
          setReports(reportsData);
        }
      } catch (error) {
        if (!cancelled) {
          setReportStatus(error.message);
        }
      }
    }

    loadRoadData();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationStatus("La geolocalisation n'est pas disponible sur cet appareil.");
      return;
    }

    setIsLocating(true);
    setLocationStatus("Recherche de votre position...");

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const nextPosition = [coords.latitude, coords.longitude];
        setUserPosition(nextPosition);
        setOrigin(`Votre position (${formatCoordinates(coords.latitude, coords.longitude)})`);
        setLocationStatus("Position initiale detectee avec succes.");
        setIsLocating(false);
      },
      () => {
        setLocationStatus("Impossible de recuperer votre position. Verifiez les permissions.");
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    );
  }

  function handleCalculateRoute(event) {
    event.preventDefault();

    const normalizedOrigin = origin.trim();
    const normalizedDestination = destination.trim();
    const hasOrigin = normalizedOrigin.length > 0 || userPosition;

    if (!hasOrigin) {
      setSearchStatusTone("error");
      setSearchStatus("Choisissez un point de depart ou utilisez votre position actuelle.");
      return;
    }

    if (!normalizedDestination) {
      setSearchStatusTone("error");
      setSearchStatus("Choisissez une destination pour voir les propositions d'itineraire.");
      return;
    }

    const deltaByPreference = { fastest: 0, balanced: 2, economy: 4 };

    const nextRoutes = routeOptions.map((route, index) => ({
      ...route,
      duration: updateDuration(route.duration, deltaByPreference[preference] + index),
      descriptor: `${preferenceCopy[preference]} via ${normalizedDestination}`,
    }));

    setDisplayedRoutes(nextRoutes);
    setActiveRouteId(nextRoutes[0]?.id ?? null);
    setShowDestinationSuggestions(false);
    setSearchStatusTone("success");
    setSearchStatus(
      `${nextRoutes.length} options trouvees de ${normalizedOrigin || "votre position"} vers ${normalizedDestination}.`,
    );
  }

  function handleSelectDestination(suggestion) {
    setDestination(`${suggestion.primary} ${suggestion.secondary}`.trim());
    setShowDestinationSuggestions(false);
    setSearchStatusTone("neutral");
    setSearchStatus(`Destination selectionnee: ${suggestion.primary}, ${suggestion.secondary}.`);
  }

  async function handleQuickReport(category) {
    setIsSubmittingReport(true);

    try {
      const payload = await api.createReport({
        type: reportLabelToApiType(category.label),
        location: destination.trim() || "Position actuelle",
        description: `Signalement rapide: ${category.label}`,
      });

      setReports((currentReports) => [payload, ...currentReports]);
      setReportStatus(`Signalement ${category.label.toLowerCase()} envoye.`);
      setShowReportSheet(false);
    } catch (error) {
      setReportStatus(error.message);
    } finally {
      setIsSubmittingReport(false);
    }
  }

  return (
    <section className="driver-screen">
      <div className="driver-map-layer">
        <MapContainer key={mapCenter.join(",")} center={mapCenter} zoom={13} scrollWheelZoom className="driver-map">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Polyline positions={routePolyline} pathOptions={{ color: "#5b16d0", weight: 7, opacity: 0.95 }}>
            <Popup>Meilleur itineraire propose</Popup>
          </Polyline>

          {alertZones.map((zone) => (
            <Circle
              key={zone.id}
              center={zone.center}
              radius={zone.radius}
              pathOptions={{ ...zoneStyles[zone.tone], fillOpacity: 0.12, weight: 2 }}
            >
              <Popup>{zone.label}</Popup>
            </Circle>
          ))}

          {mapMarkers.map((marker) => (
            <CircleMarker
              key={marker.id}
              center={marker.position}
              radius={10}
              pathOptions={{ ...markerStyles[marker.tone], weight: 2 }}
            >
              <Popup>
                <strong>{marker.label}</strong>
                <br />
                {marker.detail}
              </Popup>
            </CircleMarker>
          ))}

          {userPosition ? (
            <CircleMarker center={userPosition} radius={12} pathOptions={{ ...markerStyles.primary, weight: 3 }}>
              <Popup>Votre position actuelle</Popup>
            </CircleMarker>
          ) : null}
        </MapContainer>

        <div className="driver-topbar">
          <button type="button" className="map-fab map-fab-square" aria-label="Menu principal">
            <span className="hamburger-lines" />
          </button>
          <Link to="/ministere" className="map-floating-link">
            Admin Ministere
          </Link>
        </div>

        {activeRoute ? (
          <div className="route-banner">
            <span className="route-banner-distance">{activeRoute.duration}</span>
            <strong>{destination || "Route de Fann"}</strong>
          </div>
        ) : null}

        <div className="driver-side-controls">
          <div className="speed-pod">
            <strong>0</strong>
            <span>km/h</span>
          </div>
          <button
            type="button"
            className="map-fab map-fab-warning"
            onClick={() => setShowReportSheet((current) => !current)}
            aria-label="Ouvrir le panneau de signalement"
          >
            +
          </button>
        </div>

        <section className="driver-sheet">
          <div className="sheet-grabber" />

          <form className="waze-search-form" onSubmit={handleCalculateRoute}>
            <div className="waze-search-row">
              <span className="search-glass" aria-hidden="true" />
              <input
                type="text"
                className="waze-search-input"
                placeholder="Votre position"
                value={origin}
                onChange={(event) => setOrigin(event.target.value)}
              />
              <button type="button" className="mic-button" onClick={handleUseCurrentLocation}>
                Fixer
              </button>
            </div>

            <div className="waze-search-row">
              <span className="search-glass" aria-hidden="true" />
              <div className="autocomplete-field waze-destination-field">
                <input
                  type="text"
                  className="waze-search-input"
                  placeholder="Ou va-t-on ?"
                  value={destination}
                  onChange={(event) => {
                    setDestination(event.target.value);
                    setShowDestinationSuggestions(true);
                  }}
                  onFocus={() => setShowDestinationSuggestions(true)}
                  onBlur={() => {
                    window.setTimeout(() => {
                      setShowDestinationSuggestions(false);
                    }, 120);
                  }}
                />

                {showDestinationSuggestions && filteredDestinationSuggestions.length > 0 ? (
                  <div className="suggestions-panel" role="listbox" aria-label="Suggestions de destination">
                    {filteredDestinationSuggestions.map((suggestion) => (
                      <button
                        key={suggestion.id}
                        type="button"
                        className="suggestion-item"
                        onMouseDown={() => handleSelectDestination(suggestion)}
                      >
                        <span
                          className={
                            suggestion.kind === "recent"
                              ? "suggestion-icon suggestion-icon-recent"
                              : "suggestion-icon suggestion-icon-place"
                          }
                          aria-hidden="true"
                        />
                        <span className="suggestion-copy">
                          <strong>{suggestion.primary}</strong>
                          <small>{suggestion.secondary}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="driver-actions-row">
              <select value={preference} onChange={(event) => setPreference(event.target.value)} className="driver-select">
                <option value="fastest">Eviter</option>
                <option value="balanced">Equilibre</option>
                <option value="economy">Eco</option>
              </select>
              <button type="submit" className="driver-primary-cta">
                Calculer le trajet
              </button>
            </div>
          </form>

          <div className="quick-destination-grid">
            {quickDestinations.map((item) => (
              <button key={item.id} type="button" className="quick-destination-card">
                <strong>{item.label}</strong>
                <span>{item.subtitle}</span>
              </button>
            ))}
          </div>

          {searchStatus ? (
            <p
              className={
                searchStatusTone === "error"
                  ? "helper-text search-feedback search-feedback-error"
                  : "helper-text search-feedback search-feedback-success"
              }
            >
              {searchStatus}
            </p>
          ) : null}

          <div className="route-choice-list">
            {displayedRoutes.map((route) => (
              <button
                key={route.id}
                type="button"
                className={route.id === activeRouteId ? "route-choice route-choice-active" : "route-choice"}
                onClick={() => setActiveRouteId(route.id)}
              >
                <div className="route-choice-main">
                  <strong>{route.duration}</strong>
                  <span>{route.distance}</span>
                </div>
                <p>{route.descriptor}</p>
              </button>
            ))}
          </div>

          <div className="driver-footer-row">
            <button type="button" className="driver-secondary-cta">
              Partir plus tard
            </button>
            <button type="button" className="driver-go-cta">
              Y aller
            </button>
          </div>

          <div className="road-feed">
            <div className="road-feed-card">
              <strong>{alerts.length}</strong>
              <span>alertes officielles</span>
            </div>
            <div className="road-feed-card">
              <strong>{reports.length}</strong>
              <span>signalements recents</span>
            </div>
          </div>
        </section>

        {showReportSheet ? (
          <section className="report-sheet">
            <div className="panel-heading">
              <h3>Que voyez-vous ?</h3>
              <button type="button" className="sheet-close" onClick={() => setShowReportSheet(false)}>
                ×
              </button>
            </div>

            <div className="report-category-grid">
              {reportCategories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className="report-category-card"
                  onClick={() => handleQuickReport(category)}
                  disabled={isSubmittingReport}
                >
                  <span className="report-category-icon">{renderReportGlyph(category.icon)}</span>
                  <span>{category.label}</span>
                </button>
              ))}
            </div>

            {reportStatus ? <p className="helper-text search-feedback search-feedback-success">{reportStatus}</p> : null}
          </section>
        ) : null}
      </div>
    </section>
  );
}
