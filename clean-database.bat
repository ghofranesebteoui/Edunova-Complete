@echo off
echo ========================================
echo   NETTOYAGE BASE DE DONNEES EDUNOVA
echo ========================================
echo.
echo ATTENTION: Ce script va supprimer toutes les donnees
echo de test (etudiants, cours, quiz, messages, etc.)
echo.
echo Les comptes administrateurs seront conserves.
echo.
echo Voulez-vous continuer?
pause

cd Backend
node clean-database.js

echo.
pause
