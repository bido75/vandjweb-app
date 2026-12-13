[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$secretDirectory = Join-Path $PSScriptRoot "secrets"
$secretPath = Join-Path $secretDirectory "tunnel-token.txt"
$secureToken = Read-Host "Paste the NEW Cloudflare Tunnel token" -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureToken)
try {
    $token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer).Trim()
    if ($token.Length -lt 80 -or $token -match "\s") {
        throw "The supplied value does not look like a Cloudflare Tunnel token."
    }
    New-Item -ItemType Directory -Path $secretDirectory -Force | Out-Null
    [IO.File]::WriteAllText($secretPath, $token, [Text.UTF8Encoding]::new($false))
} finally {
    if ($pointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    }
    $token = $null
}

Write-Host "Tunnel token saved to the Git-ignored Docker secret file."
