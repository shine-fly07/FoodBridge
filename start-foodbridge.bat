@echo off
setlocal

cd /d "%~dp0foodbridge"

start "FoodBridge Backend" cmd /k "set DEMO_MODE=true&&npm --prefix backend run start"
start "FoodBridge Portal" cmd /k "npm --prefix web-portal run dev -- --host 127.0.0.1 --port 5174 --strictPort"

timeout /t 5 /nobreak >nul
start "" "http://127.0.0.1:5174"
