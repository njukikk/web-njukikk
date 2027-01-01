#!/usr/bin/env bash
# Builds the GitHub Pages copy of the site. The master branch stays as the Netlify version.
# Usage: ./build-github-pages.sh OUTPUT_FOLDER   (then publish that folder to the gh-pages branch)
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)"; OUT="$(realpath -m "$1")"; SITE="https://njukikk.github.io/web-njukikk/"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
cp -r "$SRC/." "$TMP/"; cd "$TMP"
# The contact form needs Netlify, so this copy shows the email link only.
sed -i 's/^    provider: netlify/    provider: ""/' content/contact/contact.md
sed -i "s#https://njukikk.netlify.app/#$SITE#" config/_default/menus.yaml config/_default/config.yaml
"${HUGO:-hugo}" --gc --minify -b "$SITE" -d "$OUT"
# Root links need the project folder in front of them.
find "$OUT" -name '*.html' -print0 | xargs -0 perl -pi -e 's{\b(href|src)=("?)/(?!/|web-njukikk/)}{$1=$2/web-njukikk/}g'
find "$OUT" -name '*.html' -print0 | xargs -0 perl -0777 -pi -e 's{/web-njukikk/web-njukikk/}{/web-njukikk/}g; s{<script[^>]*identity\.netlify\.com[^>]*></script>}{}g; s{<script>window\.netlifyIdentity.*?</script>}{}gs'
# Only the homepage should highlight "Home" in the menu.
find "$OUT" -name '*.html' ! -path "$OUT/index.html" -print0 | xargs -0 perl -0777 -pi -e 's{(<a class="nav-link) active("? href="?/web-njukikk/"?[ >])}{$1$2}g'
rm -rf "$OUT/admin"; rm -f "$OUT/_headers" "$OUT/_redirects"; touch "$OUT/.nojekyll"
