# Architecture - Application SaaS de Gestion de Planning

## 🎯 Vue d'ensemble

Application full-stack de gestion de planning et du personnel avec support Web et Mobile.

## 🏗️ Architecture Technique

### Structure du Projet

```
app-planing-cousu/
├── backend/                 # API NestJS + PostgreSQL
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/       # Authentification & Autorisation
│   │   │   ├── users/      # Gestion des utilisateurs
│   │   │   ├── employees/  # Gestion des employés
│   │   │   ├── shifts/     # Planning & Shifts
│   │   │   ├── timetrack/  # Pointage
│   │   │   ├── leaves/     # Congés & Absences
│   │   │   ├── messaging/  # Communication interne
│   │   │   └── reports/    # Rapports & Analytics
│   │   ├── common/         # Guards, Decorators, Filters
│   │   └── database/       # Prisma schema & migrations
│   └── prisma/
│
├── web-client/             # Application Web React
│   ├── src/
│   │   ├── components/    # Composants réutilisables
│   │   ├── pages/         # Pages de l'application
│   │   ├── services/      # API calls
│   │   ├── hooks/         # Custom React hooks
│   │   ├── store/         # State management (Zustand/Redux)
│   │   └── utils/         # Utilitaires
│   └── public/
│
├── mobile-app/            # Application Mobile React Native
│   ├── src/
│   │   ├── screens/       # Écrans mobile
│   │   ├── components/    # Composants mobile
│   │   ├── navigation/    # React Navigation
│   │   ├── services/      # API & Geolocation
│   │   └── store/         # State management
│   └── android/ios/
│
└── shared/                # Code partagé (types, constants)
    └── types/
```

## 🗄️ Base de Données (PostgreSQL)

### Tables Principales

1. **users**
   - id, email, password_hash, role (ADMIN/MANAGER/EMPLOYEE)
   - created_at, updated_at

2. **employees**
   - id, user_id, first_name, last_name, position, skills[]
   - hourly_rate, availability_hours
   - created_at, updated_at

3. **shifts**
   - id, employee_id, site_id, position, status
   - start_time, end_time, is_open
   - created_by, created_at, updated_at

4. **shift_swaps**
   - id, shift_id, from_employee_id, to_employee_id
   - status (PENDING/APPROVED/REJECTED)
   - created_at, reviewed_at

5. **time_entries**
   - id, employee_id, shift_id
   - clock_in, clock_out, location_lat, location_lng
   - total_hours, created_at

6. **leaves**
   - id, employee_id, type (VACATION/SICK/OTHER)
   - start_date, end_date, status, reason
   - created_at, approved_at, approved_by

7. **messages**
   - id, sender_id, recipient_id, group_id
   - content, read_at, created_at

8. **notifications**
   - id, user_id, type, title, message, read
   - created_at

9. **sites**
   - id, name, address, location_lat, location_lng

## 🔐 Authentification & Autorisations

### Rôles

- **ADMIN**: Accès complet, gestion multi-sites
- **MANAGER**: Gestion des équipes, validation des demandes
- **EMPLOYEE**: Consultation planning, demandes, pointage

### Permissions

```typescript
ADMIN: ['*']
MANAGER: [
  'employees.read',
  'shifts.create', 'shifts.update', 'shifts.delete',
  'leaves.approve', 'swaps.approve',
  'reports.view'
]
EMPLOYEE: [
  'profile.read', 'profile.update',
  'shifts.view', 'shifts.apply', 'shifts.swap',
  'timetrack.clockin', 'timetrack.clockout',
  'leaves.request'
]
```

## 📡 API Endpoints

### Authentication
- POST `/auth/register` - Inscription
- POST `/auth/login` - Connexion
- POST `/auth/refresh` - Refresh token
- GET `/auth/me` - Profil utilisateur

### Employees
- GET `/employees` - Liste des employés
- GET `/employees/:id` - Détail employé
- POST `/employees` - Créer employé
- PUT `/employees/:id` - Modifier employé
- DELETE `/employees/:id` - Supprimer employé

### Shifts
- GET `/shifts` - Liste des shifts (filtres: date, employee, site)
- GET `/shifts/:id` - Détail shift
- POST `/shifts` - Créer shift
- PUT `/shifts/:id` - Modifier shift
- DELETE `/shifts/:id` - Supprimer shift
- POST `/shifts/:id/apply` - Postuler sur shift ouvert
- POST `/shifts/:id/swap` - Demander échange

### Time Tracking
- POST `/timetrack/clock-in` - Pointer entrée
- POST `/timetrack/clock-out` - Pointer sortie
- GET `/timetrack/entries` - Historique des pointages

### Leaves
- GET `/leaves` - Liste des congés
- POST `/leaves` - Demander congé
- PUT `/leaves/:id/approve` - Approuver congé
- PUT `/leaves/:id/reject` - Rejeter congé

### Messaging
- GET `/messages` - Messages
- POST `/messages` - Envoyer message
- GET `/messages/groups` - Groupes

### Reports
- GET `/reports/hours` - Rapport heures travaillées
- GET `/reports/costs` - Rapport coûts
- GET `/reports/absences` - Rapport absences
- GET `/reports/export` - Export CSV/Excel

## 🔄 Communication en Temps Réel

### WebSocket Events (Socket.io)

**Client → Server:**
- `join_room` - Rejoindre un groupe/site
- `send_message` - Envoyer message

**Server → Client:**
- `shift_created` - Nouveau shift
- `shift_updated` - Shift modifié
- `shift_swap_requested` - Demande d'échange
- `shift_swap_approved` - Échange approuvé
- `leave_status_changed` - Statut congé changé
- `new_message` - Nouveau message
- `shift_reminder` - Rappel avant prise de service

## 📱 Features Mobile Spécifiques

1. **Geolocation**
   - React Native Geolocation API
   - Vérification proximité du site lors du pointage

2. **Push Notifications**
   - Firebase Cloud Messaging (Android)
   - Apple Push Notification Service (iOS)
   - React Native Push Notification

3. **Offline Support**
   - AsyncStorage pour cache local
   - Synchronisation automatique à la reconnexion

## 🎨 UI/UX

### Web
- **Library**: React + TailwindCSS
- **Components**: shadcn/ui ou Material-UI
- **Calendar**: FullCalendar ou React Big Calendar
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts pour les rapports

### Mobile
- **Navigation**: React Navigation
- **UI**: React Native Paper ou NativeBase
- **Calendar**: React Native Calendars
- **Maps**: React Native Maps (pour géolocalisation)

## 🚀 Déploiement

### Backend
- **Hosting**: AWS EC2, DigitalOcean, Railway, ou Render
- **Database**: AWS RDS PostgreSQL ou Supabase
- **Storage**: AWS S3 pour les exports

### Web Frontend
- **Hosting**: Vercel, Netlify, ou AWS S3 + CloudFront

### Mobile
- **iOS**: App Store (via Xcode)
- **Android**: Google Play Store

## 🔒 Sécurité

- Hachage des mots de passe avec bcrypt
- JWT avec refresh tokens
- HTTPS obligatoire en production
- Rate limiting sur les endpoints
- Validation des entrées avec class-validator
- CORS configuré
- Helmet.js pour headers HTTP sécurisés

## 📊 Monitoring & Logs

- Winston pour les logs backend
- Sentry pour error tracking
- Analytics: Google Analytics ou Mixpanel

## 🧪 Tests

- Backend: Jest + Supertest
- Frontend: Jest + React Testing Library
- E2E: Cypress ou Playwright
- Mobile: Jest + React Native Testing Library
