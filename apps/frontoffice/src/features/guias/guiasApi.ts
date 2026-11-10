import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { Pagina } from "../vehiculos/types";
import type {
  ChoferDisponible,
  ConsultaDisponibilidad,
  CrearGuia,
  DetalleGuia,
  EmpresaResumen,
  EventoViaje,
  ListarGuiasArgs,
  ListarTodasGuiasArgs,
  ModificarGuia,
  ResumenGuia,
  RecorridoGuia,
  RutaGuia,
  VehiculoDisponible,
} from "./types";

/** Query string con los filtros repetidos (?estado=A&estado=B), como los espera el backend. */
function parametrosListado({ page, size, search, estados, rubros, tiposCarga, sort }: Omit<ListarGuiasArgs, "empresaId">) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (search) params.set("search", search);
  estados?.forEach((e) => params.append("estado", e));
  rubros?.forEach((r) => params.append("rubro", r));
  tiposCarga?.forEach((c) => params.append("tipoCarga", c));
  if (sort) params.set("sort", sort);
  return params.toString();
}

/**
 * Guías de la empresa: alta (CU 3.4.1), consulta y modificación. La
 * disponibilidad la calcula el backend con las mismas reglas que valida al
 * guardar; acá solo se muestra.
 */
export const guiasApi = createApi({
  reducerPath: "guiasApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["Disponibilidad", "Guia"],
  endpoints: (build) => ({
    misEmpresas: build.query<EmpresaResumen[], void>({
      query: () => "/empresas/mias",
    }),
    listarGuias: build.query<Pagina<ResumenGuia>, ListarGuiasArgs>({
      query: ({ empresaId, ...resto }) =>
        `/empresas/${encodeURIComponent(empresaId)}/guias?${parametrosListado(resto)}`,
      providesTags: [{ type: "Guia", id: "LISTA" }],
    }),
    listarTodasGuias: build.query<Pagina<ResumenGuia>, ListarTodasGuiasArgs>({
      query: (args) => `/guias?${parametrosListado(args)}`,
      providesTags: [{ type: "Guia", id: "LISTA" }],
    }),
    obtenerGuia: build.query<DetalleGuia, string>({
      query: (id) => `/guias/${encodeURIComponent(id)}`,
      providesTags: (_res, _err, id) => [{ type: "Guia", id }],
    }),
    rutaGuia: build.query<RutaGuia, string>({
      query: (id) => `/guias/${encodeURIComponent(id)}/ruta`,
      providesTags: (_res, _err, id) => [{ type: "Guia", id: `ruta-${id}` }],
    }),
    recorridoGuia: build.query<RecorridoGuia, string>({
      query: (id) => `/guias/${encodeURIComponent(id)}/recorrido`,
      providesTags: (_res, _err, id) => [{ type: "Guia", id: `recorrido-${id}` }],
    }),
    eventosGuia: build.query<EventoViaje[], string>({
      query: (id) => `/guias/${encodeURIComponent(id)}/eventos`,
      providesTags: (_res, _err, id) => [{ type: "Guia", id: `eventos-${id}` }],
    }),
    vehiculosDisponibles: build.query<VehiculoDisponible[], ConsultaDisponibilidad>({
      query: ({ empresaId, fecha, pesoCarga, guiaId }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/guias/vehiculos-disponibles`,
        params: { fecha, pesoCarga, guiaId },
      }),
      providesTags: ["Disponibilidad"],
    }),
    choferesDisponibles: build.query<ChoferDisponible[], Omit<ConsultaDisponibilidad, "pesoCarga">>({
      query: ({ empresaId, fecha, guiaId }) => ({
        url: `/empresas/${encodeURIComponent(empresaId)}/guias/choferes-disponibles`,
        params: { fecha, guiaId },
      }),
      providesTags: ["Disponibilidad"],
    }),
    crearGuia: build.mutation<DetalleGuia, CrearGuia>({
      query: (body) => ({ url: "/guias", method: "POST", body }),
      // la guía nueva ocupa al chofer y al vehículo en esa fecha
      invalidatesTags: (_res, error) => (error ? [] : ["Disponibilidad", { type: "Guia", id: "LISTA" }]),
    }),
    modificarGuia: build.mutation<DetalleGuia, ModificarGuia>({
      query: ({ id, ...body }) => ({ url: `/guias/${encodeURIComponent(id)}`, method: "PUT", body }),
      invalidatesTags: (_res, error, { id }) => {
        if (!error) {
          return [
            "Disponibilidad",
            { type: "Guia", id: "LISTA" },
            { type: "Guia", id },
            { type: "Guia", id: `ruta-${id}` },
          ];
        }
        // si ya no se puede modificar (el viaje empezó), el estado que se muestra quedó viejo
        const codigo = (error as { data?: { codigo?: string } }).data?.codigo;
        return codigo === "GUIA_NO_MODIFICABLE" ? [{ type: "Guia", id: "LISTA" }, { type: "Guia", id }] : [];
      },
    }),
  }),
});

export const {
  useMisEmpresasQuery,
  useListarGuiasQuery,
  useListarTodasGuiasQuery,
  useObtenerGuiaQuery,
  useRutaGuiaQuery,
  useRecorridoGuiaQuery,
  useEventosGuiaQuery,
  useVehiculosDisponiblesQuery,
  useChoferesDisponiblesQuery,
  useCrearGuiaMutation,
  useModificarGuiaMutation,
} = guiasApi;
