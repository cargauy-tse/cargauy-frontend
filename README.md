# cargauy-frontend

Aplicaciones web (Next.js) de **carga.uy** — Taller de Sistemas Empresariales, Grupo 06, 2026.

- **`apps/frontoffice/`**: ciudadanos (responsables de empresa transportista) y funcionarios del MTOP.
- **`apps/backoffice/`**: autoridades y administradores del MTOP.

## Requisitos

Node.js 24 o superior y el backend (`cargauy-backend`) levantado.

## Configuración (`.env`)

Cada app tiene su propio `.env`:

```sh
cp apps/frontoffice/.env.example apps/frontoffice/.env
cp apps/backoffice/.env.example apps/backoffice/.env
```

- `NEXT_PUBLIC_API_URL`: URL de la API del backend. El valor por defecto (`http://localhost:8080/api`) sirve con el backend levantado en local.
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`: clave de la API de Google Maps (Maps JavaScript, Places y Geocoding). Sin ella no se muestran los mapas.

## Levantar todo

```sh
./levantar.sh
```

Instala las dependencias (`npm install`) y levanta las dos apps en modo desarrollo, con los logs de ambas en la misma terminal (cada línea lleva el prefijo `[frontoffice]` o `[backoffice]`). Ctrl+C, o que se caiga una de las apps, detiene las dos. Con las dependencias ya instaladas alcanza con `npm run dev`.

- Frontoffice: http://localhost:3000
- Backoffice: http://localhost:3001

Los puertos tienen que coincidir con `FRONTOFFICE_URL` y `BACKOFFICE_URL` del `.env` del backend (CORS).

## Otros comandos

```sh
npm run build   # build de ambas apps
npm run lint
```

Monorepo con npm workspaces. Los componentes compartidos entre apps van en paquetes dentro de `packages/`.
