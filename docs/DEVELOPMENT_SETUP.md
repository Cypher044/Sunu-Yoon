# Development Setup

## Structure

- `frontend/` : application React + Vite
- `backend/` : API Express
- `docs/` : cadrage produit et technique

## Commandes principales

Depuis la racine:

```bash
npm install
npm run dev:frontend
npm run dev:backend
```

## Ports

- Frontend: `http://127.0.0.1:4174`
- Backend: `http://127.0.0.1:4000`

## PostgreSQL local

Le backend est prepare pour une base PostgreSQL locale.

1. Copier `backend/.env.example` vers `backend/.env`
2. Renseigner les variables `DATABASE_*`
3. Verifier la connexion:

```bash
npm --workspace backend run db:check
```

4. Appliquer le schema initial avec le fichier:

```text
backend/sql/001_init.sql
```

Note locale:

- votre serveur PostgreSQL fonctionne sans extension `postgis` installee,
- le schema local utilise donc le type natif `point` de PostgreSQL pour les coordonnees,
- on pourra repasser a `postgis` plus tard si vous l'installez.

5. Verifier l'API:

```text
GET /health/db
```

## Prochaines taches de dev

- brancher le frontend au backend,
- ajouter l'authentification,
- connecter une vraie base PostgreSQL,
- integrer Google Maps pour la carte et les itineraires.
