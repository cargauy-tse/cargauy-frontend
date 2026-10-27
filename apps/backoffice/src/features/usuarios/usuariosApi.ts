import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { AsignarRolArgs, CrearUsuarioArgs, CrearUsuarioGubuyArgs, EmpresaResumen, DetalleUsuario, ListarUsuariosArgs, ModificarUsuarioArgs, Pagina, ResumenUsuario } from "./types";

export const usuariosApi = createApi({
  reducerPath: "usuariosApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["Usuario"],
  endpoints: (builder) => ({
    listarUsuarios: builder.query<Pagina<ResumenUsuario>, ListarUsuariosArgs>({
      query: ({ page, size, search, estado, rol }) => ({
        url: "/usuarios",
        params: { page, size, search: search || undefined, estado, rol },
      }),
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
    crearUsuarioGubuy: builder.mutation<DetalleUsuario, CrearUsuarioGubuyArgs>({
      query: ({ rol, ci, empresaId }) =>
        rol === "FUNCIONARIO"
          ? { url: "/usuarios/funcionarios", method: "POST", body: { ci } }
          : { url: "/usuarios/ciudadanos", method: "POST", body: { rol, ci, empresaId } },
      invalidatesTags: ["Usuario"],
    }),
    listarEmpresasActivas: builder.query<EmpresaResumen[], void>({
      query: () => ({ url: "/empresas/todas", params: { soloActivas: true } }),
    }),
    modificarUsuario: builder.mutation<DetalleUsuario, ModificarUsuarioArgs>({
      query: ({ id, ...cuerpo }) => ({
        url: `/usuarios/${encodeURIComponent(id)}`,
        method: "PUT",
        body: cuerpo,
      }),
      invalidatesTags: (_res, _err, { id }) => ["Usuario", { type: "Usuario", id }],
    }),
    asignarRol: builder.mutation<DetalleUsuario, AsignarRolArgs>({
      query: ({ id, ...cuerpo }) => ({
        url: `/usuarios/${encodeURIComponent(id)}/roles`,
        method: "POST",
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
  useCrearUsuarioGubuyMutation,
  useListarEmpresasActivasQuery,
  useModificarUsuarioMutation,
  useAsignarRolMutation,
  useDarDeBajaUsuarioMutation,
  useDarDeAltaUsuarioMutation,
} = usuariosApi;
