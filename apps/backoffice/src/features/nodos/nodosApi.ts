import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type {
  AccionNodo,
  ConfiguracionNodos,
  CrearNodoArgs,
  DetalleNodo,
  ListarNodosArgs,
  ModificarNodoArgs,
  Pagina,
} from "./types";

export const nodosApi = createApi({
  reducerPath: "nodosApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["NodoPeriferico", "ConfiguracionNodos"],
  endpoints: (builder) => ({
    listarNodos: builder.query<Pagina<DetalleNodo>, ListarNodosArgs>({
      query: ({ page, size, tipo }) => ({
        url: "/nodos-perifericos",
        params: { page, size, tipo, sort: "nombre,asc" },
      }),
      providesTags: ["NodoPeriferico"],
    }),
    crearNodo: builder.mutation<DetalleNodo, CrearNodoArgs>({
      query: (cuerpo) => ({ url: "/nodos-perifericos", method: "POST", body: cuerpo }),
      invalidatesTags: ["NodoPeriferico"],
    }),
    modificarNodo: builder.mutation<DetalleNodo, ModificarNodoArgs>({
      query: ({ id, ...cuerpo }) => ({
        url: `/nodos-perifericos/${encodeURIComponent(id)}`,
        method: "PUT",
        body: cuerpo,
      }),
      invalidatesTags: ["NodoPeriferico"],
    }),
    eliminarNodo: builder.mutation<void, string>({
      query: (id) => ({ url: `/nodos-perifericos/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: ["NodoPeriferico"],
    }),
    // Encender, apagar y verificar: aunque el nodo no responda (503), el
    // backend guarda SIN_RESPUESTA, así que el listado se refresca igual
    accionNodo: builder.mutation<DetalleNodo, { id: string; accion: AccionNodo }>({
      query: ({ id, accion }) => ({
        url: `/nodos-perifericos/${encodeURIComponent(id)}/${accion}`,
        method: "POST",
      }),
      invalidatesTags: ["NodoPeriferico"],
    }),
    obtenerConfiguracionNodos: builder.query<ConfiguracionNodos, void>({
      query: () => "/nodos-perifericos/configuracion",
      providesTags: ["ConfiguracionNodos"],
    }),
    modificarConfiguracionNodos: builder.mutation<ConfiguracionNodos, ConfiguracionNodos>({
      query: (body) => ({ url: "/nodos-perifericos/configuracion", method: "PUT", body }),
      invalidatesTags: ["ConfiguracionNodos"],
    }),
  }),
});

export const {
  useListarNodosQuery,
  useCrearNodoMutation,
  useModificarNodoMutation,
  useEliminarNodoMutation,
  useAccionNodoMutation,
  useObtenerConfiguracionNodosQuery,
  useModificarConfiguracionNodosMutation,
} = nodosApi;
