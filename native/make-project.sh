#!/bin/bash
# Puts the Xcode project and all the games into one folder, "Plane Link", and zips it. Runs on Linux and Mac.
set -euo pipefail
rm -rf "Plane Link" PlaneLink-Mac.zip; mkdir -p "Plane Link/www"; cp -R native/* "Plane Link/"; rm "Plane Link/make-project.sh"
cp -R build.json check common.js games icon.png index.html manifest.webmanifest offline.js "Plane Link/www/"
perl -0pi -e "s/unsupported: '[^']*'/unsupported: 'Everything is on this device. No internet needed.'/; s/(.*)unsupported: '[^']*'/\${1}unsupported: 'Всё уже на этом устройстве. Интернет не нужен.'/s" "Plane Link/www/index.html"
grep -q "No internet needed" "Plane Link/www/index.html"
if command -v ditto >/dev/null; then ditto -c -k --keepParent "Plane Link" PlaneLink-Mac.zip; else zip -qry PlaneLink-Mac.zip "Plane Link"; fi; ls -la PlaneLink-Mac.zip
