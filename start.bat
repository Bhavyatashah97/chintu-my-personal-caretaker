@echo off
cd /d "%~dp0"
title In Shape Daily
where py >nul 2>nul && (py -3 -m server.app %* & goto :end)
where python >nul 2>nul && (python -m server.app %* & goto :end)
echo Python was not found. Install it from https://www.python.org/downloads/ and run this again.
:end
pause
