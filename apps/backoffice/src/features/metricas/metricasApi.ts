import { createApi, type BaseQueryApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada, baseQueryPublica } from "../../lib/api";
import type { Metricas, Salud } from "./types";

function esSalud(valor: unknown): valor is Salud {
  return typeof valor === "object" && valor !== null && "estado" in valor && "chequeos" in valor;
}

/**
 * Los health checks son públicos (no pasan por el manejo del 401). Un 503 de
 * /health/ready trae en el cuerpo qué dependencia está caída: se devuelve
 * como dato, no como error.
 */
async function consultarSalud(url: string, api: BaseQueryApi, extra: object) {
  const res = await baseQueryPublica(url, api, extra);
  if (res.error) {
    if (res.error.status === 503 && esSalud(res.error.data)) return { data: res.error.data };
    return { error: res.error };
  }
  return { data: res.data as Salud };
}

export const metricasApi = createApi({
  reducerPath: "metricasApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (builder) => ({
    obtenerMetricas: builder.query<Metricas, void>({
      query: () => "/admin/metricas",
    }),
    obtenerLive: builder.query<Salud, void>({
      queryFn: (_arg, api, extra) => consultarSalud("/health/live", api, extra ?? {}),
    }),
    obtenerReady: builder.query<Salud, void>({
      queryFn: (_arg, api, extra) => consultarSalud("/health/ready", api, extra ?? {}),
    }),
  }),
});

export const { useObtenerMetricasQuery, useObtenerLiveQuery, useObtenerReadyQuery } = metricasApi;
