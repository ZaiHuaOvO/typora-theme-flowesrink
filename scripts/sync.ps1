param(
  [string]$Source = "",
  [switch]$Link,
  [switch]$Commit,
  [switch]$Push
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

& node (Join-Path $PSScriptRoot "build-theme.mjs") --source $Source
if ($LASTEXITCODE -ne 0) { throw "Theme build failed." }

if ($Link) {
  & (Join-Path $PSScriptRoot "install.ps1") -Link
} else {
  & (Join-Path $PSScriptRoot "install.ps1")
}

if ($Commit -or $Push) {
  Push-Location $repoRoot
  try {
    $status = git status --porcelain -- flowersink.css flowersink-dark.css flowersink
    if ($status) {
      $sha = "unknown"
      try { $sha = (git -C $Source rev-parse --short HEAD).Trim() } catch {}
      git add flowersink.css flowersink-dark.css flowersink
      git commit -m "chore(theme): sync from FlowersInkV2@$sha"
    } else {
      Write-Host "Theme files already match the last commit."
    }
    if ($Push) {
      git push
    }
  } finally {
    Pop-Location
  }
}
