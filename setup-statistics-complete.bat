@echo off
echo ========================================
echo Configuration Complete des Statistiques
echo ========================================
echo.

cd Backend

echo Etape 1: Installation des dependances (si necessaire)...
call npm install

echo.
echo Etape 2: Initialisation de la base de donnees...
node init-statistics-data.js

echo.
echo ========================================
echo Configuration terminee!
echo ========================================
echo.
echo Demarrage du backend...
call npm run dev

pause
