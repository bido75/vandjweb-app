@echo off
setlocal
title Stop V and J Platform
echo Stopping only recorded V and J platform processes...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0stop-platform.ps1"
if errorlevel 1 (
  echo.
  echo The platform reported a stop error. Check runtime-logs\startup.log.
) else (
  echo.
  echo Platform stop completed. Unrelated applications and Docker containers were not stopped.
)
echo.
pause
endlocal
