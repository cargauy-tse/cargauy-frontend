import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type {
  ChoferDisponible,
  ConsultaDisponibilidad,
  CrearGuia,
  DetalleGuia,
  EmpresaResumen,
  VehiculoDisponible,
} from "./types";

/**
 * Alta de guías (CU 3.4.1). La disponibilidad la calcula el backend con las
 * mismas reglas que valida al crear la guía; acá solo se muestra.
 */
export const guiasApi = createApi({
  reducerPath: "guiasApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["Disponibilidad"],
  endpoints: (build) => ({
    misEmpresas: build.query<EmpresaResumen[], void>({
      query: () => "/empresas/mias",
    }),
    vehiculosDisponibles: build.query<VehiculoDisponible[], ConsultaDisponibilidad>({
      query: ({ empresaId, fecha, pesoCarga }) => ({
        url: `/empresas/${empresaId}/guias/vehiculos-disponibles`,
        params: { fecha, pesoCarga },
      }),
      providesTags: ["Disponibilidad"],
    }),
    choferesDisponibles: build.query<ChoferDisponible[], Omit<ConsultaDisponibilidad, "pesoCarga">>({
      query: ({ empresaId, fecha }) => ({
        url: `/empresas/${empresaId}/guias/choferes-disponibles`,
        params: { fecha },
      }),
      providesTags: ["Disponibilidad"],
    }),
    crearGuia: build.mutation<DetalleGuia, CrearGuia>({
      query: (body) => ({ url: "/guias", method: "POST", body }),
      // la guía nueva ocupa al chofer en esa fecha
      invalidatesTags: (_res, error) => (error ? [] : ["Disponibilidad"]),
    }),
  }),
});

export const {
  useMisEmpresasQuery,
  useVehiculosDisponiblesQuery,
  useChoferesDisponiblesQuery,
  useCrearGuiaMutation,
} = guiasApi;
