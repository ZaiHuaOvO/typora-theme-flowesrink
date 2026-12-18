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

for file in flowersink.css flowersink-dark.css; do
  if [ ! -f "$REPO_ROOT/$file" ]; then
    echo "Missing $file; run scripts/sync.ps1 or scripts/build-theme.mjs first." >&2
    exit 1
  fi
done
if [ ! -d "$REPO_ROOT/flowersink" ]; then
  echo "Missing flowersink/ asset folder; run scripts/sync.ps1 or scripts/build-theme.mjs first." >&2
  exit 1
fi

mkdir -p "$THEMES_DIR"

if [ "$LINK" -eq 1 ]; then
  ln -sfn "$REPO_ROOT/flowersink.css" "$THEMES_DIR/flowersink.css"
  ln -sfn "$REPO_ROOT/flowersink-dark.css" "$THEMES_DIR/flowersink-dark.css"
  rm -rf "$THEMES_DIR/flowersink"
  ln -s "$REPO_ROOT/flowersink" "$THEMES_DIR/flowersink"
  echo "Linked Flowersink themes into $THEMES_DIR"
else
  cp -f "$REPO_ROOT/flowersink.css" "$REPO_ROOT/flowersink-dark.css" "$THEMES_DIR/"
  rm -rf "$THEMES_DIR/flowersink"
  cp -R "$REPO_ROOT/flowersink" "$THEMES_DIR/flowersink"
  echo "Copied flowersink.css, flowersink-dark.css and flowersink/ into $THEMES_DIR"
fi

rm -rf "$THEMES_DIR/flowerink.css" "$THEMES_DIR/flowerink-dark.css" "$THEMES_DIR/flowerink"

echo "Restart Typora, then choose Flowersink (Theme) and Flowersink Dark (Dark Theme) in Preferences > Appearance."
