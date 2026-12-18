param(
  [string]$Source = "",
  [int]$IntervalMs = 1500,
  [switch]$Link
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot

if (-not $Source) {
  if ($env:FLOWERSINKV2_DIR) {
    $Source = $env:FLOWERSINKV2_DIR
  } else {
    $Source = Join-Path (Split-Path -Parent $repoRoot) "FlowersInkV2"
  }
}
if (-not (Test-Path -LiteralPath $Source)) {
  throw "FlowersInkV2 source not found: $Source (pass -Source <path> or set FLOWERSINKV2_DIR)."
}

$watchRel = @(
  "src\app\common_ui\css\fi-tokens.css",
  "src\app\common_ui\css\markdown-zaihua.css",
  "src\app\common_ui\css\markdown-components.css"
)
$fontRel = "src\assets\fonts\_sliced"

function Get-StyleState {
  $parts = @()
  foreach ($rel in $watchRel) {
    $p = Join-Path $Source $rel
    if (Test-Path -LiteralPath $p) {
      $i = Get-Item -LiteralPath $p
      $parts += "$($i.LastWriteTimeUtc.Ticks):$($i.Length)"
    }
  }
  $fontDir = Join-Path $Source $fontRel
  if (Test-Path -LiteralPath $fontDir) {
    $fontState = Get-ChildItem -LiteralPath $fontDir -File |
      Sort-Object Name |
      ForEach-Object { "$($_.Name):$($_.LastWriteTimeUtc.Ticks):$($_.Length)" }
    $parts += ($fontState -join "|")
  }
  return ($parts -join ";")
}

function Invoke-Sync {
  & node (Join-Path $PSScriptRoot "build-theme.mjs") --source $Source
  if ($LASTEXITCODE -ne 0) {
    Write-Warning "Theme build failed; keeping previous output."
    return
  }
  if ($Link) {
    & (Join-Path $PSScriptRoot "install.ps1") -Link
  } else {
    & (Join-Path $PSScriptRoot "install.ps1")
  }
}

$last = Get-StyleState
Write-Host "Watching FlowersInkV2 markdown styles:"
Write-Host "  $Source"
Write-Host "Restart Typora after a rebuild to pick up the new theme files. Press Ctrl+C to stop."

while ($true) {
  Start-Sleep -Milliseconds $IntervalMs
  $now = Get-StyleState
  if ($now -ne $last) {
    Start-Sleep -Milliseconds 300
    $last = Get-StyleState
    $time = Get-Date -Format "HH:mm:ss"
    Write-Host "[$time] Change detected, rebuilding Flowersink theme..."
    Invoke-Sync
    Write-Host "[$time] Done. Restart Typora to see the update."
  }
}
