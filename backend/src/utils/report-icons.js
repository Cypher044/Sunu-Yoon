const TYPE_TO_ICON = {
  embouteillage: "traffic",
  police: "police",
  accident: "accident",
  danger: "danger",
  obstacle: "cone",
  travaux: "barrier",
  "route-fermee": "barrier",
  "voie-bloquee": "cone",
  "voie-rouverte": "place",
  "probleme-carte": "map-problem",
  "mauvais-temps": "weather",
  "prix-carburant": "fuel",
  assistance: "assistance",
  lieu: "place",
  debogage: "bug",
};

export const VALID_REPORT_ICON_KEYS = new Set(Object.values(TYPE_TO_ICON));

export function normalizeReportType(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolveReportIconKey(typeOrKey) {
  const normalized = normalizeReportType(typeOrKey);
  return TYPE_TO_ICON[normalized] ?? (VALID_REPORT_ICON_KEYS.has(normalized) ? normalized : "danger");
}
