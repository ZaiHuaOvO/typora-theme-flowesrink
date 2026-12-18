#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

LINK=0
THEMES_DIR=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    -l|--link) LINK=1 ;;
    --themes-dir)
      THEMES_DIR="${2:-}"
      shift
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
  shift
done

if [ -z "$THEMES_DIR" ]; then
  case "$(uname -s)" in
    Darwin) THEMES_DIR="$HOME/Library/Application Support/abnerworks.Typora/themes" ;;
    Linux) THEMES_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/Typora/themes" ;;
    *)
      echo "Unsupported OS; pass --themes-dir <path>." >&2
      exit 1
      ;;
  esac
fi

for file in flowerink.css flowerink-dark.css; do
  if [ ! -f "$REPO_ROOT/$file" ]; then
    echo "Missing $file; run scripts/sync.ps1 or scripts/build-theme.mjs first." >&2
    exit 1
  fi
done
if [ ! -d "$REPO_ROOT/flowerink" ]; then
  echo "Missing flowerink/ asset folder; run scripts/sync.ps1 or scripts/build-theme.mjs first." >&2
  exit 1
fi

mkdir -p "$THEMES_DIR"

if [ "$LINK" -eq 1 ]; then
  ln -sfn "$REPO_ROOT/flowerink.css" "$THEMES_DIR/flowerink.css"
  ln -sfn "$REPO_ROOT/flowerink-dark.css" "$THEMES_DIR/flowerink-dark.css"
  rm -rf "$THEMES_DIR/flowerink"
  ln -s "$REPO_ROOT/flowerink" "$THEMES_DIR/flowerink"
  echo "Linked Flowerink themes into $THEMES_DIR"
else
  cp -f "$REPO_ROOT/flowerink.css" "$REPO_ROOT/flowerink-dark.css" "$THEMES_DIR/"
  rm -rf "$THEMES_DIR/flowerink"
  cp -R "$REPO_ROOT/flowerink" "$THEMES_DIR/flowerink"
  echo "Copied flowerink.css, flowerink-dark.css and flowerink/ into $THEMES_DIR"
fi

echo "Restart Typora, then choose Flowerink (Theme) and Flowerink Dark (Dark Theme) in Preferences > Appearance."
