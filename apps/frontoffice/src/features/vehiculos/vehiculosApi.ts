import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type {
  CrearVehiculoArgs,
  DetalleItv,
  DetallePnc,
  DetalleVehiculo,
  ListarVehiculosArgs,
  ModificarVehiculoArgs,
  ObtenerPesajesArgs,
  PesajesVehiculo,
  ReemplazarItvArgs,
  ReemplazarPncArgs,
  Pagina,
  ResumenVehiculo,
} from "./types";

export const vehiculosApi = createApi({
  reducerPath: "vehiculosApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["Vehiculo"],
  endpoints: (build) => ({
    listarVehiculos: build.query<Pagina<ResumenVehiculo>, ListarVehiculosArgs>({
      query: ({ empresaId, page, size, search }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/vehiculos`,
        params: { page, size, search: search || undefined },
      }),
      providesTags: ["Vehiculo"],
    }),
    obtenerVehiculo: build.query<DetalleVehiculo, string>({
      query: (id) => `/vehiculos/${encodeURIComponent(id)}`,
      providesTags: (_res, _err, id) => [{ type: "Vehiculo", id }],
    }),
    obtenerPesajesVehiculo: build.query<PesajesVehiculo, ObtenerPesajesArgs>({
      query: (params) => ({ url: "/vehiculos/pesajes", params }),
    }),
    crearVehiculo: build.mutation<DetalleVehiculo, CrearVehiculoArgs>({
      query: (cuerpo) => ({ url: "/vehiculos", method: "POST", body: cuerpo }),
      invalidatesTags: ["Vehiculo"],
    }),
    modificarVehiculo: build.mutation<DetalleVehiculo, ModificarVehiculoArgs>({
      query: ({ id, ...cuerpo }) => ({
        url: `/vehiculos/${encodeURIComponent(id)}`,
        method: "PUT",
        body: cuerpo,
      }),
      invalidatesTags: (_res, _err, { id }) => ["Vehiculo", { type: "Vehiculo", id }],
    }),
    eliminarVehiculo: build.mutation<void, string>({
      query: (id) => ({
        url: `/vehiculos/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Vehiculo"],
    }),
    reemplazarItv: build.mutation<DetalleItv, ReemplazarItvArgs>({
      query: ({ id, fechaVencimiento, archivo }) => {
        const cuerpo = new FormData();
        cuerpo.append("fechaVencimiento", fechaVencimiento);
        cuerpo.append("archivo", archivo);
        return { url: `/vehiculos/${encodeURIComponent(id)}/itv`, method: "PUT", body: cuerpo };
      },
      invalidatesTags: (_res, _err, { id }) => ["Vehiculo", { type: "Vehiculo", id }],
    }),
    reemplazarPnc: build.mutation<DetallePnc, ReemplazarPncArgs>({
      query: ({ id, numero, fechaVencimiento, archivo }) => {
        const cuerpo = new FormData();
        cuerpo.append("numero", numero);
        cuerpo.append("fechaVencimiento", fechaVencimiento);
        cuerpo.append("archivo", archivo);
        return { url: `/vehiculos/${encodeURIComponent(id)}/pnc`, method: "PUT", body: cuerpo };
      },
      invalidatesTags: (_res, _err, { id }) => ["Vehiculo", { type: "Vehiculo", id }],
    }),
  }),
});

export const {
  useListarVehiculosQuery,
  useObtenerVehiculoQuery,
  useObtenerPesajesVehiculoQuery,
  useCrearVehiculoMutation,
  useModificarVehiculoMutation,
  useEliminarVehiculoMutation,
  useReemplazarItvMutation,
  useReemplazarPncMutation,
} = vehiculosApi;
