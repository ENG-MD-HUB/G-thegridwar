#!/bin/sh
# Cloudflare Pages build: copy only the game files into dist/
set -e
rm -rf dist && mkdir dist
cp -r index.html sw.js manifest.webmanifest a icons dist/
