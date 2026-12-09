@echo off
set "ROOT=%~dp0"
echo Starting Paw Prints backend and frontend...
start "Paw Prints Backend" /D "%ROOT%backend" cmd /k "npm install && npm run dev"
timeout /t 3 /nobreak > nul
start "Paw Prints Frontend" /D "%ROOT%frontend" cmd /k "npm install && npm start"
echo.
echo Frontend: http://localhost:3000
echo Backend health: http://localhost:5000/api/health
echo.
pause
