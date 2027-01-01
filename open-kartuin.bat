@echo off
cd /d "%~dp0"
echo Starting kartu.in. The page opens in a few seconds. Close this window to stop it.
start "" /min cmd /c "timeout /t 6 /nobreak >nul & start http://localhost:3000"
call npm run dev
pause
