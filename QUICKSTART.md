# 🚀 Guide de Démarrage Rapide

## ⚡ Démarrage en 5 minutes

### 1. Prérequis
- Node.js 18+ installé
- npm ou yarn

### 2. Installation rapide
```bash
# Installer toutes les dépendances
npm run install:all
```

### 3. Configuration
```bash
# Backend - Copier le fichier d'environnement
cd backend
cp env.example .env
# Le fichier .env est déjà configuré avec des valeurs par défaut

# Frontend - Créer le fichier d'environnement
cd ../frontend
echo "REACT_APP_API_URL=http://localhost:8080/api" > .env
```

### 4. Démarrer l'application
```bash
# Démarrer backend ET frontend en même temps
npm run dev
```

### 5. Accès
- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:8080/api
- **Utilisateur admin** : admin@gestion-conge.com / admin123

## 🔧 Scripts utiles

```bash
# Démarrer seulement le backend
npm run dev:backend

# Démarrer seulement le frontend
npm run dev:frontend

# Construire pour la production
npm run build

# Nettoyer tous les dossiers
npm run clean
```

## 🐛 Dépannage

### Erreur "Port déjà utilisé"
```bash
# Tuer le processus sur le port 8080
npx kill-port 8080

# Tuer le processus sur le port 3000
npx kill-port 3000
```

### Erreur de base de données
```bash
# Supprimer et recréer la base
cd backend
rm -rf data/
npm run dev
```

### Erreur de dépendances
```bash
# Nettoyer et réinstaller
npm run clean
npm run install:all
```

## 📱 Test de l'application

1. **Ouvrir** http://localhost:3000
2. **Se connecter** avec admin@gestion-conge.com / admin123
3. **Naviguer** dans les différentes sections
4. **Tester** la création d'utilisateurs et de congés

## 🎯 Prochaines étapes

- [ ] Créer des utilisateurs de test
- [ ] Tester les demandes de congés
- [ ] Valider le workflow de validation
- [ ] Personnaliser le thème si nécessaire

---

**Besoin d'aide ?** Consultez le README.md principal ou contactez saadzahir@gmail.com 