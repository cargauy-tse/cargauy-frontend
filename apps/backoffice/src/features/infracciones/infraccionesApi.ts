import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { DetalleInfraccion } from "./types";

// El administrador solo consulta: no presenta descargos ni resuelve
export const infraccionesApi = createApi({
  reducerPath: "infraccionesApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (builder) => ({
    obtenerInfraccion: builder.query<DetalleInfraccion, string>({
      query: (id) => `/infracciones/${encodeURIComponent(id)}`,
    }),
  }),
});

export const { useObtenerInfraccionQuery } = infraccionesApi;
