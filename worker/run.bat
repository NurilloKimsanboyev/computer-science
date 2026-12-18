@echo off
cd /d "%~dp0"
if not exist .venv python -m venv .venv
.venv\Scripts\python -m pip install -q --disable-pip-version-check -r requirements.txt
:loop
.venv\Scripts\python worker.py
timeout /t 10 /nobreak >nul
goto loop
