@echo off
echo ========================================
echo   VERIFICATION ET DEMARRAGE EDUNOVA
echo ========================================
echo.

cd Backend

echo [1/2] Verification de la configuration...
node verify-setup.js

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERREUR: La verification a echoue
    pause
    exit /b 1
)

echo.
echo [2/2] Demarrage du serveur backend...
echo.
echo Appuyez sur Ctrl+C pour arreter le serveur
echo.

node server.js

pause
