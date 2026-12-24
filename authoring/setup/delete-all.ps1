# Deletes the catalog collections and sites on Factory Demo, then recycles leftover
# seed trees so Channels can create the collections again.
#
#   delete-all.ps1 -Confirm
#   delete-all.ps1 -Environment factoryDemo -Confirm
#
# -Environment is the Sitecore CLI connection name. This script only runs against
# Factory Demo. Set XMC_CLIENT_ID and XMC_CLIENT_SECRET in the same PowerShell
# session. The Sites API rejects the interactive CLI login.
param(
  [string]$Environment = "factoryDemo",
  [switch]$Confirm
)

$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path

if (-not $Confirm) {
  throw "Pass -Confirm to delete Factory Demo collections, sites, and leftover seed trees."
}

$env:XMC_ENV = $Environment
& node (Join-Path $repo "tools\delete-all.mjs") --confirm
if ($LASTEXITCODE -ne 0) {
  throw "delete-all.mjs failed with exit code $LASTEXITCODE."
}
