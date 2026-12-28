#!/bin/sh
# сборка 3D в один обычный файл: открывается и двойным кликом, и на хостинге
cd "$(dirname "$0")/.."
"/Users/elianora/Desktop/Портфолио/works-planet/node_modules/.bin/esbuild" _idei-src/d3.js --bundle --minify --format=iife --loader:.jpg=dataurl --alias:three="$(cd .. && pwd)/assets/vendor/three/build/three.module.min.js" --alias:three/addons="$(cd .. && pwd)/assets/vendor/three/addons" --outfile=d3.js
