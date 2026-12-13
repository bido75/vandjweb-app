$ErrorActionPreference = "Continue"

$platformRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$logRoot = Join-Path $platformRoot "runtime-logs"
$pidFile = Join-Path $platformRoot ".runtime-pids.json"
$localAiRoot = Join-Path $platformRoot "local-ai"
New-Item -ItemType Directory -Path $logRoot -Force | Out-Null

function Get-ListenerPid([int]$Port) {
  $listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($listener) { return [int]$listener.OwningProcess }
  foreach ($line in (& netstat -ano -p tcp 2>$null)) {
    if ($line -match "^\s*TCP\s+\S+:$Port\s+\S+\s+LISTENING\s+(\d+)\s*$") { return [int]$Matches[1] }
  }
  return $null
}

if (Test-Path -LiteralPath $pidFile) {
  $records = Get-Content -LiteralPath $pidFile -Raw | ConvertFrom-Json
  foreach ($property in $records.PSObject.Properties) {
    $name = $property.Name
    $record = $property.Value
    $expectedPid = [int]$record.pid
    $port = [int]$record.port
    $listenerPid = Get-ListenerPid $port
    if ($listenerPid -eq $expectedPid) {
      Stop-Process -Id $expectedPid -Force -ErrorAction SilentlyContinue
      Add-Content -LiteralPath (Join-Path $logRoot "startup.log") -Value "$(Get-Date -Format o) $name stopped: PID $expectedPid released port $port."
    } elseif ($listenerPid) {
      Add-Content -LiteralPath (Join-Path $logRoot "startup.log") -Value "$(Get-Date -Format o) $name not stopped: port $port belongs to unrecorded PID $listenerPid."
    } else {
      Add-Content -LiteralPath (Join-Path $logRoot "startup.log") -Value "$(Get-Date -Format o) $name was already stopped: port $port is free."
    }
  }
  Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
} else {
  Add-Content -LiteralPath (Join-Path $logRoot "startup.log") -Value "$(Get-Date -Format o) no recorded platform PIDs were found; no Windows processes were stopped."
}

# Stop only this Compose project's Ollama service. Other Docker applications are untouched.
if (Test-Path -LiteralPath (Join-Path $localAiRoot "docker-compose.yml")) {
  & docker compose --project-directory $localAiRoot stop ollama 2>> (Join-Path $logRoot "docker.err.log")
}
