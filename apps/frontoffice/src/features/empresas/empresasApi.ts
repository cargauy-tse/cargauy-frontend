import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { Pagina } from "../vehiculos/types";
import type {
  CrearEmpresaArgs,
  CrearPermisoArgs,
  DetalleEmpresa,
  DetallePermiso,
  EliminarPermisoArgs,
  ListarEmpresasArgs,
  ListarEncargadosArgs,
  ReemplazarPermisoArgs,
  ResumenEmpresa,
  ResumenEncargado,
} from "./types";

/** Multipart de DatosPermisoDto más el PDF, igual al crear y al reemplazar. */
function datosPermiso({ codigoValidacion, fechaVencimiento, archivo }: Omit<CrearPermisoArgs, "empresaId">) {
  const cuerpo = new FormData();
  cuerpo.append("codigoValidacion", codigoValidacion);
  cuerpo.append("fechaVencimiento", fechaVencimiento);
  cuerpo.append("archivo", archivo);
  return cuerpo;
}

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
    crearPermiso: build.mutation<DetallePermiso, CrearPermisoArgs>({
      query: ({ empresaId, ...datos }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/permisos`,
        method: "POST",
        body: datosPermiso(datos),
      }),
      invalidatesTags: (_res, _err, { empresaId }) => [{ type: "Empresa", id: empresaId }],
    }),
    reemplazarPermiso: build.mutation<DetallePermiso, ReemplazarPermisoArgs>({
      query: ({ empresaId, permisoId, ...datos }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/permisos/${encodeURIComponent(permisoId)}`,
        method: "PUT",
        body: datosPermiso(datos),
      }),
      invalidatesTags: (_res, _err, { empresaId }) => [{ type: "Empresa", id: empresaId }],
    }),
    eliminarPermiso: build.mutation<void, EliminarPermisoArgs>({
      query: ({ empresaId, permisoId }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/permisos/${encodeURIComponent(permisoId)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_res, _err, { empresaId }) => [{ type: "Empresa", id: empresaId }],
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
  useCrearPermisoMutation,
  useReemplazarPermisoMutation,
  useEliminarPermisoMutation,
} = empresasApi;
