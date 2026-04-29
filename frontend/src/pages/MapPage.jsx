import { useMemo, useState } from "react";
import {
  Circle,
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
} from "react-leaflet";
import {
  alertZones,
  destinationSuggestions,
  mapMarkers,
  routeOptions,
  routePolyline,
} from "../data/mockData";

const defaultCenter = [14.7065, -17.4677];

const zoneStyles = {
  success: {
    fillColor: "#22c55e",
    color: "#86efac",
  },
  warning: {
    fillColor: "#f59e0b",
    color: "#fde68a",
  },
  danger: {
    fillColor: "#ef4444",
    color: "#fecdd3",
  },
};

const markerStyles = {
  success: {
    fillColor: "#22c55e",
    color: "#dcfce7",
  },
  warning: {
    fillColor: "#f59e0b",
    color: "#fef3c7",
  },
  danger: {
    fillColor: "#ef4444",
    color: "#ffe4e6",
  },
  primary: {
    fillColor: "#38bdf8",
    color: "#e0f2fe",
  },
};

const preferenceCopy = {
  fastest: "Trajet optimise pour le temps de parcours",
  balanced: "Trajet equilibre entre fluidite et distance",
  economy: "Trajet sans peage privilegie",
};

function formatCoordinates(latitude, longitude) {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

function updateDuration(duration, delta) {
  const baseValue = Number.parseInt(duration, 10);
  return `${baseValue + delta} min`;
}

export function MapPage() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [preference, setPreference] = useState("fastest");
  const [isLocating, setIsLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState("");
  const [searchStatus, setSearchStatus] = useState("");
  const [userPosition, setUserPosition] = useState(null);
  const [displayedRoutes, setDisplayedRoutes] = useState(routeOptions);
  const [activeRouteId, setActiveRouteId] = useState(routeOptions[0]?.id ?? null);
  const [showDestinationSuggestions, setShowDestinationSuggestions] = useState(false);

  const mapCenter = useMemo(() => userPosition ?? defaultCenter, [userPosition]);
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
        setOrigin(`Ma position actuelle (${formatCoordinates(coords.latitude, coords.longitude)})`);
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
      setSearchStatus("Choisissez un point de depart ou utilisez votre position actuelle.");
      return;
    }

    if (!normalizedDestination) {
      setSearchStatus("Saisissez une destination pour calculer un trajet.");
      return;
    }

    const deltaByPreference = {
      fastest: 0,
      balanced: 3,
      economy: 6,
    };

    const nextRoutes = routeOptions.map((route, index) => ({
      ...route,
      duration: updateDuration(route.duration, deltaByPreference[preference] + index),
      descriptor: `${preferenceCopy[preference]} entre ${normalizedOrigin || "votre position"} et ${normalizedDestination}`,
    }));

    setDisplayedRoutes(nextRoutes);
    setActiveRouteId(nextRoutes[0]?.id ?? null);
    setShowDestinationSuggestions(false);
    setSearchStatus(
      `${nextRoutes.length} itineraires proposes de ${normalizedOrigin || "votre position actuelle"} vers ${normalizedDestination}.`,
    );
  }

  function handleSelectDestination(suggestion) {
    setDestination(`${suggestion.primary} ${suggestion.secondary}`.trim());
    setShowDestinationSuggestions(false);
    setSearchStatus(`Destination selectionnee: ${suggestion.primary}, ${suggestion.secondary}.`);
  }

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Navigation</p>
          <h2>Carte et recherche de trajet</h2>
        </div>
      </header>

      <div className="map-layout">
        <section className="panel form-panel">
          <div className="panel-heading">
            <h3>Rechercher un itineraire</h3>
            <span>Prototype UI</span>
          </div>

          <form className="search-form" onSubmit={handleCalculateRoute}>
            <label>
              Point de depart
              <input
                type="text"
                placeholder="Ex: Medina"
                value={origin}
                onChange={(event) => setOrigin(event.target.value)}
              />
            </label>

            <button
              type="button"
              className="secondary-button"
              onClick={handleUseCurrentLocation}
              disabled={isLocating}
            >
              {isLocating ? "Localisation..." : "Utiliser ma position actuelle"}
            </button>

            {locationStatus ? <p className="helper-text">{locationStatus}</p> : null}

            <label>
              Destination
              <div className="autocomplete-field">
                <input
                  type="text"
                  placeholder="Ex: Plateau"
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
            </label>

            <label>
              Preference
              <select value={preference} onChange={(event) => setPreference(event.target.value)}>
                <option value="fastest">Le plus rapide</option>
                <option value="balanced">Equilibre</option>
                <option value="economy">Sans peage</option>
              </select>
            </label>

            <button type="submit" className="primary-button">
              Calculer le trajet
            </button>

            {searchStatus ? <p className="helper-text search-feedback">{searchStatus}</p> : null}
          </form>
        </section>

        <section className="panel map-panel">
          <div className="panel-heading">
            <h3>Zone cartographique</h3>
            <span>{userPosition ? "Position detectee" : "Dakar"}</span>
          </div>

          <div className="map-shell">
            <MapContainer
              key={mapCenter.join(",")}
              center={mapCenter}
              zoom={12}
              scrollWheelZoom
              className="leaflet-map"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <Polyline
                positions={routePolyline}
                pathOptions={{ color: "#38bdf8", weight: 6, opacity: 0.8 }}
              >
                <Popup>Itineraire principal propose</Popup>
              </Polyline>

              {alertZones.map((zone) => (
                <Circle
                  key={zone.id}
                  center={zone.center}
                  radius={zone.radius}
                  pathOptions={{
                    ...zoneStyles[zone.tone],
                    fillOpacity: 0.18,
                    weight: 2,
                  }}
                >
                  <Popup>{zone.label}</Popup>
                </Circle>
              ))}

              {mapMarkers.map((marker) => (
                <CircleMarker
                  key={marker.id}
                  center={marker.position}
                  radius={10}
                  pathOptions={{
                    ...markerStyles[marker.tone],
                    weight: 2,
                  }}
                >
                  <Popup>
                    <strong>{marker.label}</strong>
                    <br />
                    {marker.detail}
                  </Popup>
                </CircleMarker>
              ))}

              {userPosition ? (
                <CircleMarker
                  center={userPosition}
                  radius={11}
                  pathOptions={{
                    ...markerStyles.primary,
                    weight: 3,
                  }}
                >
                  <Popup>Votre position actuelle</Popup>
                </CircleMarker>
              ) : null}
            </MapContainer>

            <div className="map-overlay">
              <span className="chip chip-primary">Ma position</span>
              <span className="chip chip-danger">Incident critique</span>
              <span className="chip chip-warning">Trafic dense</span>
              <span className="chip chip-success">Alerte officielle</span>
            </div>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <h3>Itineraires proposes</h3>
          <span>{displayedRoutes.length} options</span>
        </div>
        <div className="route-grid">
          {displayedRoutes.map((route) => (
            <article
              key={route.id}
              className={route.id === activeRouteId ? "route-card route-card-active" : "route-card"}
            >
              <h4>{route.title}</h4>
              <p>
                {route.duration} - {route.distance}
              </p>
              <small>{route.descriptor}</small>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
