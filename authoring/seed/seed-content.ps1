# Applies or refreshes the seed YAML in authoring/seed for the brands in authoring/setup/catalog.json.
# A Deploy app build does not run this. The deploy pushes the core library only. The YAML files are the seed.
#
#   seed-content.ps1                         every brand: register Channels, then push the seed
#   seed-content.ps1 -Brand sodexo           one brand
#   seed-content.ps1 -Brand sodexo -Collection sodexo-marketing
#   seed-content.ps1 -Publish                same, then publish each module path and its subitems
#   seed-content.ps1 -Reset                  write YAML field values onto existing seed items
#   seed-content.ps1 -Reset -Publish         reset, then publish
#   seed-content.ps1 -Pull                   rewrite pullable site YAML from Sitecore
#
# -Environment is the Sitecore CLI connection name (default: sodexo).
# -Reset and -Pull cannot be combined. -Publish is ignored with -Pull.
# -Reset does not delete items. -Pull covers the catalog modules marked pull.
# Channels creates the site items first. When those items still have the Empty
# site templates, the seed writes the YAML field values onto them. Later runs
# add missing items and leave existing items as they are.
# The full flow, including each site's setup script, is authoring/setup/setup.ps1.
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
$sitecoreJson = Join-Path $repo "sitecore.json"
$originalJson = [System.IO.File]::ReadAllBytes($sitecoreJson)
$seedGlobLine = '    "authoring/seed/**/*.module.json"'
$savedModules = @{}
$fillModules = @()

function Get-SetupSelection {
  $catalogArgs = @((Join-Path $repo "tools\setup-catalog.mjs"))
  if ($Brand) { $catalogArgs += @("--brand", $Brand) }
  if ($Collection) { $catalogArgs += @("--collection", $Collection) }
  if ($Site) { $catalogArgs += @("--site", $Site) }
  $json = & node @catalogArgs
  if ($LASTEXITCODE -ne 0) { throw "Could not read authoring/setup/catalog.json." }
  return (($json | Out-String) | ConvertFrom-Json)
}

function Restore-SeedState {
  [System.IO.File]::WriteAllBytes($sitecoreJson, $originalJson)
  foreach ($path in $savedModules.Keys) {
    [System.IO.File]::WriteAllText($path, $savedModules[$path])
  }
  & node (Join-Path $repo "tools\align-seed-ids.mjs") restore
  if ($LASTEXITCODE -ne 0) {
    Write-Warning "Seed id restore failed. Run: node tools/align-seed-ids.mjs restore"
  }
}

function Get-SeedModuleFile([string]$Name) {
  $catalog = Get-Content (Join-Path $repo "authoring\setup\catalog.json") -Raw | ConvertFrom-Json
  foreach ($brand in @($catalog.brands)) {
    foreach ($collection in @($brand.collections)) {
      foreach ($module in @($collection.modules)) {
        if ($module.name -eq $Name) { return [string]$module.file }
      }
    }
  }
  throw "Catalog module $Name is missing."
}

function Publish-SeedPath([string]$Path, [string]$Scope) {
  for ($attempt = 1; $attempt -le 3; $attempt++) {
    Write-Host "Publishing $Path"
    if ($Scope -eq "SingleItem") {
      & dotnet sitecore publish item -n $Environment -p $Path
    } else {
      & dotnet sitecore publish item -n $Environment -p $Path -sub
    }
    if ($LASTEXITCODE -eq 0) { return }
    if ($attempt -lt 3) {
      Write-Host "Publish retry $attempt for $Path"
      Start-Sleep -Seconds 10
    }
  }
  throw "Publish failed for $Path."
}

function Publish-SeedModule([string]$Name) {
  $moduleFile = Join-Path $repo ((Get-SeedModuleFile $Name) -replace "/", "\")
  $module = Get-Content $moduleFile -Raw | ConvertFrom-Json
  foreach ($include in @($module.items.includes)) {
    if (-not $include.path) { continue }
    Publish-SeedPath -Path $include.path -Scope $include.scope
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

  $env:XMC_ENV = $Environment
  if ($Brand) { $env:XMC_BRAND = $Brand } else { Remove-Item Env:XMC_BRAND -ErrorAction SilentlyContinue }
  if ($Collection) { $env:XMC_COLLECTION = $Collection } else { Remove-Item Env:XMC_COLLECTION -ErrorAction SilentlyContinue }
  if ($Site) { $env:XMC_SITE = $Site } else { Remove-Item Env:XMC_SITE -ErrorAction SilentlyContinue }
  $selection = Get-SetupSelection
  Write-Host ("Setup selection: " + ($selection.brands -join ", ") + " / " + (($selection.collections | ForEach-Object { $_.id }) -join ", "))

  if ($Reset) {
    foreach ($relative in @($selection.resetFiles)) {
      $path = Join-Path $repo ($relative -replace "/", "\")
      $savedModules[$path] = [System.IO.File]::ReadAllText($path)
      $patched = $savedModules[$path].Replace('"CreateOnly"', '"CreateAndUpdate"')
      [System.IO.File]::WriteAllText($path, $patched)
    }
  }

  if (-not $Pull) {
    Write-Host "Registering collections and sites with Channels"
    & node (Join-Path $repo "tools\ensure-channels.mjs")
    if ($LASTEXITCODE -ne 0) {
      throw "Channels registration did not finish (exit $LASTEXITCODE)."
    }
    & node (Join-Path $repo "tools\align-seed-ids.mjs") apply
    if ($LASTEXITCODE -ne 0) {
      throw "Could not align the seed ids with the sites Channels created."
    }
    if (-not $Reset) {
      $scaffold = ((& node (Join-Path $repo "tools\seed-scaffold.mjs")) | Out-String) | ConvertFrom-Json
      if ($LASTEXITCODE -ne 0) {
        throw "Could not check whether Channels still owns the site items."
      }
      if ($scaffold.fill) {
        Write-Host "Writing seed fields onto the items Channels created."
        foreach ($reason in @($scaffold.reasons)) { Write-Host "  $reason" }
        foreach ($relative in @($scaffold.files)) {
          $path = Join-Path $repo ($relative -replace "/", "\")
          $savedModules[$path] = [System.IO.File]::ReadAllText($path)
          $patched = $savedModules[$path].Replace('"CreateOnly"', '"CreateAndUpdate"')
          [System.IO.File]::WriteAllText($path, $patched)
        }
        $fillModules = @($scaffold.modules)
      }
    }
  }

  $command = if ($Pull) { "pull" } else { "push" }
  $modules = if ($Pull) { @($selection.pullModules) } else { @($selection.modules) }
  if ($Pull -and -not $modules.Count) { throw "This selection has no module to pull." }
  $pushArgs = @("sitecore", "ser", $command, "-n", $Environment)

  foreach ($module in $modules) {
    $suffix = ""
    if ($Reset -and (@($selection.resetModules) -contains $module)) { $suffix = " (reset)" }
    elseif (@($fillModules) -contains $module) { $suffix = " (seed fields)" }
    Write-Host "$(if ($Pull) { 'Pulling' } else { 'Pushing' }) $module$suffix"
    & dotnet @($pushArgs + @("-i", $module))
    if ($LASTEXITCODE -ne 0) {
      throw "dotnet sitecore ser $command -i $module failed with exit code $LASTEXITCODE."
    }
    if ($Publish -and -not $Pull) { Publish-SeedModule $module }
  }
}
finally {
  Restore-SeedState
}
