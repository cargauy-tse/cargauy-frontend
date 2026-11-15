import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type {
  DetalleVehiculo,
  ListarVehiculosArgs,
  ObtenerPesajesArgs,
  Pagina,
  PesajesVehiculo,
  ResumenVehiculo,
} from "./types";

// La autoridad solo consulta los vehículos de las empresas
export const vehiculosApi = createApi({
  reducerPath: "vehiculosApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (build) => ({
    listarVehiculos: build.query<Pagina<ResumenVehiculo>, ListarVehiculosArgs>({
      query: ({ empresaId, page, size, search }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/vehiculos`,
        params: { page, size, search: search || undefined },
      }),
    }),
    obtenerVehiculo: build.query<DetalleVehiculo, string>({
      query: (id) => `/vehiculos/${encodeURIComponent(id)}`,
    }),
    obtenerPesajesVehiculo: build.query<PesajesVehiculo, ObtenerPesajesArgs>({
      query: (params) => ({ url: "/vehiculos/pesajes", params }),
    }),
  }),
});

export const { useListarVehiculosQuery, useObtenerVehiculoQuery, useObtenerPesajesVehiculoQuery } = vehiculosApi;
