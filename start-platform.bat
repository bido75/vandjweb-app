@echo off
setlocal
title Start V and J Platform
echo Starting the V and J platform without stopping unrelated applications...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-platform.ps1"
if errorlevel 1 (
  echo.
  echo The platform reported a startup error. Check runtime-logs\startup.log and the service error logs.
) else (
  echo.
  echo Platform start completed.
  echo Website:     http://localhost:3010
  echo Quote portal: http://localhost:5180
  echo Quote API:    http://localhost:5010
  echo Local AI:     http://localhost:11435
)
echo.
pause
endlocal
