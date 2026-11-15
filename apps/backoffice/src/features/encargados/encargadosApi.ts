import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { DetalleEncargado, ObtenerEncargadoArgs } from "./types";

// La autoridad solo consulta los encargados de las empresas (el listado está en empresasApi)
export const encargadosApi = createApi({
  reducerPath: "encargadosApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (build) => ({
    obtenerEncargado: build.query<DetalleEncargado, ObtenerEncargadoArgs>({
      query: ({ empresaId, encargadoId }) =>
        `/empresas/${encodeURIComponent(empresaId)}/encargados/${encodeURIComponent(encargadoId)}`,
    }),
  }),
});

export const { useObtenerEncargadoQuery } = encargadosApi;
