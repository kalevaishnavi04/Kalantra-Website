@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 20 or newer is needed: https://nodejs.org & pause & exit /b 1)
echo Keep this window open while you view the site. Close it to stop.
start "" cmd /c "timeout /t 2 >nul & start http://localhost:5500"
node server\server.js
pause
