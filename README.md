# cargauy-frontend

Aplicaciones web (Next.js) de la plataforma **carga.uy** — Taller de Sistemas Empresariales, Grupo 06, 2026.

Contiene dos aplicaciones independientes, cada una desplegada en su propio contenedor:

- **`apps/frontoffice/`**: usada por ciudadanos (responsables de empresa transportista) y funcionarios del MTOP para gestionar empresas, vehículos, guías e infracciones.
- **`apps/backoffice/`**: usada por autoridades y administradores del MTOP para consultar reportes/dashboards y gestionar usuarios, roles y nodos periféricos.

Repos relacionados: [`cargauy-mobile`](https://gitlab.fing.edu.uy/tse-06/cargauy-mobile) (app del chofer) y [`cargauy-backend`](https://gitlab.fing.edu.uy/tse-06/cargauy-backend) (componente central y de ingesta de tracking).

## Desarrollo

Monorepo con [npm workspaces](https://docs.npmjs.com/cli/using-npm/workspaces). Stack: Next.js (App Router), React, TypeScript y Mantine.

```bash
npm install
npm run dev:front   # frontoffice
npm run dev:back    # backoffice
npm run build       # build de ambas apps
npm run lint
```

Los componentes compartidos entre apps deben vivir en paquetes dentro de `packages/` (por ejemplo `packages/ui`) y consumirse como dependencias del workspace.
