@echo off
title evil pbinfo
start "" http://localhost:6660/
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
