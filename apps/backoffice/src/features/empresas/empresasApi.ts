import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { Pagina } from "../vehiculos/types";
import type {
  DetalleEmpresa,
  ListarEmpresasArgs,
  ListarEncargadosArgs,
  ResumenEmpresa,
  ResumenEncargado,
} from "./types";

// La autoridad solo consulta las empresas: no las crea ni gestiona sus permisos
export const empresasApi = createApi({
  reducerPath: "empresasApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (build) => ({
    listarEmpresas: build.query<Pagina<ResumenEmpresa>, ListarEmpresasArgs>({
      query: ({ page, size, search, rubros, sort }) => {
        const params = new URLSearchParams({ page: String(page), size: String(size) });
        if (search) params.set("search", search);
        rubros?.forEach((r) => params.append("rubro", r));
        if (sort) params.set("sort", sort);
        return `/empresas?${params.toString()}`;
      },
    }),
    obtenerEmpresa: build.query<DetalleEmpresa, string>({
      query: (id) => `/empresas/${encodeURIComponent(id)}`,
    }),
    listarEncargados: build.query<Pagina<ResumenEncargado>, ListarEncargadosArgs>({
      query: ({ empresaId, page, size, search }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/encargados`,
        params: { page, size, search: search || undefined },
      }),
    }),
  }),
});

export const { useListarEmpresasQuery, useObtenerEmpresaQuery, useListarEncargadosQuery } = empresasApi;
