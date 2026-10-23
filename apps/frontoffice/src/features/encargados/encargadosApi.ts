import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type {
  CrearEncargadoArgs,
  DetalleEncargado,
  ListarEncargadosArgs,
  ObtenerEncargadoArgs,
  PaginaEncargados,
} from "./types";

export const encargadosApi = createApi({
  reducerPath: "encargadosApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["Encargado"],
  endpoints: (build) => ({
    listarEncargados: build.query<PaginaEncargados, ListarEncargadosArgs>({
      query: ({ empresaId, page, size, search }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/encargados`,
        params: { page, size, search: search || undefined },
      }),
      providesTags: ["Encargado"],
    }),
    obtenerEncargado: build.query<DetalleEncargado, ObtenerEncargadoArgs>({
      query: ({ empresaId, encargadoId }) =>
        `/empresas/${encodeURIComponent(empresaId)}/encargados/${encodeURIComponent(encargadoId)}`,
      providesTags: (_res, _err, { encargadoId }) => [{ type: "Encargado", id: encargadoId }],
    }),
    crearEncargado: build.mutation<unknown, CrearEncargadoArgs>({
      query: ({ ci, empresaId }) => ({
        url: "/usuarios/ciudadanos",
        method: "POST",
        body: { rol: "ENCARGADO_EMPRESA", ci, empresaId },
      }),
      invalidatesTags: ["Encargado"],
    }),
  }),
});

export const { useListarEncargadosQuery, useObtenerEncargadoQuery, useCrearEncargadoMutation } =
  encargadosApi;
