[CmdletBinding()]
param([switch]$SkipPull)

$ErrorActionPreference = "Stop"
$secretPath = Join-Path $PSScriptRoot "secrets\tunnel-token.txt"
$envPath = Join-Path $PSScriptRoot ".env"
$metricsPort = 20241

if (Test-Path -LiteralPath $envPath) {
    foreach ($line in Get-Content -LiteralPath $envPath) {
        if ($line -match '^CLOUDFLARED_METRICS_PORT=(\d+)$') { $metricsPort = [int]$Matches[1] }
    }
}
if (-not (Test-Path -LiteralPath $secretPath)) {
    throw "No tunnel token is configured. Run cloudflared\set-token.bat first."
}
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw "Docker is not installed or is not on PATH."
}
& docker info *> $null
if ($LASTEXITCODE -ne 0) { throw "Docker Desktop is not running or this account cannot access it." }

if (-not $SkipPull) {
    & docker compose --project-directory $PSScriptRoot pull
    if ($LASTEXITCODE -ne 0) { throw "Could not pull the cloudflared image." }
}
& docker compose --project-directory $PSScriptRoot up -d --remove-orphans
if ($LASTEXITCODE -ne 0) { throw "Could not start the cloudflared container." }

$readyUrl = "http://127.0.0.1:$metricsPort/ready"
$deadline = (Get-Date).AddSeconds(60)
do {
    try {
        $response = Invoke-WebRequest -UseBasicParsing -Uri $readyUrl -TimeoutSec 3
        if ($response.StatusCode -eq 200) {
            Write-Host "Cloudflare Tunnel is ready. Metrics: http://127.0.0.1:$metricsPort/metrics"
            exit 0
        }
    } catch { }
    Start-Sleep -Seconds 2
} while ((Get-Date) -lt $deadline)

& docker compose --project-directory $PSScriptRoot logs --tail 30 cloudflared
throw "The container started but the tunnel did not become ready within 60 seconds."
