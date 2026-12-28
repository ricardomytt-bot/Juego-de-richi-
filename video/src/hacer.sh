#!/bin/bash
# empaqueta con esbuild:  hacer.sh entrada.js   (NODE_PATH debe tener three y esbuild)
cd "$(dirname "$0")/.."; esbuild src/$1.js --bundle --format=esm --outfile=dist/$1.js --log-level=warning
