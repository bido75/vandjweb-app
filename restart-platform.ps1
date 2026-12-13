$platformRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
& (Join-Path $platformRoot "stop-platform.ps1")
Start-Sleep -Seconds 3
& (Join-Path $platformRoot "start-platform.ps1")
