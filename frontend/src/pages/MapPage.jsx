import React, { useEffect, useMemo, useState } from "react";
import {
  Circle,
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Link } from "react-router-dom";
import { ReportIcon } from "../components/ReportIcon";
import { api } from "../lib/api";
import {
  alertZones,
  destinationSuggestions,
  mapMarkers,
  quickDestinations,
  reportCategories,
  routeOptions,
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

const placeIcon = new L.DivIcon({
  className: "custom-map-pin",
  html: '<div class="custom-map-pin-core"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

function formatCoordinates(latitude, longitude) {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

function formatMinutes(seconds) {
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}

function formatDistance(meters) {
  const kilometers = meters / 1000;
  return `${kilometers.toFixed(1).replace(".", ",")} km`;
}

function reportLabelToApiType(label) {
  return label.toLowerCase().replace(/\s+/g, "-");
}

function normalizeSearchValue(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getAlertZoneTone(type) {
  if (type === "fermeture") {
    return "danger";
  }

  if (type === "deviation" || type === "travaux") {
    return "warning";
  }

  return "success";
}

function MapViewportController({ routeCoordinates, originCoordinates, destinationCoordinates }) {
  const map = useMap();

  useEffect(() => {
    if (routeCoordinates?.length) {
      map.fitBounds(routeCoordinates, { padding: [60, 60] });
      return;
    }

    if (destinationCoordinates) {
      map.setView(destinationCoordinates, 15, { animate: true });
      return;
    }

    if (originCoordinates) {
      map.setView(originCoordinates, 15, { animate: true });
    }
  }, [map, routeCoordinates, originCoordinates, destinationCoordinates]);

  return null;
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
  const [originPlace, setOriginPlace] = useState(null);
  const [destinationPlace, setDestinationPlace] = useState(null);
  const [originSuggestions, setOriginSuggestions] = useState([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState([]);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestinationSuggestions, setShowDestinationSuggestions] = useState(false);
  const [isSearchingOrigin, setIsSearchingOrigin] = useState(false);
  const [isSearchingDestination, setIsSearchingDestination] = useState(false);
  const [displayedRoutes, setDisplayedRoutes] = useState(routeOptions);
  const [activeRouteId, setActiveRouteId] = useState(routeOptions[0]?.id ?? null);
  const [activeRouteCoordinates, setActiveRouteCoordinates] = useState([]);
  const [showReportSheet, setShowReportSheet] = useState(false);
  const [reportStatus, setReportStatus] = useState("");
  const [alerts, setAlerts] = useState([]);
  const [reports, setReports] = useState([]);
  const [isResolvingRoute, setIsResolvingRoute] = useState(false);
  const [userReports, setUserReports] = useState(() => {
    const saved = localStorage.getItem("sunu-yoon-user-reports");
    return saved ? JSON.parse(saved) : [];
  });
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const localPlaceSuggestions = useMemo(
    () =>
      destinationSuggestions.map((item) => ({
        id: item.id,
        name: item.primary,
        displayName: `${item.primary}, ${item.secondary}`,
        lat: item.lat,
        lon: item.lon,
        type: item.kind === "recent" ? "house" : "place",
      })),
    [],
  );

  const activeRoute = displayedRoutes.find((route) => route.id === activeRouteId) ?? displayedRoutes[0];
  const originCoordinates = originPlace?.coordinates ?? userPosition ?? null;
  const destinationCoordinates = destinationPlace?.coordinates ?? null;
  const visibleAlertZones = useMemo(() => {
    const officialZones = alerts
      .filter((alert) => alert.zone?.center)
      .map((alert) => ({
        id: alert.id,
        tone: getAlertZoneTone(alert.type),
        center: [alert.zone.center.lat, alert.zone.center.lng],
        radius: alert.zone.radiusMeters,
        title: alert.title,
        location: alert.location,
        description: alert.description,
      }));

    if (officialZones.length > 0) {
      return officialZones;
    }

    return alertZones.map((zone) => ({
      ...zone,
      title: zone.label,
      location: zone.label,
      description: null,
    }));
  }, [alerts]);

  function findLocalSuggestions(query) {
    const normalizedQuery = normalizeSearchValue(query);

    if (normalizedQuery.length < 2) {
      return [];
    }

    return localPlaceSuggestions
      .filter((item) => normalizeSearchValue(`${item.name} ${item.displayName}`).includes(normalizedQuery))
      .slice(0, 6);
  }

  useEffect(() => {
    localStorage.setItem("sunu-yoon-user-reports", JSON.stringify(userReports));
  }, [userReports]);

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

  useEffect(() => {
    if (!showOriginSuggestions || origin.trim().length < 2) {
      setOriginSuggestions([]);
      return undefined;
    }

    const timeoutId = setTimeout(async () => {
      setIsSearchingOrigin(true);
      try {
        const results = await api.searchPlaces(origin.trim());
        setOriginSuggestions(results);
      } catch (error) {
        setOriginSuggestions([]);
        setSearchStatusTone("error");
        setSearchStatus(error.message);
      } finally {
        setIsSearchingOrigin(false);
      }
    }, 700);

    return () => clearTimeout(timeoutId);
  }, [origin, showOriginSuggestions]);

  useEffect(() => {
    if (!showDestinationSuggestions || destination.trim().length < 2) {
      setDestinationSuggestions([]);
      return undefined;
    }

    const timeoutId = setTimeout(async () => {
      setIsSearchingDestination(true);
      try {
        const results = await api.searchPlaces(destination.trim());
        setDestinationSuggestions(results);
      } catch (error) {
        setDestinationSuggestions([]);
        setSearchStatusTone("error");
        setSearchStatus(error.message);
      } finally {
        setIsSearchingDestination(false);
      }
    }, 700);

    return () => clearTimeout(timeoutId);
  }, [destination, showDestinationSuggestions]);

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationStatus("La geolocalisation n'est pas disponible sur cet appareil.");
      return;
    }

    setIsLocating(true);
    setLocationStatus("Recherche de votre position...");

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const nextPosition = [coords.latitude, coords.longitude];
        setUserPosition(nextPosition);

        try {
          const reverse = await api.reverseSearch(coords.latitude, coords.longitude);
          setOrigin(reverse.name);
          setOriginPlace({
            name: reverse.name,
            displayName: reverse.displayName,
            coordinates: [reverse.lat, reverse.lon],
          });
        } catch {
          setOrigin(`Votre position (${formatCoordinates(coords.latitude, coords.longitude)})`);
          setOriginPlace({
            name: "Votre position",
            displayName: formatCoordinates(coords.latitude, coords.longitude),
            coordinates: nextPosition,
          });
        }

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

  function handleSelectOrigin(place) {
    setOrigin(place.name);
    setOriginPlace({
      name: place.name,
      displayName: place.displayName,
      coordinates: [place.lat, place.lon],
    });
    setShowOriginSuggestions(false);
    setSearchStatusTone("neutral");
    setSearchStatus(`Depart selectionne: ${place.name}.`);
  }

  function handleSelectDestination(place) {
    setDestination(place.name);
    setDestinationPlace({
      name: place.name,
      displayName: place.displayName,
      coordinates: [place.lat, place.lon],
    });
    setShowDestinationSuggestions(false);
    setSearchStatusTone("neutral");
    setSearchStatus(`Destination selectionnee: ${place.name}.`);
  }

  async function handleCalculateRoute(event) {
    event.preventDefault();

    setIsResolvingRoute(true);

    let start = originCoordinates;
    let end = destinationCoordinates;

    if (!start) {
      if (origin.trim().length >= 2) {
        setSearchStatusTone("neutral");
        setSearchStatus("Recherche Nominatim du point de depart...");

        try {
          const originResults = await api.searchPlaces(origin.trim());
          if (originResults.length > 0) {
            const firstOrigin = originResults[0];
            setOriginPlace({
              name: firstOrigin.name,
              displayName: firstOrigin.displayName,
              coordinates: [firstOrigin.lat, firstOrigin.lon],
            });
            start = [firstOrigin.lat, firstOrigin.lon];
            setOrigin(firstOrigin.name);
          }
        } catch (error) {
          setSearchStatusTone("error");
          setSearchStatus(error.message);
          setIsResolvingRoute(false);
          return;
        }
      }

      if (!start) {
        setSearchStatusTone("error");
        setSearchStatus("Choisissez un point de depart ou utilisez votre position actuelle.");
        setIsResolvingRoute(false);
        return;
      }
    }

    if (!end && destination.trim()) {
      setSearchStatusTone("neutral");
      setSearchStatus("Recherche Nominatim de la destination...");

      try {
        const destinationResults = await api.searchPlaces(destination.trim());
        if (destinationResults.length > 0) {
          const firstDestination = destinationResults[0];
          setDestinationPlace({
            name: firstDestination.name,
            displayName: firstDestination.displayName,
            coordinates: [firstDestination.lat, firstDestination.lon],
          });
          end = [firstDestination.lat, firstDestination.lon];
          setDestination(firstDestination.name);
        }
      } catch (error) {
        setSearchStatusTone("error");
        setSearchStatus(error.message);
        setIsResolvingRoute(false);
        return;
      }
    }

    if (!end) {
      setSearchStatusTone("error");
      setSearchStatus("Nominatim n'a pas encore renvoye de destination exploitable.");
      setIsResolvingRoute(false);
      return;
    }

    try {
      const result = await api.calculateRoute({
        startLat: start[0],
        startLng: start[1],
        endLat: end[0],
        endLng: end[1],
        preference,
        alternatives: true,
      });

      const nextRoutes = result.routes.map((route, index) => ({
        id: route.id,
        title: index === 0 ? "Meilleur itineraire" : `Alternative ${index}`,
        duration: formatMinutes(route.durationSeconds),
        distance: formatDistance(route.distanceMeters),
        descriptor: route.summary || "Trajet calcule via OSRM",
        polyline: route.geometry,
        durationSeconds: route.durationSeconds,
        distanceMeters: route.distanceMeters,
      }));

      setDisplayedRoutes(nextRoutes);
      setActiveRouteId(nextRoutes[0]?.id ?? null);
      setActiveRouteCoordinates(nextRoutes[0]?.polyline ?? []);
      setSearchStatusTone("success");
      setSearchStatus(
        `${nextRoutes.length} itineraire(s) trouve(s). ${nextRoutes[0]?.distance} en ${nextRoutes[0]?.duration}.`,
      );
    } catch (error) {
      setSearchStatusTone("error");
      setSearchStatus(error.message);
    } finally {
      setIsResolvingRoute(false);
    }
  }

  async function handleQuickReport(category) {
    setIsSubmittingReport(true);

    try {
      const newReport = {
        id: `USER-${Date.now()}`,
        type: category.label,
        location: destination.trim() || "Position actuelle",
        position: userPosition || defaultCenter,
        iconKey: category.icon,
        timestamp: new Date().toISOString(),
        status: "active",
      };

      setUserReports((currentReports) => [newReport, ...currentReports]);

      try {
        const payload = await api.createReport({
          type: reportLabelToApiType(category.label),
          iconKey: category.icon,
          location: destination.trim() || "Position actuelle",
          description: `Signalement rapide: ${category.label}`,
        });
        setReports((currentReports) => [payload, ...currentReports]);
      } catch {
        // no-op
      }

      setReportStatus(`Signalement ${category.label.toLowerCase()} ajoute a la carte.`);
      setShowReportSheet(false);
    } catch (error) {
      setReportStatus(error.message);
    } finally {
      setIsSubmittingReport(false);
    }
  }

  function handleStartNavigation() {
    if (!activeRoute?.polyline?.length) {
      setSearchStatusTone("error");
      setSearchStatus("Veuillez d'abord calculer un itineraire.");
      return;
    }

    setActiveRouteCoordinates(activeRoute.polyline);
    setSearchStatusTone("success");
    setSearchStatus(`Navigation demarree vers ${destinationPlace?.name ?? destination} via ${activeRoute.title}.`);
  }

  return (
    <section className="driver-screen">
      <div className="driver-map-layer">
        <MapContainer center={originCoordinates ?? defaultCenter} zoom={13} scrollWheelZoom className="driver-map">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapViewportController
            routeCoordinates={activeRouteCoordinates}
            originCoordinates={originCoordinates}
            destinationCoordinates={destinationCoordinates}
          />

          {activeRouteCoordinates.length ? (
            <Polyline positions={activeRouteCoordinates} pathOptions={{ color: "#5b16d0", weight: 7, opacity: 0.95 }}>
              <Popup>Trajet calcule</Popup>
            </Polyline>
          ) : (
            <Polyline positions={routeOptions[0] ? [[14.6928, -17.4467], [14.7005, -17.4533], [14.7116, -17.4621], [14.7222, -17.4708]] : []} pathOptions={{ color: "#5b16d0", weight: 7, opacity: 0.4 }} />
          )}

          {originCoordinates ? (
            <Marker position={originCoordinates} icon={placeIcon}>
              <Popup>
                <strong>Depart</strong>
                <br />
                {originPlace?.displayName ?? origin}
              </Popup>
            </Marker>
          ) : null}

          {destinationCoordinates ? (
            <Marker position={destinationCoordinates} icon={placeIcon}>
              <Popup>
                <strong>Destination</strong>
                <br />
                {destinationPlace?.displayName ?? destination}
              </Popup>
            </Marker>
          ) : null}

          {visibleAlertZones.map((zone) => (
            <Circle
              key={zone.id}
              center={zone.center}
              radius={zone.radius}
              pathOptions={{ ...zoneStyles[zone.tone], fillOpacity: 0.12, weight: 2 }}
            >
              <Popup>
                <strong>{zone.title}</strong>
                <br />
                {zone.location}
                {zone.description ? (
                  <>
                    <br />
                    {zone.description}
                  </>
                ) : null}
              </Popup>
            </Circle>
          ))}

          {mapMarkers.map((marker) => (
            <CircleMarker key={marker.id} center={marker.position} radius={10} pathOptions={{ ...markerStyles[marker.tone], weight: 2 }}>
              <Popup>
                <strong>{marker.label}</strong>
                <br />
                {marker.detail}
              </Popup>
            </CircleMarker>
          ))}

          {userReports.map((report) => (
            <React.Fragment key={report.id}>
              <CircleMarker center={report.position} radius={8} pathOptions={{ fillColor: "#ff6b6b", color: "#ffffff", weight: 2, fillOpacity: 0.9 }}>
                <Popup>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ marginBottom: "0.5rem" }}>
                      <ReportIcon type={report.type} iconKey={report.iconKey} className="report-row-svg" />
                    </div>
                    <strong>{report.type}</strong>
                    <br />
                    <small>{report.location}</small>
                  </div>
                </Popup>
              </CircleMarker>
            </React.Fragment>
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
            <strong>{destinationPlace?.name ?? destination ?? "Route"}</strong>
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
              <div className="autocomplete-field waze-destination-field">
                <input
                  type="text"
                  className="waze-search-input"
                  placeholder="Votre position"
                  value={origin}
                  onChange={(event) => {
                    setOrigin(event.target.value);
                    setOriginPlace(null);
                    setShowOriginSuggestions(true);
                  }}
                  onFocus={() => setShowOriginSuggestions(true)}
                  onBlur={() => window.setTimeout(() => setShowOriginSuggestions(false), 120)}
                />

                {showOriginSuggestions && (originSuggestions.length > 0 || isSearchingOrigin) ? (
                  <div className="suggestions-panel" role="listbox" aria-label="Suggestions de depart">
                    {isSearchingOrigin ? <div className="suggestion-item suggestion-status">Recherche...</div> : null}
                    {originSuggestions.map((suggestion) => (
                      <button key={`${suggestion.lat}-${suggestion.lon}`} type="button" className="suggestion-item" onMouseDown={() => handleSelectOrigin(suggestion)}>
                        <span className={suggestion.type === "house" ? "suggestion-icon suggestion-icon-recent" : "suggestion-icon suggestion-icon-place"} aria-hidden="true" />
                        <span className="suggestion-copy">
                          <strong>{suggestion.name}</strong>
                          <small>{suggestion.displayName}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <button type="button" className="mic-button" onClick={handleUseCurrentLocation} disabled={isLocating}>
                {isLocating ? "..." : "Fixer"}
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
                    setDestinationPlace(null);
                    setShowDestinationSuggestions(true);
                  }}
                  onFocus={() => setShowDestinationSuggestions(true)}
                  onBlur={() => window.setTimeout(() => setShowDestinationSuggestions(false), 120)}
                />

                {showDestinationSuggestions && (destinationSuggestions.length > 0 || isSearchingDestination) ? (
                  <div className="suggestions-panel" role="listbox" aria-label="Suggestions de destination">
                    {isSearchingDestination ? <div className="suggestion-item suggestion-status">Recherche...</div> : null}
                    {destinationSuggestions.map((suggestion) => (
                      <button key={`${suggestion.lat}-${suggestion.lon}`} type="button" className="suggestion-item" onMouseDown={() => handleSelectDestination(suggestion)}>
                        <span className={suggestion.type === "house" ? "suggestion-icon suggestion-icon-recent" : "suggestion-icon suggestion-icon-place"} aria-hidden="true" />
                        <span className="suggestion-copy">
                          <strong>{suggestion.name}</strong>
                          <small>{suggestion.displayName}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="driver-actions-row">
              <select value={preference} onChange={(event) => setPreference(event.target.value)} className="driver-select">
                <option value="fastest">Rapide</option>
                <option value="balanced">Equilibre</option>
                <option value="economy">Eco</option>
              </select>
              <button type="submit" className="driver-primary-cta">
                {isResolvingRoute ? "Recherche..." : "Calculer le trajet"}
              </button>
            </div>
          </form>

          <div className="quick-destination-grid">
            {quickDestinations.map((item) => (
              <button
                key={item.id}
                type="button"
                className="quick-destination-card"
                onClick={() => {
                  const localMatch = localPlaceSuggestions.find(
                    (place) => normalizeSearchValue(place.name) === normalizeSearchValue(item.subtitle),
                  );

                  if (localMatch) {
                    handleSelectDestination(localMatch);
                  } else {
                    setDestination(item.subtitle);
                    setShowDestinationSuggestions(true);
                    setDestinationSuggestions(findLocalSuggestions(item.subtitle));
                  }
                }}
              >
                <strong>{item.label}</strong>
                <span>{item.subtitle}</span>
              </button>
            ))}
          </div>

          {locationStatus ? <p className="helper-text search-feedback search-feedback-success">{locationStatus}</p> : null}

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
                onClick={() => {
                  setActiveRouteId(route.id);
                  if (route.polyline) {
                    setActiveRouteCoordinates(route.polyline);
                  }
                }}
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
            <button type="button" className="driver-go-cta" onClick={handleStartNavigation}>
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
            <div className="sheet-grabber" />
            <div className="panel-heading">
              <h3>Que voyez-vous ?</h3>
              <button
                type="button"
                className="sheet-close"
                onClick={() => setShowReportSheet(false)}
                aria-label="Fermer le panneau de signalement"
              >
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
                  <span className="report-category-icon">
                    <ReportIcon type={category.id} iconKey={category.icon} className="icon-svg" />
                  </span>
                  <span>{category.label}</span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {reportStatus ? <div className="floating-report-status">{reportStatus}</div> : null}
      </div>
    </section>
  );
}
