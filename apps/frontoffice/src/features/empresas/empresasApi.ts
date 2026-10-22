import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { Pagina } from "../vehiculos/types";
import type {
  CrearEmpresaArgs,
  DetalleEmpresa,
  DetallePermiso,
  ListarEmpresasArgs,
  ListarEncargadosArgs,
  ReemplazarPermisoArgs,
  ResumenEmpresa,
  ResumenEncargado,
} from "./types";

export const empresasApi = createApi({
  reducerPath: "empresasApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["Empresa"],
  endpoints: (build) => ({
    listarEmpresas: build.query<Pagina<ResumenEmpresa>, ListarEmpresasArgs>({
      query: ({ page, size, search, rubros, sort }) => {
        const params = new URLSearchParams({ page: String(page), size: String(size) });
        if (search) params.set("search", search);
        rubros?.forEach((r) => params.append("rubro", r));
        if (sort) params.set("sort", sort);
        return `/empresas?${params.toString()}`;
      },
      providesTags: [{ type: "Empresa", id: "LISTA" }],
    }),
    obtenerEmpresa: build.query<DetalleEmpresa, string>({
      query: (id) => `/empresas/${encodeURIComponent(id)}`,
      providesTags: (_res, _err, id) => [{ type: "Empresa", id }],
    }),
    listarEncargados: build.query<Pagina<ResumenEncargado>, ListarEncargadosArgs>({
      query: ({ empresaId, page, size, search }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/encargados`,
        params: { page, size, search: search || undefined },
      }),
      providesTags: (_res, _err, { empresaId }) => [{ type: "Empresa", id: `encargados-${empresaId}` }],
    }),
    reemplazarPermiso: build.mutation<DetallePermiso, ReemplazarPermisoArgs>({
      query: ({ id, codigoValidacion, fechaVencimiento, archivo }) => {
        const cuerpo = new FormData();
        cuerpo.append("codigoValidacion", codigoValidacion);
        cuerpo.append("fechaVencimiento", fechaVencimiento);
        cuerpo.append("archivo", archivo);
        return { url: `/empresas/${encodeURIComponent(id)}/permiso`, method: "PUT", body: cuerpo };
      },
      invalidatesTags: (_res, _err, { id }) => [{ type: "Empresa", id }],
    }),
    crearEmpresa: build.mutation<DetalleEmpresa, CrearEmpresaArgs>({
      query: (cuerpo) => ({ url: "/empresas", method: "POST", body: cuerpo }),
      invalidatesTags: [{ type: "Empresa", id: "LISTA" }],
    }),
  }),
});

export const {
  useCrearEmpresaMutation,
  useListarEmpresasQuery,
  useObtenerEmpresaQuery,
  useListarEncargadosQuery,
  useReemplazarPermisoMutation,
} = empresasApi;
