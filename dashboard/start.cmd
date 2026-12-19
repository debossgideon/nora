@echo off
rem Opens the dashboard, starting the server first if it isn't running.
cd /d "%~dp0"
netstat -ano | findstr /r /c:"127.0.0.1:4545 .*LISTENING" >nul || (wscript run-hidden.vbs & timeout /t 2 /nobreak >nul)
start "" http://jarvis.localhost
