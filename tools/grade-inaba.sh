#!/usr/bin/env bash
set -euo pipefail

assets="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../Persona4/assets/inaba" && pwd -P)"
preset="${1:-strong}"
output="${2:-$assets}"
if (( $# > 2 )) || [[ "$preset" != strong && "$preset" != soft ]]; then
  printf 'Usage: %s [strong|soft] [output-directory]\n' "$0" >&2
  exit 2
fi

shopt -s nullglob
raw_images=("$assets"/raw/*.jpg)
if (( ${#raw_images[@]} == 0 )); then
  printf 'No ungraded JPEGs found in %s/raw\n' "$assets" >&2
  exit 1
fi
mkdir -p -- "$output"
output="$(cd -- "$output" && pwd -P)"
if [[ "$output" == "$(cd -- "$assets/raw" && pwd -P)" ]]; then
  printf 'Choose an output directory outside the ungraded crops.\n' >&2
  exit 2
fi

case "$preset" in
  soft)
    # Preserve the first review's saturation and channel levels.
    grade=(
      -modulate 100,84,100
      -channel R +level '5%,100%'
      -channel G +level '4%,98%'
      -channel B +level '2.4%,89%' +channel
    )
    ;;
  strong)
    # Mix some blue into green and green into red, then tame the blue channel
    # and overall saturation to bring skies toward teal and foliage toward olive.
    grade=(
      -color-matrix '0.97 0.05 0.05   0.03 0.93 0.16   0.01 0.03 0.83' -clamp
      -define modulate:colorspace=HSL -modulate 100,80,100
      -channel R +level '7%,100%'
      -channel G +level '6%,99%'
      -channel B +level '4%,99%' +channel
      # Blend the color image with a 30% ink-to-gold tint mapped by luma.
      '(' +clone -grayscale Rec709Luma -colorspace sRGB
        '(' -size 1024x1 -define gradient:direction=east 'gradient:#14120c-#ffe100' ')' -clut
      ')'
      -define compose:args=30,70 -compose Blend -composite
    )
    ;;
esac

for raw in "${raw_images[@]}"; do
  magick "$raw" -colorspace sRGB "${grade[@]}" \
    -strip -sampling-factor 4:2:0 -interlace Plane -quality 82 \
    "$output/${raw##*/}"
done
