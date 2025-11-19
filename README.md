# Application SaaS de Gestion de Planning et du Personnel

Une application complète de gestion de planning, des équipes et du temps de travail, similaire à Planday.

## 🚀 Fonctionnalités

### ✅ Fonctionnalités Implémentées (Backend)

- **Authentification & Autorisation**
  - Inscription et connexion avec JWT
  - 3 rôles : ADMIN, MANAGER, EMPLOYEE
  - Guards et permissions basés sur les rôles

- **Gestion des Employés**
  - CRUD complet des profils employés
  - Gestion des compétences et disponibilités
  - Taux horaire optionnel

- **Planning & Shifts**
  - Création et gestion des plannings
  - Shifts ouverts (postuler)
  - Échange de shifts entre employés
  - Validation manager pour les échanges

- **Pointage (Clock-in/Clock-out)**
  - Pointage via API
  - Géolocalisation et vérification de proximité
  - Calcul automatique des heures travaillées

- **Congés & Absences**
  - Demande de congé par les employés
  - Validation/Rejet par manager
  - Types : Vacation, Sick, Personal, Other
  - Détection des chevauchements

- **Communication Interne**
  - Messagerie interne
  - Groupes de discussion
  - Notifications en temps réel (WebSocket)

- **Rapports & Analytics**
  - Rapport des heures travaillées
  - Calcul des coûts (heures × taux horaire)
  - Rapport des absences
  - Export CSV/Excel

## 🏗️ Architecture

```
app-planing-cousu/
├── backend/              # API NestJS + PostgreSQL ✅
│   ├── src/
│   │   ├── modules/     # Modules fonctionnels
│   │   ├── common/      # Guards, Decorators
│   │   └── database/    # Prisma
│   └── prisma/          # Schema & Migrations
│
├── web-client/          # Frontend Web React ✅
│   ├── src/
│   │   ├── components/  # Composants réutilisables
│   │   ├── pages/       # Pages de l'application
│   │   ├── services/    # Services API
│   │   ├── store/       # State management
│   │   └── types/       # Types TypeScript
│   └── public/
│
├── mobile-app/          # App Mobile React Native (à venir)
└── docker-compose.yml   # Configuration Docker
```

## 🛠️ Stack Technologique

- **Backend**: NestJS + TypeScript + Prisma ORM
- **Base de données**: PostgreSQL
- **Authentification**: JWT + bcrypt
- **Real-time**: Socket.io (WebSocket)
- **Validation**: class-validator
- **API**: RESTful + WebSocket
- **Deployment**: Docker + Docker Compose

## 📋 Prérequis

- Node.js 18+ (ou Docker)
- PostgreSQL 15+ (ou Docker)
- npm ou yarn

## 🚀 Installation et Démarrage

### Option 1: Avec Docker (Recommandé - 100% Gratuit Local)

1. **Cloner le repository**
```bash
git clone <repo-url>
cd app-planing-cousu
```

2. **Créer le fichier .env**
```bash
cd backend
cp .env.example .env
```

3. **Démarrer avec Docker Compose**
```bash
# Depuis la racine du projet
docker-compose up -d
```

L'API sera accessible sur `http://localhost:3000/api`

4. **Vérifier que tout fonctionne**
```bash
curl http://localhost:3000/api/health
```

### Option 2: Installation Manuelle

1. **Installer PostgreSQL localement**
```bash
# Sur macOS avec Homebrew
brew install postgresql@15
brew services start postgresql@15

# Sur Ubuntu/Debian
sudo apt-get install postgresql-15
sudo systemctl start postgresql
```

2. **Créer la base de données**
```bash
createdb planning_saas
```

3. **Installer les dépendances du backend**
```bash
cd backend
npm install
```

4. **Configurer l'environnement**
```bash
cp .env.example .env
# Éditer .env avec vos paramètres
```

5. **Générer Prisma Client et exécuter les migrations**
```bash
npm run prisma:generate
npm run prisma:migrate
```

6. **Démarrer le serveur de développement**
```bash
npm run start:dev
```

L'API sera accessible sur `http://localhost:3000/api`

## 📚 API Endpoints

### Authentication
```
POST   /api/auth/register       - Créer un compte
POST   /api/auth/login          - Se connecter
GET    /api/auth/me             - Profil utilisateur
```

### Employees
```
GET    /api/employees           - Liste des employés
GET    /api/employees/:id       - Détail employé
POST   /api/employees           - Créer employé (Admin/Manager)
PUT    /api/employees/:id       - Modifier employé (Admin/Manager)
DELETE /api/employees/:id       - Supprimer employé (Admin)
GET    /api/employees/:id/availability  - Disponibilités
PUT    /api/employees/:id/availability  - Modifier disponibilités
```

### Shifts (Planning)
```
GET    /api/shifts              - Liste des shifts
GET    /api/shifts/my-shifts    - Mes shifts
GET    /api/shifts/:id          - Détail shift
POST   /api/shifts              - Créer shift (Admin/Manager)
PUT    /api/shifts/:id          - Modifier shift (Admin/Manager)
DELETE /api/shifts/:id          - Supprimer shift (Admin/Manager)
POST   /api/shifts/:id/apply    - Postuler sur shift ouvert
POST   /api/shifts/:id/swap     - Demander échange
PUT    /api/shifts/swaps/:id/approve   - Approuver échange (Manager)
PUT    /api/shifts/swaps/:id/reject    - Rejeter échange (Manager)
```

### Time Tracking
```
POST   /api/timetrack/clock-in     - Pointer entrée
POST   /api/timetrack/clock-out    - Pointer sortie
GET    /api/timetrack/entries      - Historique pointages
GET    /api/timetrack/entries/my   - Mes pointages
GET    /api/timetrack/status       - Statut actuel (pointé ou non)
```

