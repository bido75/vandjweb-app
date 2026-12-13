[CmdletBinding()]
param()

$ErrorActionPreference = "Continue"
$metricsPort = 20241
$envPath = Join-Path $PSScriptRoot ".env"
if (Test-Path -LiteralPath $envPath) {
    foreach ($line in Get-Content -LiteralPath $envPath) {
        if ($line -match '^CLOUDFLARED_METRICS_PORT=(\d+)$') { $metricsPort = [int]$Matches[1] }
    }
}
& docker compose --project-directory $PSScriptRoot ps
try {
    $response = Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$metricsPort/ready" -TimeoutSec 3
    if ($response.StatusCode -eq 200) { Write-Host "Tunnel readiness: READY" -ForegroundColor Green }
} catch {
    Write-Host "Tunnel readiness: NOT READY" -ForegroundColor Yellow
}
