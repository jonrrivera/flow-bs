#!/bin/sh
# Rebuild the two web fonts in site/fonts from ~/Library/Fonts.
#   sh tools/build-assets.sh
set -e
cd "$(dirname "$0")/.."
U="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2032-2033,U+2190-2193"
pyftsubset "$HOME/Library/Fonts/JJannon Book.ttf" --unicodes="$U" --layout-features='*' --flavor=woff2 --output-file=site/fonts/JJannon-Book.woff2
pyftsubset "$HOME/Library/Fonts/FTBasicSpace-Medium.otf" --unicodes="$U" --layout-features='*' --flavor=woff2 --output-file=site/fonts/FTBasicSpace-Medium.woff2
ls -la site/fonts
