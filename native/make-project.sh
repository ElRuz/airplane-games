#!/bin/bash
# Puts the Xcode project and all the games into one folder, "Plane Link", and zips it. Runs on Linux and Mac.
set -euo pipefail
rm -rf "Plane Link" PlaneLink-Mac.zip; mkdir -p "Plane Link/www"; cp -R native/* "Plane Link/"; rm "Plane Link/make-project.sh"
cp -R build.json check common.js games icon.png index.html manifest.webmanifest offline.js "Plane Link/www/"
perl -0pi -e "s/unsupported: '[^']*'/unsupported: 'Everything is on this device. No internet needed.'/; s/(.*)unsupported: '[^']*'/\${1}unsupported: 'Всё уже на этом устройстве. Интернет не нужен.'/s" "Plane Link/www/index.html"
grep -q "No internet needed" "Plane Link/www/index.html"
cd "Plane Link"
size() { if command -v sips >/dev/null; then sips -z $1 $1 www/icon.png --out "$2" >/dev/null; else convert www/icon.png -resize $1x$1 "$2"; fi; }
size 120 "Icon@2x.png"; size 180 "Icon@3x.png"; size 152 "Icon@2x~ipad.png"
cd ..; if command -v ditto >/dev/null; then ditto -c -k --keepParent "Plane Link" PlaneLink-Mac.zip; else zip -qry PlaneLink-Mac.zip "Plane Link"; fi; ls -la PlaneLink-Mac.zip
