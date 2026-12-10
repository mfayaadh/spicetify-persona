#!/usr/bin/env bash
# Install the Persona4 Spicetify theme.
# Usage: ./install.sh
# Wallpapers are switched inside Spotify (click the P4 calendar), not here.
set -euo pipefail

if ! command -v spicetify >/dev/null 2>&1; then
  echo "spicetify not found. Install it first (see README.md, step 2)." >&2
  exit 1
fi

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/Persona4"
SPICE_DIR="$(dirname "$(spicetify -c)")"
DEST="$SPICE_DIR/Themes/Persona4"

mkdir -p "$SPICE_DIR/Themes"
rm -rf "$DEST"
cp -r "$SRC" "$DEST"
echo "Copied theme to $DEST"

spicetify config current_theme Persona4 color_scheme golden
spicetify config inject_css 1 replace_colors 1 overwrite_assets 1 inject_theme_js 1

# First run needs a backup; later runs just re-apply.
if ! spicetify apply; then
  echo "apply failed, trying 'spicetify backup apply'..."
  spicetify backup apply
fi

echo "Done. Persona4 is active."
