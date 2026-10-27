import type { FiltrosDashboard } from "./types";

/**
 * Query string de los filtros. tipoCarga se repite (el backend lo recibe como
 * lista); fetchBaseQuery con `params` los uniría con comas.
 */
export function queryDashboard(filtros: FiltrosDashboard): string {
  const params = new URLSearchParams();
  if (filtros.desde) params.set("desde", filtros.desde);
  if (filtros.hasta) params.set("hasta", filtros.hasta);
  for (const tipo of filtros.tiposCarga) params.append("tipoCarga", tipo);
  for (const [prefijo, zona] of [
    ["origen", filtros.zonaOrigen],
    ["destino", filtros.zonaDestino],
  ] as const) {
    if (!zona) continue;
    params.set(`${prefijo}Latitud`, String(zona.latitud));
    params.set(`${prefijo}Longitud`, String(zona.longitud));
    params.set(`${prefijo}RadioKm`, String(zona.radioKm));
  }
  return params.toString();
}
