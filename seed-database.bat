@echo off
echo ========================================
echo   SEED BASE DE DONNEES EDUNOVA
echo ========================================
echo.
echo Ce script va remplir votre base de donnees avec:
echo - 50 etudiants
echo - 10 enseignants
echo - 20 cours varies
echo - 100 quiz
echo - Inscriptions et soumissions
echo - Sessions utilisateurs sur 90 jours
echo - Messages et notifications
echo - Badges
echo.
echo ATTENTION: Cela peut prendre 2-3 minutes
echo.
pause

cd Backend
node seed-database-with-time-data.js

echo.
echo ========================================
echo   SEED TERMINE!
echo ========================================
echo.
echo Vous pouvez maintenant:
echo 1. Demarrer le backend: npm run dev
echo 2. Voir les statistiques dans l'interface admin
echo.
pause
