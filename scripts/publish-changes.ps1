[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Message
)

$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Push-Location $root
try {
    git add --all
    $sensitive = git diff --cached --name-only |
        Where-Object { $_ -notmatch '(^|[\\/])\.env\.example$' } |
        Select-String -Pattern '(^|[\\/])(\.env($|\.)|.*credentials?.*|.*secrets?.*)|\.(pem|key)$'
    if ($sensitive) {
        git reset
        throw "Publish blocked: staged files include a sensitive-looking filename. Nothing was committed."
    }
    git diff --cached --quiet
    if ($LASTEXITCODE -eq 0) {
        Write-Host "No changes to publish."
        return
    }
    git commit -m $Message
    git push origin main
} finally {
    Pop-Location
}
