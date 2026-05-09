import { useEffect } from "react";
import L from "leaflet";
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

const defaultCenter = [14.7065, -17.4677];

const selectionIcon = new L.DivIcon({
  className: "custom-map-pin",
  html: '<div class="custom-map-pin-core"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

function SelectedZoneViewport({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.flyTo([center.lat, center.lng], Math.max(map.getZoom(), 14), {
        animate: true,
        duration: 0.35,
      });
    }
  }, [map, center]);

  return null;
}

function ZoneSelectionEvents({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      });
    },
  });

  return null;
}

export function AlertZonePicker({ value, onSelect }) {
  const mapCenter = value?.center ? [value.center.lat, value.center.lng] : defaultCenter;

  return (
    <div className="alert-zone-map-shell">
      <MapContainer center={mapCenter} zoom={13} scrollWheelZoom className="alert-zone-map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <SelectedZoneViewport center={value?.center ?? null} />
        <ZoneSelectionEvents onSelect={onSelect} />

        {value?.center ? (
          <>
            <Circle
              center={[value.center.lat, value.center.lng]}
              radius={value.radiusMeters}
              pathOptions={{ color: "#0369a1", fillColor: "#38bdf8", fillOpacity: 0.18, weight: 2 }}
            />
            <Marker position={[value.center.lat, value.center.lng]} icon={selectionIcon} />
          </>
        ) : null}
      </MapContainer>
    </div>
  );
}