### Leaves (Congés)
```
GET    /api/leaves                 - Liste des congés
GET    /api/leaves/my-leaves       - Mes congés
POST   /api/leaves                 - Demander congé
PUT    /api/leaves/:id/approve     - Approuver (Manager)
PUT    /api/leaves/:id/reject      - Rejeter (Manager)
GET    /api/leaves/pending/list    - Demandes en attente (Manager)
```

### Messages
```
GET    /api/messages               - Mes messages
POST   /api/messages               - Envoyer message
GET    /api/messages/groups        - Mes groupes
POST   /api/messages/groups        - Créer groupe
GET    /api/messages/notifications - Mes notifications
```

### Reports
```
GET    /api/reports/hours          - Rapport heures travaillées
GET    /api/reports/costs          - Rapport coûts
GET    /api/reports/absences       - Rapport absences
GET    /api/reports/export         - Export CSV/Excel
```

## 🔒 Exemple d'utilisation

### 1. Créer un compte Admin
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123",
    "role": "ADMIN",
    "firstName": "Admin",
    "lastName": "User",
    "position": "Administrator"
  }'
```

### 2. Se connecter
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

Récupérez le `access_token` de la réponse.

### 3. Créer un employé
```bash
curl -X POST http://localhost:3000/api/employees \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "email": "employee@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "position": "Serveur",
    "skills": ["Service", "Caisse"],
    "hourlyRate": 15.50,
    "phoneNumber": "+33612345678"
  }'
```

## 🗄️ Schéma de Base de Données

Voir `backend/prisma/schema.prisma` pour le schéma complet.

### Tables principales:
- **users** - Comptes utilisateurs avec rôles
- **employees** - Profils employés
- **sites** - Sites/Lieux de travail
- **shifts** - Plannings/Shifts
- **shift_swaps** - Échanges de shifts
- **shift_applications** - Candidatures sur shifts ouverts
- **time_entries** - Pointages
- **leaves** - Congés et absences
- **messages** - Messagerie
- **groups** - Groupes de discussion
- **notifications** - Notifications

## 🧪 Tests

```bash
cd backend

# Tests unitaires
npm run test

# Tests e2e
npm run test:e2e

# Coverage
npm run test:cov
```

## 📦 Déploiement

### Déploiement Gratuit sur Railway

1. Créer un compte sur [Railway.app](https://railway.app)
2. Créer un nouveau projet
3. Ajouter PostgreSQL depuis les services
4. Déployer le backend depuis GitHub
5. Configurer les variables d'environnement

### Déploiement sur Render

1. Créer un compte sur [Render.com](https://render.com)
2. Créer une base PostgreSQL gratuite
3. Créer un Web Service pour le backend
4. Lier votre repository GitHub
5. Configurer les variables d'environnement

### Variables d'environnement requises

```env
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-url.com
```

## 🎨 Frontend Web ✅

Le frontend Web est maintenant **implémenté et fonctionnel** !

### Stack Technique
- **React 18** + TypeScript
- **Vite** - Build tool ultra-rapide
- **TailwindCSS** - Styling moderne et responsive
- **React Router** - Navigation
- **Zustand** - State management
- **Axios** - HTTP client
- **React Hook Form** - Gestion des formulaires
- **Date-fns** - Manipulation de dates
- **Lucide React** - Icônes
- **React Hot Toast** - Notifications

### Fonctionnalités Implémentées

✅ **Authentification**
- Connexion et inscription
- Gestion de session avec JWT
- Routes protégées

✅ **Dashboard**
- Vue d'ensemble de l'activité
- Statistiques (shifts, heures, congés)
- Prochains shifts et activité récente

✅ **Gestion des Employés**
- Liste et recherche d'employés
- CRUD complet (Admin/Manager)
- Affichage des compétences et informations

✅ **Planning**
- Vue hebdomadaire interactive
- Navigation entre les semaines
- Affichage des shifts par jour
- Distinction shifts ouverts/assignés

✅ **Pointage**
- Pointage entrée/sortie
- Détection de géolocalisation
- Statut en temps réel
- Historique des pointages

✅ **Congés & Absences**
- Demande de congés
- Différents types (Vacances, Maladie, Personnel)
- Approbation/Rejet (Manager/Admin)
- Historique et statuts

### Démarrage du Frontend

```bash
cd web-client
npm install
cp .env.example .env
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

Voir le [README du frontend](web-client/README.md) pour plus de détails.

## 📝 TODO

- [x] Frontend Web React ✅
  - [x] Pages d'authentification
  - [x] Dashboard
  - [x] Gestion des employés
  - [x] Calendrier de planning
  - [x] Pointage
  - [x] Gestion des congés

- [ ] Application Mobile
  - [ ] Écrans d'authentification
  - [ ] Mon planning
  - [ ] Pointage avec géolocalisation
  - [ ] Demandes de congés
  - [ ] Notifications push

- [ ] Fonctionnalités avancées
  - [ ] Messagerie en temps réel (WebSocket)
  - [ ] Rapports et analytics
  - [ ] Import/Export Excel amélioré
  - [ ] Templates de planning
  - [ ] Gestion multi-sites avancée
  - [ ] Mode sombre
  - [ ] Notifications push Web

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

## 📄 Licence

MIT

## 📞 Support

Pour toute question ou problème, ouvrez une issue sur GitHub.

---

**Note**: Cette application est conçue pour être 100% gratuite en local et facilement hébergeable sur des plateformes gratuites (Railway, Render, Supabase, etc.)
