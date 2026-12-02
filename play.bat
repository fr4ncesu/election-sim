@echo off
rem Double-click to play (Windows): starts the game's local server in this folder and opens it in your browser.
rem Needs Python 3 from python.org (it installs the "py" launcher). Close this window to stop.
cd /d "%~dp0"
where py >nul 2>nul && (py -3 serve.py & goto :eof)
where python >nul 2>nul && (python serve.py & goto :eof)
echo Python 3 is needed: install it from https://www.python.org/downloads/ and double-click again.
pause
