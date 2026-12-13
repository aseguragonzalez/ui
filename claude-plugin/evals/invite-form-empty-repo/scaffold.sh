#!/usr/bin/env bash
# An empty React project that depends on the package, so the docs are in node_modules.
set -euo pipefail
cat > package.json <<'JSON'
{ "name": "admin", "version": "0.0.0", "private": true, "type": "module" }
JSON
npm install --silent --no-audit --no-fund react react-dom @aseguragonzalez/ui >/dev/null
