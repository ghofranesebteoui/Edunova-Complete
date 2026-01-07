@echo off
echo ========================================
echo   AJOUTER NOUVEAUX ETUDIANTS CE MOIS
echo ========================================
echo.
echo Ce script va ajouter des nouveaux etudiants
echo inscrits a differentes dates de ce mois.
echo.
echo Combien d'etudiants voulez-vous ajouter?
echo (Appuyez sur Entree pour 15 par defaut)
echo.
set /p NUM_STUDENTS="Nombre d'etudiants: "

if "%NUM_STUDENTS%"=="" set NUM_STUDENTS=15

echo.
echo Ajout de %NUM_STUDENTS% nouveaux etudiants...
echo.

cd Backend
node add-new-students-this-month.js %NUM_STUDENTS%

echo.
echo ========================================
echo   TERMINE!
echo ========================================
echo.
pause
