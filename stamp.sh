#!/bin/sh
# Run before committing a change to a .css or .js file. It puts each file's fingerprint in its
# link, so browsers never pair a new page with an old style or script they had saved.
cd "$(dirname "$0")" || exit 1
for f in style.css projects.js main.js scroll.js waves.js theme.js; do
  v=$(sha256sum "$f" | cut -c1-8)
  sed -i -E "s#\"$f(\?v=[0-9a-f]+)?\"#\"$f?v=$v\"#" index.html wallpapers.html
done
