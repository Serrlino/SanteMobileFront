# SantéMobile CMR — MVP Télémédecine

Plateforme de téléconsultation et gestion de dossiers patients pour le Cameroun.

## Prérequis

- [Node.js](https://nodejs.org/) v18 ou supérieur
- npm v9 ou supérieur

## Installation (100 % locale, aucun CDN)

```bash
# 1. Installer les dépendances (une seule fois)
npm install

# 2. Lancer le serveur de développement
npm run dev
```

Ouvrir ensuite http://localhost:5173 dans votre navigateur.

## Comptes de démonstration

| Rôle         | E-mail                          | Mot de passe  |
|:-------------|:--------------------------------|:-------------|
| Admin        | admin@santemobile.cm            | admin123      |
| Médecin      | paul.ngono@santemobile.cm       | medecin123    |
| Médecin      | awa.mbarga@santemobile.cm       | medecin123    |
| Comptable    | sandra.eyenga@santemobile.cm    | compta123     |
| Patient      | brice.talla@gmail.com           | patient123    |

> Les données sont stockées dans le `localStorage` du navigateur.  
> Pour repartir d'une base propre : ouvrir la console (F12) → `localStorage.clear()` → recharger.

## Structure du projet

```
santemobile-cmr/
├── index.html
├── package.json
├── vite.config.js          # Bundler Vite + plugin React
├── tailwind.config.js      # Tailwind CSS (classes générées localement)
├── postcss.config.js
└── src/
    ├── main.jsx            # Point d'entrée — montage React
    ├── App.jsx             # Racine : auth, layout, toast
    ├── Content.jsx         # Routeur de vues par rôle
    ├── constants.js        # Constantes partagées (rôles, navigation, prix…)
    ├── db.js               # Seed, lecture et écriture localStorage
    ├── utils.js            # Fonctions utilitaires (formatage dates, FCFA…)
    ├── index.css           # Directives Tailwind + styles globaux
    └── components/
        ├── ui/             # Atomes réutilisables
        │   ├── Button.jsx
        │   ├── Card.jsx
        │   ├── Field.jsx        # + export inputCls
        │   ├── Pill.jsx
        │   ├── StatutPill.jsx
        │   ├── ConfirmDialog.jsx
        │   └── index.js         # Barrel export
        ├── layout/
        │   ├── Header.jsx
        │   └── Nav.jsx
        ├── auth/
        │   └── AuthScreen.jsx
        ├── patient/
        │   ├── PatientReserver.jsx
        │   ├── PatientConsultations.jsx
        │   ├── PatientCarnet.jsx
        │   ├── PatientBiometrie.jsx
        │   └── PatientAbonnement.jsx
        ├── medecin/
        │   ├── MedecinAgenda.jsx
        │   ├── MedecinCreneaux.jsx
        │   ├── MedecinPatients.jsx
        │   └── MedecinBiometrie.jsx
        ├── admin/
        │   ├── AdminEspaces.jsx
        │   └── AdminComptes.jsx
        └── comptable/
            ├── ComptableBilan.jsx
            └── ComptableSalaires.jsx
```

## Production

```bash
npm run build    # génère le dossier dist/
npm run preview  # prévisualise le build de production
```

## Stack technique

| Brique           | Choix                             |
|:-----------------|:----------------------------------|
| Framework UI     | React 18 (Vite)                   |
| Style            | Tailwind CSS 3 (build local)      |
| Polices          | @fontsource/inter + /fraunces (npm, locales) |
| Persistance      | localStorage (MVP)                |
| Bundler          | Vite 6                            |

## Feuille de route MVP → Production

- [ ] Remplacer le localStorage par un backend Django/PostgreSQL
- [ ] Intégrer WebRTC (Jitsi) pour les téléconsultations vidéo
- [ ] Implémenter la couche IA (triage chatbot, diagnostic différentiel)
- [ ] Ajouter l'authentification JWT
- [ ] Chiffrement AES-256 des dossiers médicaux
- [ ] Intégration Twilio SMS pour les rappels de traitement
- [ ] Tableau de bord épidémiologique temps réel

------------------------------------------------------------------------------------------------------------------

# SantéMobile CMR — Backend Django

## Installation

```bash
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # puis éditer .env
python manage.py migrate
python manage.py seed             # données de démo
python manage.py runserver
```

## Comptes de démo
| Username | Mot de passe | Rôle |
|---|---|---|
| brice_talla | patient123 | Patient |
| paul_ngono | medecin123 | Médecin |
| awa_mbarga | medecin123 | Médecin |
| admin_yaounde | admin123 | Admin |
| sandra_eyenga | compta123 | Comptable |
| superadmin | super123 | Super Admin |

## Points d'API principaux
| Méthode | URL                 | Description |
|---|---------------------|---|
| POST | /smc/auth/login/    | Connexion (access + refresh) |
| POST | /smc/auth/refresh/  | Renouvellement token |
| POST | /smc/auth/logout/   | Déconnexion (blacklist) |
| POST | /smc/auth/register/ | Inscription patient |
| GET | /smc/auth/me/       | Profil connecté |
| GET/POST | /smc/consultations/ | Consultations |
| GET/POST | /smc/reservations/  | Réservations |
| GET/POST | /smc/health-data/   | Constantes vitales |
| GET | /smc/patients/      | Liste patients |
| GET | /smc/doctors/       | Liste médecins |
| GET | /smc/pharmacies/    | Pharmacies |
| GET/POST | /smc/subscriptions/ | Abonnements |
| GET | /smc/transactions/  | Transactions |
| GET | /smc/ai/triage/     | Sessions de triage IA |

## Admin Django
```bash
python manage.py createsuperuser
# Accès : http://localhost:8000/admin/
```
EOF

cat > /home/claude/projet/frontend/README.md << 'EOF'
# SantéMobile CMR — Frontend React

## Installation

```bash
npm install
npm run dev       # http://localhost:5173
```

Le frontend proxifie `/smc` vers `http://localhost:8000` (configurable dans `vite.config.js`).
Le backend doit tourner avant de lancer le frontend.