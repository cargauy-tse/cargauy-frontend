#!/usr/bin/env bash
# Instala las dependencias y levanta el frontoffice (puerto 3000) y el
# backoffice (puerto 3001) en modo desarrollo, mostrando los logs de los dos
# en esta terminal. Ctrl+C, o que se caiga una de las apps, detiene ambas
set -euo pipefail
cd "$(dirname "$0")"

npm install
exec npm run dev
