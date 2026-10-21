import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type {
  CrearChoferArgs,
  DetalleChofer,
  ListarChoferesArgs,
  ObtenerChoferArgs,
  PaginaChoferes,
} from "./types";

export const choferesApi = createApi({
  reducerPath: "choferesApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["Chofer"],
  endpoints: (build) => ({
    listarChoferes: build.query<PaginaChoferes, ListarChoferesArgs>({
      query: ({ empresaId, page, size, search }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/choferes`,
        params: { page, size, search: search || undefined },
      }),
      providesTags: ["Chofer"],
    }),
    obtenerChofer: build.query<DetalleChofer, ObtenerChoferArgs>({
      query: ({ empresaId, choferId }) =>
        `/empresas/${encodeURIComponent(empresaId)}/choferes/${encodeURIComponent(choferId)}`,
      providesTags: (_res, _err, { choferId }) => [{ type: "Chofer", id: choferId }],
    }),
    crearChofer: build.mutation<unknown, CrearChoferArgs>({
      query: ({ ci, empresaId }) => ({
        url: "/usuarios/ciudadanos",
        method: "POST",
        body: { rol: "CHOFER", ci, empresaId },
      }),
      invalidatesTags: ["Chofer"],
    }),
  }),
});

export const { useListarChoferesQuery, useObtenerChoferQuery, useCrearChoferMutation } = choferesApi;
