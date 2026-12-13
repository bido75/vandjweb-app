$ErrorActionPreference = "Continue"

$platformRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$logRoot = Join-Path $platformRoot "runtime-logs"
$websiteRoot = Join-Path $platformRoot "vandj-site"
$backendRoot = Join-Path $platformRoot "quote-platform\backend"
$portalRoot = Join-Path $platformRoot "quote-platform\frontend"
$localAiRoot = Join-Path $platformRoot "local-ai"
New-Item -ItemType Directory -Path $logRoot -Force | Out-Null
$pidFile = Join-Path $platformRoot ".runtime-pids.json"
$pidRecords = [ordered]@{}
$existingRecords = $null
if (Test-Path -LiteralPath $pidFile) {
  $existingRecords = Get-Content -LiteralPath $pidFile -Raw | ConvertFrom-Json
}

$ports = [ordered]@{
  website = 3010
  quoteApi = 5010
  quotePortal = 5180
  localAi = 11435
}

function Test-ListeningPort([int]$Port) {
  return [bool](Get-ListenerPid $Port)
}

function Get-ListenerPid([int]$Port) {
  $listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($listener) { return [int]$listener.OwningProcess }
  foreach ($line in (& netstat -ano -p tcp 2>$null)) {
    if ($line -match "^\s*TCP\s+\S+:$Port\s+\S+\s+LISTENING\s+(\d+)\s*$") { return [int]$Matches[1] }
  }
  return $null
}

function Wait-ForListener([int]$Port, [int]$TimeoutSeconds = 150) {
  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
  while ((Get-Date) -lt $deadline) {
    $owner = Get-ListenerPid $Port
    if ($owner) { return $owner }
    Start-Sleep -Seconds 2
  }
  return $null
}

function Start-PlatformProcess {
  param([string]$Name, [int]$Port, [string]$FilePath, [string[]]$Arguments, [string]$WorkingDirectory)
  if (Test-ListeningPort $Port) {
    $listenerPid = Get-ListenerPid $Port
    $previous = if ($script:existingRecords) { $script:existingRecords.PSObject.Properties[$Name].Value } else { $null }
    if ($previous -and [int]$previous.pid -eq $listenerPid -and [int]$previous.port -eq $Port) {
      $script:pidRecords[$Name] = [ordered]@{ pid = $listenerPid; port = $Port }
    }
    Add-Content -LiteralPath (Join-Path $logRoot "startup.log") -Value "$(Get-Date -Format o) $Name skipped: port $Port is already listening."
    return
  }
  Start-Process -FilePath $FilePath -ArgumentList $Arguments -WorkingDirectory $WorkingDirectory -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $logRoot "$Name.out.log") -RedirectStandardError (Join-Path $logRoot "$Name.err.log")
  $listenerPid = Wait-ForListener $Port
  if ($listenerPid) {
    $script:pidRecords[$Name] = [ordered]@{ pid = $listenerPid; port = $Port }
    Add-Content -LiteralPath (Join-Path $logRoot "startup.log") -Value "$(Get-Date -Format o) $Name started on port $Port with listener PID $listenerPid."
  } else {
    Add-Content -LiteralPath (Join-Path $logRoot "startup.log") -Value "$(Get-Date -Format o) $Name did not begin listening on port $Port within the timeout."
  }
}

# Docker is optional. A stopped or inaccessible Docker Desktop must never block the website/API.
if ((Test-Path -LiteralPath (Join-Path $localAiRoot "docker-compose.yml")) -and -not (Test-ListeningPort $ports.localAi)) {
  & docker info *> $null
  if ($LASTEXITCODE -eq 0) {
    & docker compose --project-directory $localAiRoot up -d 2>> (Join-Path $logRoot "docker.err.log")
    if ($LASTEXITCODE -ne 0) {
      Add-Content -LiteralPath (Join-Path $logRoot "startup.log") -Value "$(Get-Date -Format o) local AI skipped: Docker Compose could not start it."
    }
  } else {
    Add-Content -LiteralPath (Join-Path $logRoot "startup.log") -Value "$(Get-Date -Format o) local AI skipped: Docker Desktop is unavailable to this account."
  }
}

$env:PORT = [string]$ports.quoteApi
$env:FLASK_DEBUG = "false"
Start-PlatformProcess -Name "quote-api" -Port $ports.quoteApi -FilePath "py.exe" -Arguments @("app.py") -WorkingDirectory $backendRoot

$env:VITE_API_PROXY = "http://127.0.0.1:$($ports.quoteApi)"
Start-PlatformProcess -Name "quote-portal" -Port $ports.quotePortal -FilePath "npm.cmd" -Arguments @("run", "dev", "--", "--host", "127.0.0.1", "--port", [string]$ports.quotePortal) -WorkingDirectory $portalRoot

Start-PlatformProcess -Name "website" -Port $ports.website -FilePath "npm.cmd" -Arguments @("run", "dev", "--", "--hostname", "127.0.0.1", "--port", [string]$ports.website) -WorkingDirectory $websiteRoot

$ports | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $platformRoot ".runtime-ports.json")
$pidRecords | ConvertTo-Json -Depth 3 | Set-Content -LiteralPath $pidFile
