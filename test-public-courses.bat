@echo off
echo ========================================
echo Test des Routes Publiques des Cours
echo ========================================
echo.

cd Backend
node testPublicCoursesAPI.js

echo.
echo ========================================
echo Test termine!
echo ========================================
pause
