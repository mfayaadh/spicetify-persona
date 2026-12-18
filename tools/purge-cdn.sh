#!/usr/bin/env bash
# Run after every push to main. Marketplace loads user.css and color.ini
# through jsDelivr, which caches @main for up to 12 hours; theme.js comes from
# GitHub Pages and updates within minutes. Without a purge, users get the new
# theme.js with the old CSS.
set -euo pipefail
repo=mfayaadh/spicetify-persona
for f in Persona4/user.css Persona4/color.ini manifest.json README.md; do
  curl -fsS "https://purge.jsdelivr.net/gh/$repo@main/$f" >/dev/null && echo "purged $f"
done
sleep 5
if curl -fsS "https://cdn.jsdelivr.net/gh/$repo@main/Persona4/user.css" | cmp -s - Persona4/user.css; then
  echo "jsDelivr serves the current user.css"
else
  echo "jsDelivr still differs from the local user.css: wait a minute and run again" >&2; exit 1
fi
