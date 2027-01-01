#!/bin/sh
set -eu
mkdir -p dist/art
node build.js dist/index.html --web
cp art/icons.webp art/geo*.webp dist/art/
mkdir -p dist/art/silhouettes
cp art/silhouettes/*.webp dist/art/silhouettes/
cp app.webmanifest sw.js apple-touch-icon.png icon-192.png icon-512.png dist/
