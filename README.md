# 🏢 Application de Gestion de Congés

Application web complète pour la gestion des congés en entreprise, développée avec Node.js/Express (backend) et React/TypeScript (frontend).

## 🎯 Vue d'ensemble

Cette application permet aux employés de faire des demandes de congés et aux responsables de les valider ou refuser, avec un suivi simple et clair. Elle automatise et facilite la gestion des absences au sein de l'entreprise.

## ✨ Fonctionnalités principales

### 🔐 Authentification et sécurité
- **Connexion sécurisée** avec JWT
- **Gestion des rôles** (Employé, RH, Manager, Admin)
- **Protection des routes** selon les permissions

### 👥 Gestion des utilisateurs
- **Création et modification** des profils utilisateurs
- **Gestion des statuts** (Activé/Désactivé)
- **Suivi des soldes** de congés
- **Recherche et filtrage** des utilisateurs

### 📅 Gestion des congés
- **Demande de congés** avec validation des dates
- **Types de congés** (annuel, maladie, exceptionnel, etc.)
- **Workflow de validation** par les managers
- **Suivi des statuts** (En attente, Accepté, Refusé)
- **Calcul automatique** des jours ouvrables

### 📊 Tableau de bord
- **Vue d'ensemble** des demandes
- **Statistiques** des congés
- **Notifications** en temps réel

## 🏗️ Architecture technique

### Backend (Node.js + Express)
- **API REST** complète et documentée
- **Base de données SQLite** avec migrations automatiques
- **Validation des données** avec express-validator
- **Sécurité renforcée** avec Helmet.js et CORS
- **TypeScript** pour la robustesse du code

### Frontend (React + TypeScript)
- **Interface moderne** avec Material-UI
- **Design responsive** adapté à tous les écrans
- **Gestion d'état** avec Context API
- **Navigation** avec React Router
- **Thème personnalisé** aux couleurs de l'entreprise

## 🚀 Installation et démarrage

### Prérequis
- Node.js 18+
- npm ou yarn

### 1. Cloner le projet
```bash
git clone <url-du-repo>
cd gestion-de-conge
```

### 2. Backend
```bash
cd backend
npm install
cp env.example .env
# Éditer .env avec vos valeurs
npm run dev
```

### 3. Frontend
```bash
cd frontend
npm install
# Créer .env avec REACT_APP_API_URL=http://localhost:8080/api
npm start
```

### 4. Accès à l'application
- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:8080/api
- **Utilisateur admin par défaut** : admin@gestion-conge.com / admin123

## 📱 Interface utilisateur

### 🎨 Design
- **Couleurs** : Rouge foncé (#8B0000) et rose clair (#FFB6C1)
- **Style** : Moderne et professionnel
- **Responsive** : Adapté desktop, tablette et mobile

### 🔧 Fonctionnalités UI
- **Navigation intuitive** avec menu latéral
- **Formulaires** avec validation en temps réel
- **Tableaux** avec tri et filtrage
- **Notifications** et messages d'erreur clairs

## 🔒 Sécurité

- **Authentification JWT** avec expiration
- **Hachage des mots de passe** avec bcrypt
- **Validation des données** côté serveur
- **Protection CORS** configurée
- **En-têtes de sécurité** avec Helmet.js

## 📊 Base de données

### Tables principales
- **users** : Profils utilisateurs et permissions
- **leaves** : Demandes et historique des congés
- **notifications** : Système de notifications

### Relations
- Utilisateurs ↔ Congés (1:N)
- Validateurs ↔ Congés (1:N)

## 🌐 API Endpoints

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription
- `GET /api/auth/profile` - Profil utilisateur

### Utilisateurs
- `GET /api/users` - Liste des utilisateurs
- `PUT /api/users/:id` - Mise à jour
- `PATCH /api/users/:id/status` - Changer le statut

### Congés
- `POST /api/leaves` - Créer une demande
- `GET /api/leaves` - Liste des congés
- `PATCH /api/leaves/:id/validate` - Valider/refuser

## 🧪 Tests

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## 🚀 Déploiement

### Production
1. **Backend** : `npm run build && npm start`
2. **Frontend** : `npm run build` puis déployer le dossier `build/`
3. **Base de données** : Migrer vers MySQL/PostgreSQL si nécessaire

### Variables d'environnement
- `JWT_SECRET` : Clé secrète forte
- `NODE_ENV` : production
- `FRONTEND_URL` : URL du frontend déployé

## 📚 Documentation

- **Backend** : Voir `backend/README.md`
- **Frontend** : Voir `frontend/README.md`
- **API** : Documentation des endpoints dans le code

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature
3. Commit vos changements
4. Push vers la branche
5. Ouvrir une Pull Request

## 📄 Licence

MIT License - voir le fichier LICENSE pour plus de détails.

## 👨‍💻 Auteur

**Saad Zahir** - Développeur de l'application de gestion de congés

**Contact** : saadzahir@gmail.com  
**Téléphone** : +2127929610

## 🔮 Roadmap

- [ ] **Notifications par email**
- [ ] **Export PDF/Excel** des rapports
- [ ] **Calendrier visuel** des congés
- [ ] **Application mobile** React Native
- [ ] **Intégration LDAP** pour l'authentification
- [ ] **Dashboard avancé** avec graphiques

---

## 🎉 Remerciements

Merci à toute l'équipe qui a contribué au développement de cette application de gestion de congés moderne et intuitive. 