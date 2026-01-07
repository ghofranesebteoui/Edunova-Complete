# EduNova - Plateforme d'Administration Éducative

Plateforme complète de gestion éducative avec interface administrateur, enseignant et étudiant.

## 🚀 Fonctionnalités

### Administration
- **Dashboard dynamique** avec statistiques en temps réel
- **Gestion des utilisateurs** (étudiants, enseignants, admins)
- **Gestion des cours** et inscriptions
- **Statistiques avancées** :
  - Inscriptions par jour de la semaine
  - Top cours les plus suivis
  - Répartition des utilisateurs
  - Métriques détaillées
- **Système de messagerie** intégré
- **Gestion des quiz** et évaluations

### Enseignants
- Création et gestion de cours
- Création de quiz et devoirs
- Suivi des étudiants
- Statistiques de performance
- Planning des sessions
- Messagerie avec les étudiants

### Étudiants
- Accès aux cours inscrits
- Passage de quiz
- Soumission de devoirs
- Suivi de progression
- Messagerie avec les enseignants
- Système de badges

## 🎨 Fonctionnalités UI/UX

- **Mode sombre/clair** avec persistance localStorage
- **Système d'avatars** dynamiques avec DiceBear
- **Notifications en temps réel**
- **Design responsive** et moderne
- **Thème personnalisable** avec variables CSS

## 📦 Technologies

### Frontend
- React 18
- React Router v6
- CSS3 avec variables CSS
- React Icons
- Axios

### Backend
- Node.js
- Express.js
- MySQL
- JWT Authentication
- Bcrypt
- Multer (upload de fichiers)

## 🛠️ Installation

### Prérequis
- Node.js (v14+)
- MySQL (v8+)
- npm ou yarn

### Backend

```bash
cd Backend
npm install
```

Créez un fichier `.env` :
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=edunova
JWT_SECRET=votre_secret_jwt
```

Démarrez le serveur :
```bash
npm run dev
```

### Frontend

```bash
cd Frontend
npm install
```

Créez un fichier `.env.local` :
```env
REACT_APP_API_URL=http://localhost:5000
DISABLE_ESLINT_PLUGIN=true
```

Démarrez l'application :
```bash
npm start
```

## 📊 Base de Données

La base de données contient les tables suivantes :
- `users` - Utilisateurs (admin, enseignant, étudiant)
- `courses` - Cours
- `course_enrollments` - Inscriptions aux cours
- `quiz_questions` - Questions de quiz
- `quiz_answers` - Réponses aux quiz
- `assignments` - Devoirs
- `messages` - Messagerie
- `notifications` - Notifications
- `badges` - Système de badges
- `sessions` - Sessions utilisateur

## 🔐 Authentification

Le système utilise JWT pour l'authentification avec :
- Tokens d'accès
- Refresh tokens
- Middleware de protection des routes
- Gestion des rôles (admin, enseignant, étudiant)

## 📱 Routes Principales

### Admin
- `/admin` - Dashboard
- `/admin/users` - Gestion utilisateurs
- `/admin/courses` - Gestion cours
- `/admin/statistics` - Statistiques dynamiques
- `/admin/messaging` - Messagerie

### Enseignant
- `/teacher` - Dashboard
- `/teacher/courses` - Mes cours
- `/teacher/students` - Mes étudiants
- `/teacher/statistics` - Statistiques
- `/teacher/messaging` - Messagerie

### Étudiant
- `/student` - Dashboard
- `/student/courses` - Mes cours
- `/student/quizzes` - Quiz
- `/student/messaging` - Messagerie

## 🎯 Scripts Utiles

### Backend
```bash
npm run dev          # Démarrer en mode développement
npm start            # Démarrer en production
```

### Frontend
```bash
npm start            # Démarrer le serveur de développement
npm run build        # Build pour production
npm test             # Lancer les tests
```

## 📝 Statistiques Dynamiques

Les statistiques sont entièrement dynamiques et récupèrent les données en temps réel depuis la base de données :
- Inscriptions utilisateurs par jour de la semaine
- Top 10 des cours les plus suivis
- Répartition des utilisateurs par rôle
- Taux de complétion des cours
- Score moyen des quiz
- Utilisateurs actifs

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

## 📄 Licence

Ce projet est sous licence MIT.

## 👥 Auteurs

- **Emna Benhazem** - [GitHub](https://github.com/EmnaBenhazem)

## 🙏 Remerciements

Merci à tous les contributeurs et utilisateurs de la plateforme EduNova !
