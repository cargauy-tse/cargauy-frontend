import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { EmpresaResumen, Pagina } from "../usuarios/types";
import type { DetalleAuditoria, ListarAuditoriaArgs, ResumenAuditoria } from "./types";

// Solo lectura: la pista de auditoría no se puede modificar
export const auditoriaApi = createApi({
  reducerPath: "auditoriaApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (builder) => ({
    listarAuditoria: builder.query<Pagina<ResumenAuditoria>, ListarAuditoriaArgs>({
      query: ({ page, size, accion, empresaId, desde, hasta }) => ({
        url: "/auditorias-infraccion",
        params: { page, size, accion, empresaId, desde, hasta },
      }),
    }),
    obtenerAuditoria: builder.query<DetalleAuditoria, string>({
      query: (id) => `/auditorias-infraccion/${encodeURIComponent(id)}`,
    }),
    // Todas, también las dadas de baja: sus registros siguen en la auditoría
    listarEmpresasAuditoria: builder.query<EmpresaResumen[], void>({
      query: () => "/empresas/todas",
    }),
  }),
});

export const {
  useListarAuditoriaQuery,
  useObtenerAuditoriaQuery,
  useListarEmpresasAuditoriaQuery,
} = auditoriaApi;
