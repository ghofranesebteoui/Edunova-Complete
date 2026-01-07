@echo off
echo ========================================
echo       LANCEMENT D'EDUNOVA
echo ========================================

echo.
echo [1/4] Installation Backend...
cd Backend
call npm install
if errorlevel 1 (
    echo ERREUR: Installation Backend echouee
    pause
    exit /b 1
)

echo.
echo [2/4] Demarrage Backend...
start "EduNova Backend" cmd /k "npm run dev"

echo.
echo [3/4] Installation Frontend...
cd ../Frontend
call npm install
if errorlevel 1 (
    echo ERREUR: Installation Frontend echouee
    pause
    exit /b 1
)

echo.
echo [4/4] Demarrage Frontend...
start "EduNova Frontend" cmd /k "npm start"

echo.
echo ========================================
echo       EDUNOVA DEMARRE AVEC SUCCES!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Appuyez sur une touche pour fermer...
pause > nul