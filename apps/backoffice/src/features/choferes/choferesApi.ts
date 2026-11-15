import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { DetalleChofer, ListarChoferesArgs, ObtenerChoferArgs, PaginaChoferes } from "./types";

// La autoridad solo consulta los choferes de las empresas
export const choferesApi = createApi({
  reducerPath: "choferesApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (build) => ({
    listarChoferes: build.query<PaginaChoferes, ListarChoferesArgs>({
      query: ({ empresaId, page, size, search }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/choferes`,
        params: { page, size, search: search || undefined },
      }),
    }),
    obtenerChofer: build.query<DetalleChofer, ObtenerChoferArgs>({
      query: ({ empresaId, choferId }) =>
        `/empresas/${encodeURIComponent(empresaId)}/choferes/${encodeURIComponent(choferId)}`,
    }),
  }),
});

export const { useListarChoferesQuery, useObtenerChoferQuery } = choferesApi;
