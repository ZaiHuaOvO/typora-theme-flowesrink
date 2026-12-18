param(
  [string]$ThemesDir = "",
  [switch]$Link
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot

if (-not $ThemesDir) {
  if (-not $env:APPDATA) { throw "APPDATA is not set; pass -ThemesDir explicitly." }
  $ThemesDir = Join-Path $env:APPDATA "Typora\themes"
}
if (-not (Test-Path -LiteralPath $ThemesDir)) {
  New-Item -ItemType Directory -Path $ThemesDir -Force | Out-Null
}

$files = @("flowerink.css", "flowerink-dark.css")
$assetSource = Join-Path $repoRoot "flowerink"
$assetTarget = Join-Path $ThemesDir "flowerink"

foreach ($file in $files) {
  $src = Join-Path $repoRoot $file
  if (-not (Test-Path -LiteralPath $src)) {
    throw "Missing $file; run scripts/sync.ps1 or scripts/build-theme.mjs first."
  }
}
if (-not (Test-Path -LiteralPath $assetSource)) {
  throw "Missing flowerink/ asset folder; run scripts/sync.ps1 or scripts/build-theme.mjs first."
}

function Test-ReparsePoint {
  param([string]$Path)
  $item = Get-Item -LiteralPath $Path -Force
  return [bool]($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint)
}

function Remove-Target {
  param([string]$Path)
  if (-not (Test-Path -LiteralPath $Path)) { return }
  if (Test-ReparsePoint -Path $Path) {
    $item = Get-Item -LiteralPath $Path -Force
    if ($item.PSIsContainer) {
      cmd /c rmdir "$Path" | Out-Null
    } else {
      [System.IO.File]::Delete($Path)
    }
  } else {
    Remove-Item -LiteralPath $Path -Recurse -Force
  }
}

function Test-SymlinkSupport {
  param([string]$Dir)
  $probeTarget = Join-Path $Dir ".flowerink-probe-target"
  $probeLink = Join-Path $Dir ".flowerink-probe-link"
  [System.IO.File]::WriteAllText($probeTarget, "probe")
  try {
    New-Item -ItemType SymbolicLink -Path $probeLink -Target $probeTarget -ErrorAction Stop | Out-Null
    return $true
  } catch {
    return $false
  } finally {
    if (Test-Path -LiteralPath $probeLink) { [System.IO.File]::Delete($probeLink) }
    if (Test-Path -LiteralPath $probeTarget) { [System.IO.File]::Delete($probeTarget) }
  }
}

$useLink = $false
if ($Link) {
  if (Test-SymlinkSupport -Dir $ThemesDir) {
    $useLink = $true
  } else {
    Write-Warning "Symlink creation is not permitted here (enable Windows Developer Mode or run as admin); falling back to copy."
  }
}

if ($useLink) {
  foreach ($file in $files) {
    $src = Join-Path $repoRoot $file
    $dst = Join-Path $ThemesDir $file
    Remove-Target -Path $dst
    New-Item -ItemType SymbolicLink -Path $dst -Target $src | Out-Null
  }
  Remove-Target -Path $assetTarget
  New-Item -ItemType Junction -Path $assetTarget -Target $assetSource | Out-Null
  Write-Host "Linked Flowerink themes into $ThemesDir"
} else {
  foreach ($file in $files) {
    $dst = Join-Path $ThemesDir $file
    Remove-Target -Path $dst
    Copy-Item -LiteralPath (Join-Path $repoRoot $file) -Destination $dst -Force
  }
  Remove-Target -Path $assetTarget
  Copy-Item -LiteralPath $assetSource -Destination $assetTarget -Recurse -Force
  Write-Host "Copied flowerink.css, flowerink-dark.css and flowerink/ into $ThemesDir"
}

Write-Host "Restart Typora, then choose Flowerink (Theme) and Flowerink Dark (Dark Theme) in Preferences > Appearance."
