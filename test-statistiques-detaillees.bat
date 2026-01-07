@echo off
echo ========================================
echo   Test Statistiques Detaillees
echo ========================================
echo.

echo [1/3] Verification du backend...
curl -s http://localhost:5000/health >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERREUR] Backend non demarre!
    echo Veuillez demarrer le backend avec: start-backend-only.bat
    pause
    exit /b 1
)
echo [OK] Backend demarre sur le port 5000

echo.
echo [2/3] Demarrage du frontend...
echo Ouvrez votre navigateur sur: http://localhost:3000
echo.
echo [3/3] Instructions:
echo   1. Connectez-vous en tant qu'admin
echo   2. Allez dans Statistiques
echo   3. Faites defiler jusqu'a "Statistiques Detaillees"
echo   4. Verifiez que le tableau affiche 8 metriques
echo.

cd Frontend
start npm start

echo.
echo Frontend en cours de demarrage...
echo Appuyez sur une touche pour fermer cette fenetre
pause >nul
