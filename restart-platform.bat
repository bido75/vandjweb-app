@echo off
setlocal
title Restart V and J Platform
echo Restarting the V and J platform on its assigned alternate ports...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0restart-platform.ps1"
if errorlevel 1 (
  echo.
  echo The platform reported a restart error. Check runtime-logs\startup.log and the service error logs.
) else (
  echo.
  echo Platform restart completed.
  echo Website:      http://localhost:3010
  echo Quote portal: http://localhost:5180
  echo Quote API:    http://localhost:5010
  echo Local AI:     http://localhost:11435
)
echo.
pause
endlocal
