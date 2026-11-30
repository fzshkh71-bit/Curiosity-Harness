@echo off
rem Windows: double-click this file.
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 ( py -3 serve.py & goto :end )
where python >nul 2>nul
if %errorlevel%==0 ( python serve.py & goto :end )
where node >nul 2>nul
if %errorlevel%==0 ( node serve.js & goto :end )
echo Curiosity Harness needs Python 3 or Node.js to start its local server.
echo Install Python from https://www.python.org/downloads/ and open this file again.
pause
:end
