@echo off
call "%~dp0stop-tunnel.bat"
if errorlevel 1 exit /b %errorlevel%
call "%~dp0start-tunnel.bat"
