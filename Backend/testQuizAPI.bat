@echo off
echo 🧪 Test de l'API Quiz Admin...
echo.

echo 📝 Étape 1: Connexion admin pour obtenir le token...
curl -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@edunova.tn\",\"password\":\"admin123\"}" ^
  -s > temp_login.json

echo.
echo 📋 Étape 2: Test récupération de tous les quiz...
echo (Utilisez le token obtenu ci-dessus)
echo curl -X GET "http://localhost:5000/api/admin/quizzes" -H "Authorization: Bearer YOUR_TOKEN"

echo.
echo 📊 Étape 3: Test récupération des statistiques...
echo curl -X GET "http://localhost:5000/api/admin/quizzes/stats" -H "Authorization: Bearer YOUR_TOKEN"

echo.
echo 🔍 Étape 4: Test avec filtres...
echo curl -X GET "http://localhost:5000/api/admin/quizzes?search=quiz&limit=5" -H "Authorization: Bearer YOUR_TOKEN"

echo.
echo Token de connexion:
type temp_login.json
del temp_login.json

echo.
echo 🎉 Commandes de test générées!