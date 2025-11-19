# Planning SaaS - Frontend Web

Interface Web de l'application de gestion de planning et du personnel.

## 🚀 Stack Technique

- **React 18** avec TypeScript
- **Vite** - Build tool ultra-rapide
- **TailwindCSS** - Styling moderne et responsive
- **React Router** - Navigation
- **Zustand** - State management
- **Axios** - HTTP client
- **React Hook Form** - Gestion des formulaires
- **Date-fns** - Manipulation de dates
- **Lucide React** - Icônes
- **React Hot Toast** - Notifications

## 📦 Installation

```bash
npm install
```

## 🛠️ Configuration

1. Copier le fichier d'environnement :
```bash
cp .env.example .env
```

2. Modifier `.env` si nécessaire (l'URL du backend est configurée sur `http://localhost:3000/api` par défaut)

## 🚀 Démarrage

### Mode développement
```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

### Build de production
```bash
npm run build
```

### Prévisualisation du build
```bash
npm run preview
```

## 📁 Structure du Projet

```
src/
├── components/        # Composants réutilisables
│   ├── common/       # Composants communs (Layout, Sidebar, etc.)
│   ├── auth/         # Composants d'authentification
│   └── ...           # Autres composants par feature
├── pages/            # Pages de l'application
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── Dashboard.tsx
│   ├── Employees.tsx
│   ├── Planning.tsx
│   ├── TimeTracking.tsx
│   └── Leaves.tsx
├── services/         # Services API
│   ├── api.ts
│   ├── auth.service.ts
│   ├── employees.service.ts
│   ├── shifts.service.ts
│   ├── timetrack.service.ts
│   └── leaves.service.ts
├── store/            # Zustand stores
│   └── authStore.ts
├── types/            # Types TypeScript
│   └── index.ts
├── App.tsx           # Composant principal
├── main.tsx          # Point d'entrée
└── index.css         # Styles globaux
```

## 🎨 Fonctionnalités Implémentées

### ✅ Authentification
- Connexion
- Inscription
- Gestion de session avec JWT
- Routes protégées

### ✅ Dashboard
- Vue d'ensemble de l'activité
- Statistiques (shifts, heures, congés)
- Prochains shifts
- Activité récente

### ✅ Gestion des Employés
- Liste des employés
- Filtrage et recherche
- CRUD complet (pour Admin/Manager)
- Affichage des compétences et informations

### ✅ Planning
- Vue hebdomadaire
- Navigation entre les semaines
- Affichage des shifts par jour
- Distinction shifts ouverts/assignés
- Support pour les applications et échanges

### ✅ Pointage
- Pointage entrée/sortie
- Détection de géolocalisation
- Statut actuel (pointé ou non)
- Historique des pointages

### ✅ Congés & Absences
- Demande de congés
- Différents types (Vacances, Maladie, Personnel)
- Statuts (En attente, Approuvé, Refusé)
- Approbation/Rejet (Manager/Admin)
- Historique des demandes

## 🎨 Personnalisation

### Couleurs
Les couleurs principales sont définies dans `tailwind.config.js` :
- Primary: Bleu (personnalisable)
- Success: Vert
- Warning: Jaune
- Danger: Rouge

### Composants
Les classes CSS utilitaires sont définies dans `src/index.css` :
- `.btn-primary` - Bouton principal
- `.btn-secondary` - Bouton secondaire
- `.btn-danger` - Bouton danger
- `.input-field` - Champ de saisie
- `.card` - Carte/conteneur

## 🔗 Intégration Backend

L'application communique avec le backend via les services dans `src/services/`.

Toutes les requêtes API passent par `api.ts` qui :
- Ajoute automatiquement le token JWT
- Gère les erreurs 401 (redirection vers login)
- Configure le baseURL

## 📱 Responsive Design

L'application est entièrement responsive et fonctionne sur :
- Desktop (1920px+)
- Laptop (1280px+)
- Tablet (768px+)
- Mobile (320px+)

## 🚀 Prochaines Étapes

- [ ] Messagerie en temps réel (WebSocket)
- [ ] Rapports et analytics avancés
- [ ] Notifications push
- [ ] Mode sombre
- [ ] Export PDF des rapports
- [ ] Impression des plannings

## 📄 Licence

MIT
