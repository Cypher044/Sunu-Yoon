# MVP Backlog - SUNU YOON

## Priorisation

- `P0` indispensable pour une demo utile
- `P1` important pour une version exploitable
- `P2` utile apres stabilisation du coeur

## Epic 1 - Fondations projet

### US-001 - Initialiser le frontend SPA
- Priorite: `P0`
- En tant qu'equipe, nous voulons une application frontend initialisee pour construire les interfaces.
- Critere d'acceptation:
- le projet frontend demarre localement,
- une structure de pages de base existe,
- le routage principal est en place.

### US-002 - Initialiser le backend API
- Priorite: `P0`
- En tant qu'equipe, nous voulons une API initialisee pour exposer les services du MVP.
- Critere d'acceptation:
- le serveur demarre localement,
- un endpoint de sante est disponible,
- la structure modules/routes/controllers est en place.

### US-003 - Configurer la base de donnees
- Priorite: `P0`
- En tant qu'equipe, nous voulons une base relationnelle prete pour les donnees metier.
- Critere d'acceptation:
- la connexion BDD fonctionne,
- les migrations initiales existent,
- le schema minimum du MVP est defini.

## Epic 2 - Authentification et roles

### US-004 - Inscription usager
- Priorite: `P0`
- En tant qu'usager, je veux creer un compte pour acceder aux fonctions personnalisees.
- Critere d'acceptation:
- le formulaire collecte les champs minimum,
- le mot de passe est stocke de maniere securisee,
- l'utilisateur peut se connecter apres inscription.

### US-005 - Connexion et session
- Priorite: `P0`
- En tant qu'utilisateur, je veux me connecter pour acceder a mon espace.
- Critere d'acceptation:
- connexion avec email et mot de passe,
- jeton d'authentification emis,
- session restauree au rechargement si valide.

### US-006 - Gestion des roles
- Priorite: `P0`
- En tant qu'administrateur, je veux controler les acces selon le role.
- Critere d'acceptation:
- les routes protegees verifient le role,
- les ecrans admin ne sont pas visibles par un usager,
- les actions sensibles sont refusees si non autorisees.

## Epic 3 - Carte et navigation

### US-007 - Afficher la carte principale
- Priorite: `P0`
- En tant qu'usager, je veux consulter une carte centrale pour visualiser le trafic.
- Critere d'acceptation:
- la carte s'affiche sur desktop et mobile,
- la position par defaut charge une zone initiale,
- l'interface reste fluide.

### US-008 - Rechercher un itineraire
- Priorite: `P0`
- En tant qu'usager, je veux saisir un depart et une destination pour obtenir un trajet.
- Critere d'acceptation:
- saisie depart et destination,
- affichage duree, distance et ETA,
- trace du trajet sur la carte.

### US-009 - Voir des alternatives d'itineraire
- Priorite: `P1`
- En tant qu'usager, je veux comparer plusieurs trajets proposes.
- Critere d'acceptation:
- jusqu'a trois options sont listees si disponibles,
- chaque option affiche duree et distance,
- la selection met a jour l'itineraire actif.

## Epic 4 - Alertes officielles

### US-010 - Creer une alerte officielle
- Priorite: `P0`
- En tant qu'admin ministere, je veux publier une alerte pour informer les usagers.
- Critere d'acceptation:
- formulaire avec type, zone, dates et description,
- l'alerte est sauvegardee,
- l'alerte apparait sur la carte.

### US-011 - Consulter les alertes
- Priorite: `P0`
- En tant qu'usager, je veux voir les alertes officielles qui impactent la route.
- Critere d'acceptation:
- les alertes sont listees,
- un code visuel distingue leur source,
- un clic permet d'afficher le detail.

### US-012 - Gerer le cycle de vie d'une alerte
- Priorite: `P1`
- En tant qu'admin ministere, je veux modifier ou clore une alerte.
- Critere d'acceptation:
- une alerte peut etre editee,
- une alerte peut etre desactivee,
- l'historique de modification est conserve.

## Epic 5 - Signalement citoyen

### US-013 - Soumettre un signalement
- Priorite: `P0`
- En tant qu'usager, je veux signaler un incident depuis la carte.
- Critere d'acceptation:
- choix du type d'incident,
- selection de position sur la carte ou position courante,
- commentaire facultatif,
- statut initial `pending`.

### US-014 - Moderer un signalement
- Priorite: `P0`
- En tant qu'admin, je veux valider ou rejeter un signalement.
- Critere d'acceptation:
- une liste des signalements en attente est disponible,
- l'admin peut valider ou rejeter,
- la decision est tracee.

### US-015 - Afficher les signalements valides
- Priorite: `P0`
- En tant qu'usager, je veux voir les incidents confirmes sur la carte.
- Critere d'acceptation:
- seuls les signalements valides sont visibles publiquement,
- leur type est identifiable,
- le detail est consultable.

## Epic 6 - Profil utilisateur

### US-016 - Consulter son profil
- Priorite: `P1`
- En tant qu'usager, je veux voir mes informations de compte.
- Critere d'acceptation:
- nom, email et role affiches,
- edition de quelques champs simples,
- enregistrement pris en compte.

### US-017 - Voir son historique de signalements
- Priorite: `P1`
- En tant qu'usager, je veux suivre les signalements que j'ai soumis.
- Critere d'acceptation:
- liste de mes signalements,
- statut visible,
- tri du plus recent au plus ancien.

## Epic 7 - Administration

### US-018 - Voir les indicateurs de base
- Priorite: `P1`
- En tant qu'admin, je veux voir l'activite globale de la plateforme.
- Critere d'acceptation:
- nombre d'usagers,
- nombre de signalements,
- nombre d'alertes actives,
- donnees visibles dans un dashboard simple.

### US-019 - Gerer les utilisateurs
- Priorite: `P1`
- En tant que super admin, je veux activer ou suspendre un compte.
- Critere d'acceptation:
- liste des comptes,
- changement de statut,
- action reservee aux roles autorises.

## Epic 8 - Qualite et securite

### US-020 - Journaliser les actions sensibles
- Priorite: `P1`
- En tant qu'equipe, nous voulons tracer les actions critiques pour audit.
- Critere d'acceptation:
- creation alerte tracee,
- moderation signalement tracee,
- changement de role ou statut trace.

### US-021 - Proteger les donnees personnelles
- Priorite: `P0`
- En tant qu'usager, je veux que mes donnees soient traitees avec precaution.
- Critere d'acceptation:
- mot de passe hash,
- endpoints proteges,
- suppression logique ou definitive prevue pour le compte.

## Sprint 1 recommande

- US-001
- US-002
- US-003
- US-004
- US-005
- US-006
- US-007

## Sprint 2 recommande

- US-008
- US-010
- US-011
- US-013
- US-014
- US-015

## Sprint 3 recommande

- US-009
- US-016
- US-017
- US-018
- US-019
- US-020
- US-021
