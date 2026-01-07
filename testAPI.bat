@echo off
echo Test de l'API Admin EduNova
echo =============================

echo.
echo 1. Test de connexion au backend...
curl -s http://localhost:5000/health
echo.

echo.
echo 2. Test de login admin...
curl -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@edunova.com\",\"password\":\"admin123\"}" ^
  -o login_response.json

echo.
echo Reponse login:
type login_response.json
echo.

echo.
echo 3. Extraction du token...
for /f "tokens=2 delims=:, " %%a in ('findstr "token" login_response.json') do set TOKEN=%%a
set TOKEN=%TOKEN:"=%
echo Token: %TOKEN%

echo.
echo 4. Test des statistiques admin...
curl -X GET http://localhost:5000/api/admin/stats ^
  -H "Authorization: Bearer %TOKEN%" ^
  -H "Content-Type: application/json"

echo.
echo.
echo Test termine !
del login_response.json