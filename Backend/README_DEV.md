# 📚 Documentation Développeur - eduNova Backend

## 🎯 Vue d'ensemble

Backend de la plateforme eduNova construit avec Node.js, Express et MySQL.

## 🔧 Configuration

### Variables d'environnement (.env)

```env
# Base de données
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=edunova
DB_PORT=3306

# Serveur
PORT=5000
NODE_ENV=development

# Sécurité
JWT_SECRET=your_jwt_secret_key_change_this_in_production

# Email (optionnel)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_email_password
```

## 📁 Structure du Projet

```
Backend/
├── src/
│   ├── config/
│   │   └── db.js                    # Configuration MySQL
│   ├── middlewares/
│   │   └── authMiddleware.js        # Authentification JWT
│   ├── modules/
│   │   ├── auth/                    # Authentification
│   │   ├── student/                 # Fonctionnalités étudiants
│   │   ├── teacher/                 # Fonctionnalités enseignants
│   │   ├── admin/                   # Administration
│   │   ├── profile/                 # Gestion des profils
│   │   ├── course/                  # Gestion des cours
│   │   ├── assignment/              # Devoirs et quiz
│   │   ├── messaging/               # Messagerie
│   │   └── notifications/           # Notifications
│   ├── routes/                      # Routes supplémentaires
│   └── utils/                       # Utilitaires
├── uploads/                         # Fichiers uploadés
├── server.js                        # Point d'entrée
├── .env                             # Configuration (ne pas commiter)
└── package.json                     # Dépendances
```

## 🗄️ Schéma de Base de Données

### Tables Principales

#### users

```sql
- id (INT, PK, AUTO_INCREMENT)
- first_name (VARCHAR)
- last_name (VARCHAR)
- email (VARCHAR, UNIQUE)
- password_hash (VARCHAR)
- role (ENUM: 'admin', 'enseignant', 'etudiant')
- created_at (DATETIME)
```

#### profile

```sql
- id (INT, PK, AUTO_INCREMENT)
- email (VARCHAR, FK -> users.email)
- phone (VARCHAR)
- address (TEXT)
- age (INT)
- profile_image (LONGTEXT) # Base64
- level (VARCHAR)
- enrollment_year (INT)
- specialty (VARCHAR)
- years_experience (INT)
```

#### courses

```sql
- id (INT, PK, AUTO_INCREMENT)
- title (VARCHAR)
- description (TEXT)
- teacherId (INT, FK -> users.id)
- createdAt (DATETIME)
```

#### course_enrollments

```sql
- id (INT, PK, AUTO_INCREMENT)
- student_id (INT, FK -> users.id)
- course_id (INT, FK -> courses.id)
- status (ENUM: 'active', 'inactive')
- enrolled_at (DATETIME)
```

#### assignments

```sql
- id (INT, PK, AUTO_INCREMENT)
- course_id (INT, FK -> courses.id)
- teacher_id (INT, FK -> users.id)
- title (VARCHAR)
- description (TEXT)
- type (ENUM: 'quiz', 'assignment')
- due_date (DATETIME)
- total_points (DECIMAL)
- status (ENUM: 'draft', 'published')
```

## 🔐 Authentification

### JWT Token

Le système utilise JWT pour l'authentification. Le token est généré lors de la connexion et doit être inclus dans les headers :

```javascript
Authorization: Bearer <token>
```

### Middleware d'authentification

```javascript
const authMiddleware = require("./middlewares/authMiddleware");

// Protéger une route
router.get("/protected", authMiddleware, (req, res) => {
  // req.user contient les infos de l'utilisateur
  const userId = req.user.id;
  const userRole = req.user.role;
});
```

## 📡 API Endpoints

### Authentification

```
POST /api/auth/register    # Inscription
POST /api/auth/login       # Connexion
POST /api/auth/logout      # Déconnexion
POST /api/auth/google      # Connexion Google
```

### Profil

```
GET  /api/profile/me           # Récupérer le profil
PUT  /api/profile/me           # Mettre à jour le profil
PUT  /api/profile/me/password  # Changer le mot de passe
POST /api/profile/me/avatar    # Uploader l'avatar
```

### Étudiant

```
GET    /api/student/courses                    # Liste des cours
GET    /api/student/courses/available          # Cours disponibles
GET    /api/student/courses/:id                # Détails d'un cours
POST   /api/student/courses/:id/enroll         # S'inscrire
DELETE /api/student/courses/:id/enroll         # Se désinscrire
GET    /api/student/quizzes                    # Liste des quiz
GET    /api/student/quizzes/:id                # Détails d'un quiz
POST   /api/student/quizzes/:id/submit         # Soumettre un quiz
GET    /api/student/badges                     # Badges gagnés
```

