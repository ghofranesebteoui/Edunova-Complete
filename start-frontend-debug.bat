@echo off
echo Demarrage du Frontend EduNova en mode debug
echo ==========================================

cd Frontend

echo.
echo Verification du backend...
curl -s http://localhost:5000/health
echo.

echo.
echo Demarrage du frontend sur le port 3001...
set PORT=3001
npm start