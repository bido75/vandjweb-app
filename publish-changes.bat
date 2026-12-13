@echo off
setlocal
if "%~1"=="" (
  echo Usage: publish-changes.bat "Describe the change"
  exit /b 2
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\publish-changes.ps1" -Message "%~1"

