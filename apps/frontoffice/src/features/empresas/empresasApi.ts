import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { CrearEmpresaArgs, DetalleEmpresa } from "./types";

export const empresasApi = createApi({
  reducerPath: "empresasApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["Empresa"],
  endpoints: (build) => ({
    crearEmpresa: build.mutation<DetalleEmpresa, CrearEmpresaArgs>({
      query: (cuerpo) => ({ url: "/empresas", method: "POST", body: cuerpo }),
      invalidatesTags: ["Empresa"],
    }),
  }),
});

export const { useCrearEmpresaMutation } = empresasApi;
