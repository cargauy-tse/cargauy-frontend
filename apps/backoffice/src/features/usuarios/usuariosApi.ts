import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../../lib/store";
import type { CrearUsuarioArgs, DetalleUsuario, ModificarUsuarioArgs, PaginacionArgs, Pagina, ResumenUsuario } from "./types";

export const usuariosApi = createApi({
  reducerPath: "usuariosApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const sesion = (getState() as RootState).auth.sesion;
      if (sesion) headers.set("Authorization", `Bearer ${sesion.token}`);
      return headers;
    },
  }),
  tagTypes: ["Usuario"],
  endpoints: (builder) => ({
    listarUsuarios: builder.query<Pagina<ResumenUsuario>, PaginacionArgs>({
      query: ({ page, size }) => ({ url: "/usuarios", params: { page, size } }),
      providesTags: ["Usuario"],
    }),
    obtenerUsuario: builder.query<DetalleUsuario, string>({
      query: (id) => `/usuarios/${encodeURIComponent(id)}`,
      providesTags: (_res, _err, id) => [{ type: "Usuario", id }],
    }),
    crearUsuario: builder.mutation<DetalleUsuario, CrearUsuarioArgs>({
      query: (cuerpo) => ({ url: "/usuarios", method: "POST", body: cuerpo }),
      invalidatesTags: ["Usuario"],
    }),
    modificarUsuario: builder.mutation<DetalleUsuario, ModificarUsuarioArgs>({
      query: ({ id, ...cuerpo }) => ({
        url: `/usuarios/${encodeURIComponent(id)}`,
        method: "PUT",
        body: cuerpo,
      }),
      invalidatesTags: (_res, _err, { id }) => ["Usuario", { type: "Usuario", id }],
    }),
    darDeBajaUsuario: builder.mutation<DetalleUsuario, string>({
      query: (id) => ({ url: `/usuarios/${encodeURIComponent(id)}/baja`, method: "PUT" }),
      invalidatesTags: (_res, _err, id) => ["Usuario", { type: "Usuario", id }],
    }),
    darDeAltaUsuario: builder.mutation<DetalleUsuario, string>({
      query: (id) => ({ url: `/usuarios/${encodeURIComponent(id)}/alta`, method: "PUT" }),
      invalidatesTags: (_res, _err, id) => ["Usuario", { type: "Usuario", id }],
    }),
  }),
});

export const {
  useListarUsuariosQuery,
  useObtenerUsuarioQuery,
  useCrearUsuarioMutation,
  useModificarUsuarioMutation,
  useDarDeBajaUsuarioMutation,
  useDarDeAltaUsuarioMutation,
} = usuariosApi;
