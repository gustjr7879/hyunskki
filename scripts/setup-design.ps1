$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    & npx.cmd --yes --cache .tool-cache/npm impeccable install --providers=codex --scope=project
    if ($LASTEXITCODE -ne 0) { throw "Impeccable installation failed (exit $LASTEXITCODE)." }
} finally { Pop-Location }
