#!/bin/sh
set -eu
mkdir -p dist/art
cp -R portraits thumbnails dist/
node build.js dist/index.html --web
cp art/icons.webp art/faces.webp art/others.webp art/face2*.webp art/geo*.webp dist/art/
cp app.webmanifest sw.js apple-touch-icon.png icon-192.png icon-512.png dist/
