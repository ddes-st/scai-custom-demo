# Creates the brands, collections, and sites in authoring/setup/catalog.json.
# Default: every brand. -Brand, -Collection, and -Site limit the run.
# The deploy still pushes the core library only. This script registers Channels,
# pushes the seed YAML, then runs each selected site's setup script.
#
#   setup.ps1
#   setup.ps1 -Brand sodexo
#   setup.ps1 -Brand sodexo -Collection sodexo-marketing
#   setup.ps1 -Brand sodexo -Collection sodexo-marketing -Site brand-hub
#   setup.ps1 -Publish
#   setup.ps1 -Reset -Publish
#   setup.ps1 -Pull
#
# -Environment is the Sitecore CLI connection name (default: sodexo).
# -Publish and -Reset are passed to the seed and to each site setup.
# -Pull rewrites pullable YAML only. It does not run a site setup.
param(
  [string]$Environment = "sodexo",
  [string]$Brand = "",
  [string]$Collection = "",
  [string]$Site = "",
  [switch]$Reset,
  [switch]$Publish,
  [switch]$Pull
)

$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path

$seedArgs = @{ Environment = $Environment }
if ($Brand) { $seedArgs.Brand = $Brand }
if ($Collection) { $seedArgs.Collection = $Collection }
if ($Site) { $seedArgs.Site = $Site }
if ($Reset) { $seedArgs.Reset = $true }
if ($Publish) { $seedArgs.Publish = $true }
if ($Pull) { $seedArgs.Pull = $true }

& (Join-Path $PSScriptRoot "..\seed\seed-content.ps1") @seedArgs
if (-not $?) { throw "seed-content.ps1 failed." }
if ($Pull) { return }
Write-Host "Seed finished. Running site setup."

$env:XMC_ENV = $Environment
if ($Brand) { $env:XMC_BRAND = $Brand } else { Remove-Item Env:XMC_BRAND -ErrorAction SilentlyContinue }
if ($Collection) { $env:XMC_COLLECTION = $Collection } else { Remove-Item Env:XMC_COLLECTION -ErrorAction SilentlyContinue }
if ($Site) { $env:XMC_SITE = $Site } else { Remove-Item Env:XMC_SITE -ErrorAction SilentlyContinue }

$catalogArgs = @((Join-Path $repo "tools\setup-catalog.mjs"))
if ($Brand) { $catalogArgs += @("--brand", $Brand) }
if ($Collection) { $catalogArgs += @("--collection", $Collection) }
if ($Site) { $catalogArgs += @("--site", $Site) }
$selection = ((& node @catalogArgs) | Out-String) | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw "Could not read authoring/setup/catalog.json." }

foreach ($site in @($selection.sites)) {
  if (-not $site.setup) { continue }
  Write-Host "Setting up $($site.collection)/$($site.site)"
  $env:XMC_COLLECTION = $site.collection
  $env:XMC_SITE = $site.site
  $setupArgs = @((Join-Path $repo ($site.setup -replace "/", "\")))
  if ($Publish) { $setupArgs += "-Publish" }
  if ($Reset) { $setupArgs += "-Reset" }
  & node @setupArgs
  if ($LASTEXITCODE -ne 0) { throw "$($site.setup) failed with exit code $LASTEXITCODE." }
}
