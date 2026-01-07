@echo off
echo ========================================
echo Configuration des Statistiques EduNova
echo ========================================
echo.

echo Etape 1: Creation de la table user_sessions...
node createUserSessionsTable.js

echo.
echo Etape 2: Ajout de la colonne category aux cours (si necessaire)...
node addCategoryToCourses.js

echo.
echo ========================================
echo Configuration terminee!
echo ========================================
echo.
echo Vous pouvez maintenant demarrer le backend avec: node server.js
echo.
pause
