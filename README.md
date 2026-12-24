# PLATEGUARD AI — Contrôle d'accès LAPI & OCR

Application Web responsive de gestion et de contrôle d'accès des véhicules par reconnaissance automatique des plaques d'immatriculation (LAPI / OCR), conçue pour deux contextes d'utilisation : **Mode Parking** et **Mode Entreprise**.

---

## Fonctionnalités principales

- **Tableau de bord** : indicateurs clés en temps réel (véhicules enregistrés, passages du jour, accès autorisés/refusés, véhicules présents), graphiques de fréquentation sur 7 jours, répartition des décisions et activités récentes.
- **Reconnaissance intelligente (IA / OCR)** :
  - Prise de photo ou import d'image (glisser-déposer ou sélecteur de fichier, compatible mobile et desktop).
  - Analyse côté serveur via l'endpoint `POST /api/recognize-plate` (extraction du texte brut, texte normalisé, score de confiance OCR, type/modèle, couleur, coordonnées estimées et temps de traitement en `ms`).
  - Prise en charge des formats de plaques nigériens (ex. `8A 1234 NE`) et européens/français (ex. `GH-482-KL`).
  - Vérification automatique par rapport aux véhicules et visiteurs autorisés.
  - Validation ou correction manuelle en cas de reconnaissance incertaine (score inférieur au seuil configuré ou plaque illisible).
  - Boutons de simulation rapide des 3 états visuels (*Autorisé*, *Non autorisé*, *Incertain*).
- **Gestion des véhicules** : ajout, modification, suppression avec confirmation, consultation de la fiche détaillée, recherche et filtrage par type ou statut d'autorisation.
- **Contrôle des accès** : panneaux de décision (*Accès autorisé* / *Accès refusé*), aperçu du dernier véhicule détecté et **barrière de parking virtuelle interactive** (ouverture / fermeture).
- **Historique des passages** : journal traçable (date, heure, plaque, véhicule, structure, site, direction, décision et validateur manuel), filtres multicritères et **export CSV**.
- **Gestion des visiteurs** : création d'autorisations temporaires liées à une plaque avec dates de début/fin, révocation et suppression.
- **Statistiques et analyses** : vue par *Jour*, *Semaine* ou *Mois*, heures de forte fréquentation, répartition des décisions, véhicules les plus détectés et téléchargement du rapport analytique.
- **Paramètres & Utilisateurs** : choix du mode (*Parking* / *Entreprise*), seuil de confiance OCR, règles d'ouverture automatique et de vérification manuelle, notifications, durée de conservation RGPD et gestion des comptes utilisateurs/rôles (*Administrateur*, *Agent de sécurité*, *Responsable de structure*).
- **Authentification** : écran de connexion dédié avec validation du formulaire et déconnexion depuis le profil ou le menu mobile.
- **Interface responsive** : barre latérale fixe sur ordinateur, tiroir de navigation et barre d'onglets inférieure sur smartphone.

---

## Architecture et technologies

- **Frontend** : React 19, TypeScript, Vite, Tailwind CSS v4.
- **Backend** : Express (`server.ts`) servant l'application Vite en développement, le build statique en production, et les routes API :
  - `POST /api/recognize-plate` : analyse OCR d'image côté serveur via `@google/genai` (modèle `gemini-helium`).
  - `GET /api/health` : vérification de disponibilité du serveur.
- **Persistance locale** : les véhicules, visiteurs, passages, reconnaissances, utilisateurs, notifications et paramètres sont enregistrés dans le `localStorage` du navigateur afin de conserver vos données entre deux sessions.

---

## Structure du projet

```text
.
├── design/                     # Maquettes HTML exportées depuis Stitch et cahier des charges initial
├── src/
│   ├── assets/images/          # Visuels locaux utilisés par l'application
│   ├── components/
│   │   ├── Badges.tsx          # Badges de plaque, de statut et icônes Material Symbols
│   │   └── Shell.tsx           # Layout responsive (sidebar, header, notifications, nav mobile)
│   ├── context/
│   │   └── AppContext.tsx      # État global et persistance localStorage
│   ├── data/
│   │   └── initialData.ts      # Données initiales de démonstration
│   ├── pages/
│   │   ├── AccessControlPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── HistoryPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RecognitionPage.tsx
│   │   ├── SettingsPage.tsx
│   │   ├── StatsPage.tsx
│   │   ├── VehiclesPage.tsx
│   │   └── VisitorsPage.tsx
│   ├── App.tsx                 # Routeur principal de l'application
│   ├── index.css               # Tokens de design Tailwind CSS
│   ├── main.tsx                # Point d'entrée React
│   └── types.ts                # Types TypeScript du domaine
├── index.html                  # Point d'entrée HTML et polices Google Fonts
├── metadata.json               # Métadonnées de l'application
├── package.json                # Dépendances et scripts npm
├── server.ts                   # Serveur Express + Vite + API OCR Gemini
├── tsconfig.json               # Configuration TypeScript
└── vite.config.ts              # Configuration Vite
```

---

## Variables d'environnement

Copiez `.env.example` vers `.env` (ou configurez vos variables dans le panneau **Secrets**) :

| Variable | Description |
| --- | --- |
| `GEMINI_API_KEY` | Clé API utilisée côté serveur par `POST /api/recognize-plate` pour la reconnaissance OCR des plaques. |
| `APP_URL` | URL publique de l'application (optionnelle en local). |
| `PORT` | Port d'écoute du serveur (par défaut `3000`). |

---

## Installation et exécution

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement (Express + Vite sur le port 3000)
npm run dev

# Vérifier le typage TypeScript
npm run lint

# Compiler le frontend pour la production
npm run build

# Démarrer le serveur en production
NODE_ENV=production npm start
```

---

## Limites connues et pistes d'évolution

- Les données métier sont actuellement stockées côté client (`localStorage`) pour permettre un prototypage et une démonstration immédiats. Une évolution logique consiste à brancher une base de données distante (ex. PostgreSQL ou Firestore) et une authentification serveur (JWT ou OAuth).
- Le module de reconnaissance traite des images fixes (JPG, PNG, WEBP, GIF) ; le traitement de flux vidéo en direct (caméra IP / RTSP) et le pilotage matériel d'une barrière motorisée constituent des extensions possibles.
- La qualité de la détection OCR dépend des conditions de prise de vue (éclairage, angle, netteté et propreté de la plaque).
