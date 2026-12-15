#!/usr/bin/env bash
#
# Surinkite nuotraukas į photos/ ir paleiskite:
#
#     ./build-photos.sh
#
# Skriptas paruošias nuotraukas svetainei:
#   - HEIC/PNG/JPEG ir kitus formatus konvertuoja į JPEG,
#   - pagal EXIF pasuka teisinga kryptimi,
#   - sumažina iki 2000 px (išlaikant proporcijas),
#   - perrašo photos-data.js, pagal kurį svetainė parodo galeriją.
#
# Originalų nereikia trinti – jie lieka photos/ kataloge.

set -euo pipefail

cd "$(dirname "$0")"

SRC_DIR="photos"
OUT_DIR="photos/web"
MANIFEST="photos-data.js"
MAX_SIZE="2000x2000>"
QUALITY=82

if ! command -v convert >/dev/null 2>&1 || ! command -v identify >/dev/null 2>&1; then
    echo "Klaida: reikia ImageMagick (convert ir identify)." >&2
    exit 1
fi

mkdir -p "$OUT_DIR"
shopt -s nullglob nocaseglob

declare -a entries=()
declare -A used=()
declare -a generated=()

for src in "$SRC_DIR"/*.{jpg,jpeg,png,webp,heic,heif,avif,tif,tiff}; do
    [ -f "$src" ] || continue

    base=$(basename "$src")
    name="${base%.*}"
    slug=$(printf '%s' "$name" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//')
    [ -n "$slug" ] || slug="photo"

    dest_name="$slug.jpg"
    if [ -n "${used[$dest_name]:-}" ]; then
        n=2
        while [ -n "${used[$slug-$n.jpg]:-}" ]; do n=$((n + 1)); done
        dest_name="$slug-$n.jpg"
    fi
    used[$dest_name]=1

    dest="$OUT_DIR/$dest_name"
    generated+=("$dest_name")

    if [ ! -f "$dest" ] || [ "$src" -nt "$dest" ]; then
        echo "→ $base"
        convert "$src" -auto-orient -resize "$MAX_SIZE" -strip -quality "$QUALITY" "$dest"
    fi

    read -r width height < <(identify -format '%w %h\n' "$dest")
    alt=$(printf '%s' "$name" | sed -E 's/[-_]+/ /g; s/ +/ /g; s/^ | $//g')
    [ -n "$alt" ] || alt="VUAK nuotrauka"

    entries+=("  { \"src\": \"$dest\", \"width\": $width, \"height\": $height, \"alt\": \"$alt\" }")
done

# Išvalome senus failus, kurių nebėra šaltinių kataloge
for file in "$OUT_DIR"/*.jpg; do
    [ -f "$file" ] || continue
    keep=0
    for name in "${generated[@]}"; do
        if [ "$(basename "$file")" = "$name" ]; then
            keep=1
            break
        fi
    done
    if [ "$keep" -eq 0 ]; then
        echo "✕ šalinama pasenusi kopija: $(basename "$file")"
        rm -f "$file"
    fi
done

{
    echo "// Sugeneruota automatiškai su ./build-photos.sh – nekeiskite rankomis."
    echo "window.VUAK_PHOTOS = ["
    first=1
    for entry in "${entries[@]}"; do
        if [ "$first" -eq 1 ]; then
            first=0
        else
            printf ',\n'
        fi
        printf '%s' "$entry"
    done
    if [ "${#entries[@]}" -gt 0 ]; then
        printf '\n'
    fi
    echo "];"
} > "$MANIFEST"

echo
echo "Paruošta: ${#entries[@]} nuotrauka(-os). Failas: $MANIFEST"
