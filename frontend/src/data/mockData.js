export const summaryCards = [
  { label: "Usagers actifs", value: "12 480", tone: "lime" },
  { label: "Alertes en cours", value: "18", tone: "amber" },
  { label: "Signalements valides", value: "241", tone: "coral" },
  { label: "Temps moyen trajet", value: "17 min", tone: "cyan" },
];

export const routeOptions = [
  {
    id: "route-1",
    title: "Itineraire rapide",
    duration: "24 min",
    distance: "12,4 km",
    descriptor: "Voies rapides, trafic dense a Colobane",
  },
  {
    id: "route-2",
    title: "Itineraire fluide",
    duration: "29 min",
    distance: "13,8 km",
    descriptor: "Moins expose aux fermetures et travaux",
  },
  {
    id: "route-3",
    title: "Option economique",
    duration: "31 min",
    distance: "11,9 km",
    descriptor: "Sans peage, circulation moderee",
  },
];

export const destinationSuggestions = [
  { id: "dest-1", primary: "Villa 62 Mermoz Pyrotechnique", secondary: "Dakar", kind: "recent", lat: 14.7068, lon: -17.4756 },
  { id: "dest-2", primary: "Mermoz-Sacre-Coeur", secondary: "Dakar", kind: "place", lat: 14.7062, lon: -17.4724 },
  { id: "dest-3", primary: "Mermoz", secondary: "Dakar", kind: "place", lat: 14.7065, lon: -17.4677 },
  { id: "dest-4", primary: "Mermoz La Pointe", secondary: "Dakar", kind: "place", lat: 14.7111, lon: -17.4852 },
  { id: "dest-5", primary: "Mermoz Rawane Mbaye", secondary: "Dakar", kind: "place", lat: 14.7041, lon: -17.4713 },
  { id: "dest-6", primary: "Plateau", secondary: "Dakar", kind: "district", lat: 14.6704, lon: -17.4339 },
  { id: "dest-7", primary: "Medina", secondary: "Dakar", kind: "district", lat: 14.6846, lon: -17.4517 },
  { id: "dest-8", primary: "Ouakam", secondary: "Dakar", kind: "district", lat: 14.7245, lon: -17.4943 },
  { id: "dest-9", primary: "Colobane", secondary: "Dakar", kind: "district", lat: 14.6935, lon: -17.4462 },
  { id: "dest-10", primary: "Fann", secondary: "Dakar", kind: "district", lat: 14.6931, lon: -17.4638 },
  { id: "dest-11", primary: "Point E", secondary: "Dakar", kind: "district", lat: 14.6939, lon: -17.4564 },
  { id: "dest-12", primary: "VDN", secondary: "Dakar", kind: "road", lat: 14.7302, lon: -17.4574 },
];

export const quickDestinations = [
  { id: "quick-home", label: "Home", subtitle: "Mermoz" },
  { id: "quick-work", label: "Travail", subtitle: "Plateau" },
  { id: "quick-new", label: "Nouveau", subtitle: "Ajouter un favori" },
];

export const reportCategories = [
  { id: "embouteillage", label: "Embouteillage", icon: "traffic" },
  { id: "police", label: "Police", icon: "police" },
  { id: "accident", label: "Accident", icon: "accident" },
  { id: "danger", label: "Danger", icon: "danger" },
  { id: "route-fermee", label: "Route fermee", icon: "barrier" },
  { id: "voie-bloquee", label: "Voie bloquee", icon: "cone" },
  { id: "probleme-carte", label: "Probleme carte", icon: "map-problem" },
  { id: "mauvais-temps", label: "Mauvais temps", icon: "weather" },
  { id: "prix-carburant", label: "Prix du carburant", icon: "fuel" },
  { id: "assistance", label: "Assistance sur la route", icon: "assistance" },
  { id: "lieu", label: "Lieu", icon: "place" },
  { id: "debogage", label: "Debogage", icon: "bug" },
];

export const mapMarkers = [
  {
    id: "marker-1",
    label: "Alerte officielle",
    tone: "success",
    position: [14.6937, -17.4441],
    detail: "Deviation officielle sur l'avenue Cheikh Anta Diop",
  },
  {
    id: "marker-2",
    label: "Trafic dense",
    tone: "warning",
    position: [14.7167, -17.4677],
    detail: "Ralentissement a l'entree du Plateau",
  },
  {
    id: "marker-3",
    label: "Incident critique",
    tone: "danger",
    position: [14.7328, -17.4731],
    detail: "Accident signale vers la VDN",
  },
];

export const routePolyline = [
  [14.6928, -17.4467],
  [14.7005, -17.4533],
  [14.7116, -17.4621],
  [14.7222, -17.4708],
];

export const alertZones = [
  {
    id: "zone-1",
    tone: "warning",
    center: [14.7075, -17.4585],
    radius: 650,
    label: "Zone de trafic dense",
  },
  {
    id: "zone-2",
    tone: "success",
    center: [14.6945, -17.4434],
    radius: 420,
    label: "Perimetre alerte ministere",
  },
];

export const reports = [
  {
    id: "REP-101",
    type: "Embouteillage",
    location: "Rond-point Liberte 6",
    status: "En attente",
    author: "A. Ndiaye",
    createdAt: "10:14",
  },
  {
    id: "REP-102",
    type: "Accident",
    location: "VDN, pres du CICES",
    status: "Valide",
    author: "M. Diop",
    createdAt: "09:42",
  },
  {
    id: "REP-103",
    type: "Travaux termines",
    location: "Axe Ouakam - Mamelles",
    status: "Rejete",
    author: "S. Faye",
    createdAt: "08:55",
  },
];

export const alerts = [
  {
    id: "ALT-201",
    title: "Deviation officielle",
    source: "Ministere",
    location: "Avenue Cheikh Anta Diop",
    schedule: "26 avr. 2026, 14:00 - 18:00",
  },
  {
    id: "ALT-202",
    title: "Travaux programmes",
    source: "Ministere",
    location: "Sortie autoroute a peage - Keur Massar",
    schedule: "27 avr. 2026, 07:00 - 12:00",
  },
];
