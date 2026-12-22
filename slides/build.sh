#!/usr/bin/env bash
# Build the three CodeGeist pitch decks: Markdown + theme CSS -> standalone HTML.
# Usage: bash slides/build.sh [--previews]
#   --previews  also export 1280x720 PNGs per slide via Playwright (optional)
set -euo pipefail

cd "$(dirname "$0")"
export PATH="$HOME/.local/share/pnpm:$PATH"

if ! command -v marp >/dev/null 2>&1; then
  echo "error: marp not found (expected at ~/.local/share/pnpm/bin/marp)" >&2
  exit 1
fi

DECKS=(decisionguard compliancechain dealblocker)

for name in "${DECKS[@]}"; do
  md="${name}-pitch-deck.md"
  html="${name}-pitch-deck.html"
  theme="themes/${name}.css"
  if [[ ! -f "$md" ]]; then
    echo "skip: $md missing" >&2
    continue
  fi
  echo "==> $md"
  marp "$md" --theme-set "$theme" --allow-local-files -o "$html"
done

if [[ "${1:-}" == "--previews" ]]; then
  python3 preview.py
fi

echo "done: $(ls -1 ./*-pitch-deck.html | wc -l) decks"
