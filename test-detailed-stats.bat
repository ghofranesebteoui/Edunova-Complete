@echo off
echo Testing Detailed Statistics API...
echo.

REM Get token from a test admin account
echo Please provide admin token:
set /p TOKEN="Enter admin token: "

echo.
echo Fetching detailed statistics...
curl -X GET "http://localhost:5000/api/admin/statistics/detailed" ^
  -H "Authorization: Bearer %TOKEN%" ^
  -H "Content-Type: application/json"

echo.
echo.
echo Test completed!
pause
