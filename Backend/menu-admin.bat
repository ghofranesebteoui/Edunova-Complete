@echo off
chcp 65001 >nul
:menu
cls
echo ========================================
echo   MENU ADMINISTRATION EDUNOVA
echo ========================================
echo.
echo 1. Vérifier la configuration
echo 2. Afficher les statistiques
echo 3. Vérifier les données étudiants
echo 4. Tester l'API étudiant
echo 5. Tester le flux complet
echo 6. Réinitialiser un mot de passe
echo 7. Corriger les rôles utilisateurs
echo 8. Corriger les profils
echo 9. Corriger les collations
echo 0. Quitter
echo.
echo ========================================
echo.

set /p choice="Votre choix (0-9): "

if "%choice%"=="1" goto verify
if "%choice%"=="2" goto stats
if "%choice%"=="3" goto check_students
if "%choice%"=="4" goto test_api
if "%choice%"=="5" goto test_flow
if "%choice%"=="6" goto reset_password
if "%choice%"=="7" goto fix_roles
if "%choice%"=="8" goto fix_profiles
if "%choice%"=="9" goto fix_collation
if "%choice%"=="0" goto end

echo Choix invalide!
timeout /t 2 >nul
goto menu

:verify
cls
echo ========================================
echo   VERIFICATION DE LA CONFIGURATION
echo ========================================
echo.
node verify-setup.js
echo.
pause
goto menu

:stats
cls
echo ========================================
echo   STATISTIQUES DE LA BASE DE DONNEES
echo ========================================
echo.
node show-database-stats.js
echo.
pause
goto menu

:check_students
cls
echo ========================================
echo   DONNEES DES ETUDIANTS
echo ========================================
echo.
node check-student-data.js
echo.
pause
goto menu

:test_api
cls
echo ========================================
echo   TEST DE L'API ETUDIANT
echo ========================================
echo.
node test-student-api.js
echo.
pause
goto menu

:test_flow
cls
echo ========================================
echo   TEST DU FLUX COMPLET
echo ========================================
echo.
node test-complete-flow.js
echo.
pause
goto menu

:reset_password
cls
echo ========================================
echo   REINITIALISATION DE MOT DE PASSE
echo ========================================
echo.
node reset-password.js
echo.
pause
goto menu

:fix_roles
cls
echo ========================================
echo   CORRECTION DES ROLES
echo ========================================
echo.
node fix-user-roles.js
echo.
pause
goto menu

:fix_profiles
cls
echo ========================================
echo   CORRECTION DES PROFILS
echo ========================================
echo.
node fix-profiles.js
echo.
pause
goto menu

:fix_collation
cls
echo ========================================
echo   CORRECTION DES COLLATIONS
echo ========================================
echo.
node fix-collation.js
echo.
pause
goto menu

:end
echo.
echo Au revoir!
timeout /t 1 >nul
exit
