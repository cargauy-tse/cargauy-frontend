#!/usr/bin/env bash
# Instala las dependencias y levanta el frontoffice (puerto 3000) y el
# backoffice (puerto 3001) en modo desarrollo, mostrando los logs de los dos
# en esta terminal. Ctrl+C, o que se caiga una de las apps, detiene ambas
set -euo pipefail
cd "$(dirname "$0")"

npm ci

trap 'trap - INT TERM EXIT; kill 0' INT TERM EXIT

npm run dev -w frontoffice -- -p 3000 2>&1 | sed -u 's/^/[frontoffice] /' &
npm run dev -w backoffice -- -p 3001 2>&1 | sed -u 's/^/[backoffice] /' &
wait -n
