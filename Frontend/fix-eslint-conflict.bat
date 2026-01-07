@echo off
echo ========================================
echo Correction du conflit ESLint
echo ========================================
echo.

echo Suppression du cache et node_modules...
rmdir /s /q node_modules 2>nul
rmdir /s /q .cache 2>nul
del package-lock.json 2>nul

echo.
echo Reinstallation des dependances...
call npm install

echo.
echo Nettoyage du cache npm...
call npm cache clean --force

echo.
echo ========================================
echo Correction terminee!
echo ========================================
echo.
echo Redemarrage de l'application...
call npm start

pause
