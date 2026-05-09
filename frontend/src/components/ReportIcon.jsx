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

export function normalizeReportType(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolveReportIcon(type) {
  return TYPE_TO_ICON[normalizeReportType(type)] ?? "danger";
}

export function ReportIcon({ type, iconKey, className = "icon-svg" }) {
  const icon = iconKey || resolveReportIcon(type);

  switch (icon) {
    case "traffic":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="28" width="20" height="16" rx="4" fill="#ef4444" stroke="#111827" strokeWidth="2.5" />
          <rect x="23" y="20" width="20" height="16" rx="4" fill="#f97316" stroke="#111827" strokeWidth="2.5" />
          <rect x="36" y="12" width="18" height="16" rx="4" fill="#facc15" stroke="#111827" strokeWidth="2.5" />
          <circle cx="16" cy="46" r="3.5" fill="#111827" />
          <circle cx="26" cy="46" r="3.5" fill="#111827" />
          <circle cx="29" cy="38" r="3.5" fill="#111827" />
          <circle cx="39" cy="38" r="3.5" fill="#111827" />
          <circle cx="41" cy="30" r="3.5" fill="#111827" />
          <circle cx="50" cy="30" r="3.5" fill="#111827" />
        </svg>
      );
    case "police":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="34" r="14" fill="#f2c6a0" stroke="#111827" strokeWidth="2.5" />
          <path d="M18 28c2-10 26-10 28 0v5H18z" fill="#2563eb" stroke="#111827" strokeWidth="2.5" />
          <rect x="22" y="20" width="20" height="8" rx="4" fill="#60a5fa" stroke="#111827" strokeWidth="2.5" />
          <circle cx="32" cy="24" r="2.5" fill="#fff" />
          <path d="M24 46c2 4 14 4 16 0" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "accident":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 38l10-8 8 8-10 8z" fill="#22c55e" stroke="#111827" strokeWidth="2.5" />
          <path d="M30 26l10 8-8 8-10-8z" fill="#ef4444" stroke="#111827" strokeWidth="2.5" />
          <path d="M30 20l3 6 7 1-5 4 1 7-6-3-6 3 1-7-5-4 7-1z" fill="#fbbf24" stroke="#111827" strokeWidth="2.5" />
        </svg>
      );
    case "danger":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 10l22 40H10z" fill="#facc15" stroke="#111827" strokeWidth="2.5" />
          <path d="M32 24v12" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="42" r="2.8" fill="#111827" />
        </svg>
      );
    case "barrier":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="14" y="24" width="36" height="12" rx="3" fill="#fff" stroke="#111827" strokeWidth="2.5" />
          <path d="M16 34l10-8M28 34l10-8M40 34l8-6" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M20 36v12M44 36v12" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "cone":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 12l14 34H18z" fill="#f97316" stroke="#111827" strokeWidth="2.5" />
          <path d="M25 28h14M22 36h20" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="16" y="46" width="32" height="6" rx="3" fill="#111827" />
        </svg>
      );
    case "map-problem":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 18l12-4 12 4 12-4v30l-12 4-12-4-12 4z" fill="#e5e7eb" stroke="#111827" strokeWidth="2.5" />
          <path d="M26 14v30M38 18v30" stroke="#111827" strokeWidth="2" />
          <circle cx="44" cy="22" r="8" fill="#ef4444" stroke="#fff" strokeWidth="2.5" />
          <path d="M44 18v6" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="44" cy="27" r="1.6" fill="#fff" />
        </svg>
      );
    case "weather":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M20 40c-6 0-10-4-10-9s4-9 9-9c1-7 7-12 14-12 8 0 14 6 14 14 5 1 9 5 9 10 0 6-5 11-11 11z" fill="#d1d5db" stroke="#111827" strokeWidth="2.5" />
          <path d="M28 42l-4 10 8-5-1 9 9-13h-7l3-9z" fill="#38bdf8" stroke="#111827" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case "fuel":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="18" y="14" width="22" height="30" rx="4" fill="#22c55e" stroke="#111827" strokeWidth="2.5" />
          <path d="M40 20h6l4 6v12a4 4 0 01-4 4h-2" fill="none" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="22" y="18" width="10" height="8" rx="2" fill="#14532d" />
          <circle cx="18" cy="44" r="8" fill="#facc15" stroke="#111827" strokeWidth="2.5" />
          <text x="18" y="47" textAnchor="middle" fontSize="10" fontWeight="800" fill="#111827">
            1
          </text>
        </svg>
      );
    case "assistance":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="18" fill="#fff" stroke="#111827" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="8" fill="none" stroke="#ef4444" strokeWidth="2.5" />
          <path d="M32 14v10M32 40v10M14 32h10M40 32h10" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "place":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 10c-8 0-14 6-14 14 0 11 14 28 14 28s14-17 14-28c0-8-6-14-14-14z" fill="#9333ea" stroke="#111827" strokeWidth="2.5" />
          <circle cx="32" cy="24" r="6" fill="#fff" stroke="#111827" strokeWidth="2.5" />
        </svg>
      );
    case "bug":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="34" rx="12" ry="14" fill="#facc15" stroke="#111827" strokeWidth="2.5" />
          <circle cx="32" cy="20" r="7" fill="#fde68a" stroke="#111827" strokeWidth="2.5" />
          <path
            d="M24 12l-6-6M40 12l6-6M20 30h-8M52 30h-8M22 40l-7 5M42 40l7 5"
            stroke="#111827"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="28" cy="18" r="1.5" fill="#111827" />
          <circle cx="36" cy="18" r="1.5" fill="#111827" />
          <path d="M28 23c2 2 6 2 8 0" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="18" fill="#e5e7eb" stroke="#111827" strokeWidth="2.5" />
          <text x="32" y="38" textAnchor="middle" fontSize="22" fontWeight="700" fill="#111827">
            ?
          </text>
        </svg>
      );
  }
}
