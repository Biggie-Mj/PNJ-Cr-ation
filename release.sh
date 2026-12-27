#!/bin/sh
set -eu
mkdir -p dist
node build.js dist/index.html
cp app.webmanifest sw.js apple-touch-icon.png icon-192.png icon-512.png dist/
