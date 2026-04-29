# Technical Blueprint V1 - SUNU YOON

## Stack recommandee

- Frontend: React + Vite
- Styling: Tailwind CSS ou CSS Modules
- Backend: Node.js + Express
- Database: PostgreSQL + PostGIS
- Auth: JWT access token + refresh token
- Maps: Google Maps Platform
- API docs: Swagger/OpenAPI

## Modules backend

- `auth`
- `users`
- `alerts`
- `reports`
- `routes`
- `admin`
- `audit`

## Entites principales

- `users`
- `roles`
- `alerts`
- `incident_reports`
- `favorite_routes`
- `route_queries`
- `audit_logs`

## Structure frontend cible

- `public-app`
- `auth-pages`
- `map-and-route-search`
- `profile`
- `admin-dashboard`
- `admin-alerts`
- `admin-reports`
- `admin-users`

## Parcours utilisateur MVP

1. L'usager ouvre la carte.
2. Il recherche un trajet.
3. Il voit alertes et incidents.
4. Il soumet un signalement si besoin.
5. Il suit son historique dans son profil.

## Parcours administration MVP

1. L'admin se connecte.
2. Il consulte les signalements en attente.
3. Il valide ou rejette.
4. L'admin ministere publie une alerte.
5. Le super admin suit les comptes et l'activite.

## Exigences techniques minimales

- API securisee par JWT
- validation des donnees en entree
- gestion centralisee des erreurs
- permissions par role
- journalisation des actions admin
- UI responsive
- base prete pour extensions geospatiales
