import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryPublica } from "../../lib/api";
import type { EstadisticasPublicas, ValidacionPermiso, ValidarPermisoArgs } from "./types";

/**
 * Funcionalidades públicas del frontoffice: no requieren sesión ni dependen de
 * quién la tenga, así que no se resetean al cerrar sesión.
 */
export const publicoApi = createApi({
  reducerPath: "publicoApi",
  baseQuery: baseQueryPublica,
  endpoints: (build) => ({
    obtenerEstadisticas: build.query<EstadisticasPublicas, void>({
      query: () => "/publico/estadisticas",
      // el backend las deja cachear 5 minutos
      keepUnusedDataFor: 300,
    }),
    validarPermiso: build.query<ValidacionPermiso, ValidarPermisoArgs>({
      query: ({ numero, codigo }) => ({
        url: "/publico/permisos/validacion",
        params: { numero, codigo },
      }),
      // la vigencia cambia con el día: cada consulta va al backend
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useObtenerEstadisticasQuery, useValidarPermisoQuery } = publicoApi;
