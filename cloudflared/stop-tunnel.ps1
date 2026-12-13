[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
& docker compose --project-directory $PSScriptRoot down
if ($LASTEXITCODE -ne 0) { throw "Could not stop the cloudflared container." }