## 🛠️ Scripts Utiles

### Scripts de Vérification

```bash
# Vérifier la configuration complète
node verify-setup.js

# Afficher les statistiques
node show-database-stats.js

# Vérifier les données étudiants
node check-student-data.js

# Tester l'API étudiant
node test-student-api.js

# Tester le flux complet
node test-complete-flow.js
```

### Scripts de Correction

```bash
# Corriger les rôles utilisateurs
node fix-user-roles.js

# Créer les profils manquants
node fix-profiles.js

# Corriger les collations
node fix-collation.js

# Créer la table user_sessions
node createUserSessionsTable.js
```

### Scripts de Gestion

```bash
# Réinitialiser un mot de passe
node reset-password.js

# Menu administrateur (Windows)
menu-admin.bat
```

## 🧪 Tests

### Tester une route avec curl

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test.student@edunova.tn","password":"Test123456"}'

# Récupérer le profil
curl http://localhost:5000/api/profile/me \
  -H "Authorization: Bearer <token>"
```

### Tester avec Postman

1. Importer la collection (si disponible)
2. Configurer l'environnement avec `baseUrl = http://localhost:5000`
3. Obtenir un token via `/api/auth/login`
4. Utiliser le token dans les autres requêtes

## 🐛 Débogage

### Activer les logs détaillés

Les logs sont déjà activés dans le middleware d'authentification :

```javascript
console.log("🔐 Auth Header:", authHeader ? "✅ Présent" : "❌ Absent");
console.log("🎫 Token extrait:", token.substring(0, 20) + "...");
console.log("✅ Token vérifié pour user:", decoded.id, "role:", decoded.role);
```

### Problèmes courants

#### 1. "Cannot connect to database"

- Vérifier que MySQL est démarré
- Vérifier les paramètres dans `.env`
- Tester : `node verify-setup.js`

#### 2. "Token expired" ou "Invalid token"

- Le token JWT expire après 24h
- Se reconnecter pour obtenir un nouveau token

#### 3. "Illegal mix of collations"

- Exécuter : `node fix-collation.js`
- Les collations doivent être `utf8mb4_general_ci`

#### 4. Utilisateurs sans données

- Exécuter : `node fix-user-roles.js`
- Exécuter : `node fix-profiles.js`

## 📦 Dépendances Principales

```json
{
  "express": "^5.1.0", // Framework web
  "mysql2": "^3.15.3", // Driver MySQL
  "bcryptjs": "^3.0.3", // Hashage des mots de passe
  "jsonwebtoken": "^9.0.2", // JWT
  "dotenv": "^17.2.3", // Variables d'environnement
  "cors": "^2.8.5", // CORS
  "helmet": "^8.1.0", // Sécurité
  "morgan": "^1.10.1", // Logs HTTP
  "multer": "^2.0.2" // Upload de fichiers
}
```

## 🔒 Sécurité

### Bonnes Pratiques

1. **Ne jamais commiter `.env`**
2. **Utiliser des mots de passe forts**
3. **Changer `JWT_SECRET` en production**
4. **Valider toutes les entrées utilisateur**
5. **Utiliser HTTPS en production**
6. **Limiter les CORS aux domaines autorisés**

### Hashage des Mots de Passe

```javascript
const bcrypt = require("bcryptjs");

// Hasher
const hash = await bcrypt.hash(password, 10);

// Vérifier
const isValid = await bcrypt.compare(password, hash);
```

### Génération de Token JWT

```javascript
const jwt = require("jsonwebtoken");

const token = jwt.sign(
  { id: user.id, email: user.email, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "24h" }
);
```

## 🚀 Déploiement

### Checklist Pré-Déploiement

- [ ] Changer `JWT_SECRET`
- [ ] Configurer les variables d'environnement de production
- [ ] Activer HTTPS
- [ ] Configurer les CORS pour le domaine de production
- [ ] Désactiver les logs de débogage
- [ ] Configurer les sauvegardes de la base de données
- [ ] Tester toutes les routes
- [ ] Vérifier les limites de taille d'upload

### Variables d'Environnement Production

```env
NODE_ENV=production
DB_HOST=<production-db-host>
DB_USER=<production-db-user>
DB_PASSWORD=<strong-password>
DB_NAME=edunova_prod
JWT_SECRET=<strong-random-secret>
PORT=5000
```

## 📞 Support

Pour toute question ou problème :

1. Consulter ce README
2. Exécuter `node verify-setup.js`
3. Consulter `CORRECTIONS.md`
4. Vérifier les logs du serveur

---

**Dernière mise à jour:** 6 janvier 2026  
**Version:** 1.0
