# Applies or refreshes the group collection, shared, Sodexo, and portal-shell YAML in authoring/seed.
# A Deploy app build does not run this. The deploy pushes the core library only. The YAML files are the seed.
#
#   seed-content.ps1                         create or update group, then missing shared, Sodexo, and portal shell items
#   seed-content.ps1 -Publish                same, then publish the items the push touched
#   seed-content.ps1 -Reset                  write YAML field values onto existing seed items
#   seed-content.ps1 -Reset -Publish         reset, then publish
#   seed-content.ps1 -Pull                   rewrite shared and Sodexo YAML from Sitecore
#
# -Environment is the Sitecore CLI connection name (default: sodexo).
# -Reset and -Pull cannot be combined. -Publish is ignored with -Pull.
# -Reset does not delete items. -Pull covers /sitecore/content/group/shared and
# /sitecore/content/group/sodexo only. The marketing / sodexo-brand-hub shell is
# pushed, not pulled: portal setup owns the pages it creates after the shell.
param(
  [string]$Environment = "sodexo",
  [switch]$Reset,
  [switch]$Publish,
  [switch]$Pull
)

$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$sitecoreJson = Join-Path $repo "sitecore.json"
$originalJson = [System.IO.File]::ReadAllBytes($sitecoreJson)
$seedGlobLine = '    "authoring/seed/**/*.module.json"'
$moduleFiles = @(
  (Join-Path $repo "authoring\seed\shared\shared.module.json"),
  (Join-Path $repo "authoring\seed\sodexo\sodexo.module.json"),
  (Join-Path $repo "authoring\seed\portal\portal.module.json")
)
$savedModules = @{}

function Restore-SeedState {
  [System.IO.File]::WriteAllBytes($sitecoreJson, $originalJson)
  foreach ($path in $savedModules.Keys) {
    [System.IO.File]::WriteAllText($path, $savedModules[$path])
  }
}

try {
  $text = [System.IO.File]::ReadAllText($sitecoreJson)
  if ($text -notlike '*authoring/seed/**/*.module.json*') {
    $newline = if ($text.Contains("`r`n")) { "`r`n" } else { "`n" }
    $needle = '    "authoring/items/**/*.module.json"'
    $replacement = $needle + "," + $newline + $seedGlobLine
    if (-not $text.Contains($needle)) {
      throw "Could not find the serialization module glob in sitecore.json."
    }
    $updated = $text.Replace($needle, $replacement)
    $utf8 = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($sitecoreJson, $updated, $utf8)
  }

  if ($Pull -and $Reset) {
    throw "Use -Pull or -Reset, not both."
  }

  if ($Reset) {
    foreach ($path in $moduleFiles) {
      $savedModules[$path] = [System.IO.File]::ReadAllText($path)
      $patched = $savedModules[$path].Replace('"CreateOnly"', '"CreateAndUpdate"')
      [System.IO.File]::WriteAllText($path, $patched)
    }
  }

  $command = if ($Pull) { "pull" } else { "push" }
  $modules = if ($Pull) { @("Core.Shared", "Core.Sodexo") } else { @("Core.Content", "Core.Shared", "Core.Sodexo", "Core.Portal") }
  $pushArgs = @("sitecore", "ser", $command, "-n", $Environment)
  if ($Publish -and -not $Pull) { $pushArgs += "-p" }

  foreach ($module in $modules) {
    $suffix = if ($Reset -and $module -ne "Core.Content") { " (reset)" } else { "" }
    Write-Host "$(if ($Pull) { 'Pulling' } else { 'Pushing' }) $module$suffix"
    & dotnet @($pushArgs + @("-i", $module))
    if ($LASTEXITCODE -ne 0) {
      throw "dotnet sitecore ser $command -i $module failed with exit code $LASTEXITCODE."
    }
  }
}
finally {
  Restore-SeedState
}
