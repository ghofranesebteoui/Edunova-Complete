@echo off
echo ========================================
echo Installation de Chart.js pour EduNova
echo ========================================
echo.

cd /d "%~dp0"

echo Installation de chart.js et react-chartjs-2...
call npm install chart.js react-chartjs-2

echo.
echo ========================================
echo Installation terminee!
echo ========================================
echo.
echo Vous pouvez maintenant demarrer l'application avec: npm start
echo.
pause
