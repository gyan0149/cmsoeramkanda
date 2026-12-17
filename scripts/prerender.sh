#!/usr/bin/env bash
# Saves each page's finished HTML (so search engines see the text) and writes sitemap.xml and robots.txt.
# Run after `npm run build`. Usage: scripts/prerender.sh page1 page2 ...  (CHROME overrides the browser path)
set -euo pipefail

CHROME="${CHROME:-google-chrome}"
PORT=4319
DOMAIN="$(cat public/CNAME)"
SITE="https://$DOMAIN"
OUT="$(mktemp -d)"
SKIP=" staff staff/school-details reset-password "

npx vite preview --port "$PORT" --strictPort >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true; rm -rf "$OUT"' EXIT
for _ in $(seq 1 50); do curl -sf "http://localhost:$PORT/" >/dev/null && break; sleep 0.2; done

render() {
  local url="$1" file="$2" html
  html="$("$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --virtual-time-budget=8000 --dump-dom "$url" 2>/dev/null)"
  # Keep the shell if the page did not render (an empty root means something failed).
  if grep -q '<div id="root"><' <<<"$html"; then
    mkdir -p "$(dirname "$file")"
    printf '<!DOCTYPE html>\n%s\n' "$html" >"$file"
  else
    echo "prerender: $url did not render, keeping the shell" >&2
  fi
}

render "http://localhost:$PORT/" "$OUT/index.html"
urls="  <url><loc>$SITE/</loc><priority>1.0</priority></url>"
for p in "$@"; do
  [[ "$SKIP" == *" $p "* ]] && continue
  render "http://localhost:$PORT/$p/" "$OUT/$p/index.html"
  urls+=$'\n'"  <url><loc>$SITE/$p/</loc></url>"
done
cp -R "$OUT"/. dist/

today="$(date -u +%Y-%m-%d)"
urls="${urls//<\/loc>/</loc><lastmod>$today</lastmod>}"
printf '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n%s\n</urlset>\n' "$urls" >dist/sitemap.xml
printf 'User-agent: *\nAllow: /\nDisallow: /staff/\nDisallow: /reset-password/\n\nSitemap: %s/sitemap.xml\n' "$SITE" >dist/robots.txt
echo "prerender: done ($(grep -c '<loc>' dist/sitemap.xml) pages in sitemap)"
