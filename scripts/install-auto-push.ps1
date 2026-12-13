[CmdletBinding()]
param(
    [string]$Remote = "origin",
    [string]$Branch = "main"
)

$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
if (-not (Test-Path (Join-Path $root ".git"))) {
    throw "Run this after the repository has been initialized."
}

$hook = @"
#!/bin/sh
remote="$Remote"
branch="$Branch"

if [ "`$(git symbolic-ref --quiet --short HEAD 2>/dev/null)" != "`$branch" ]; then
  exit 0
fi

if ! git diff-tree --no-commit-id --name-only -r HEAD | grep -Eiv '(^|/)\.env\.example$' | grep -Eiq '(^|/)(\.env($|\.)|.*credentials?.*|.*secrets?.*)|\.(pem|key)$'; then
  git push --quiet "`$remote" "HEAD:`$branch" || {
    echo "Auto-push failed. Your commit is safe locally; run publish-changes.bat later." >&2
    exit 0
  }
else
  echo "Auto-push blocked: the commit contains a sensitive-looking filename." >&2
fi
"@

$hookPath = Join-Path $root ".git\hooks\post-commit"
[System.IO.File]::WriteAllText($hookPath, $hook, [System.Text.UTF8Encoding]::new($false))
Write-Host "Auto-push installed for $Remote/$Branch. It runs after local commits and never stores credentials."
