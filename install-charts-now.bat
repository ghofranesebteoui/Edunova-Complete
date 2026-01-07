@echo off
echo ========================================
echo Installation de Chart.js
echo ========================================
echo.

cd Frontend
echo Installation en cours...
call npm install chart.js react-chartjs-2

echo.
echo ========================================
echo Installation terminee!
echo ========================================
echo.
echo Redemarrage de l'application...
call npm start

pause
