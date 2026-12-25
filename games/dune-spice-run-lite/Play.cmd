@echo off
title Dune Spice Run Lite
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   This game needs Node.js. You can get it for free from https://nodejs.org
  echo.
  pause
  exit /b 1
)
node tools\play.mjs
if errorlevel 1 pause
