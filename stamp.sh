#!/bin/sh
# Run before every commit that changes site.js or style.css: the page then names their exact version,
# so a browser never runs an old saved script on a newer page.
cd "$(dirname "$0")" || exit 1
for f in site.js style.css; do
  v=$(sha256sum "$f" | cut -c1-8)
  sed -i.bak -E "s#\"$f(\?v=[0-9a-f]+)?\"#\"$f?v=$v\"#" index.html && rm -f index.html.bak
done
grep -oE '"(site.js|style.css)\?v=[0-9a-f]+"' index.html
