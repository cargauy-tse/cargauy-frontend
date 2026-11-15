import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { Pagina } from "../vehiculos/types";
import type {
  DetalleGuia,
  EventoViaje,
  ListarGuiasArgs,
  ListarTodasGuiasArgs,
  RecorridoGuia,
  ResumenGuia,
  RutaGuia,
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

// La autoridad solo consulta las guías: no las ingresa ni las modifica
export const guiasApi = createApi({
  reducerPath: "guiasApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (build) => ({
    listarGuias: build.query<Pagina<ResumenGuia>, ListarGuiasArgs>({
      query: ({ empresaId, ...resto }) =>
        `/empresas/${encodeURIComponent(empresaId)}/guias?${parametrosListado(resto)}`,
    }),
    listarTodasGuias: build.query<Pagina<ResumenGuia>, ListarTodasGuiasArgs>({
      query: (args) => `/guias?${parametrosListado(args)}`,
    }),
    obtenerGuia: build.query<DetalleGuia, string>({
      query: (id) => `/guias/${encodeURIComponent(id)}`,
    }),
    rutaGuia: build.query<RutaGuia, string>({
      query: (id) => `/guias/${encodeURIComponent(id)}/ruta`,
    }),
    recorridoGuia: build.query<RecorridoGuia, string>({
      query: (id) => `/guias/${encodeURIComponent(id)}/recorrido`,
    }),
    eventosGuia: build.query<EventoViaje[], string>({
      query: (id) => `/guias/${encodeURIComponent(id)}/eventos`,
    }),
  }),
});

export const {
  useListarGuiasQuery,
  useListarTodasGuiasQuery,
  useObtenerGuiaQuery,
  useRutaGuiaQuery,
  useRecorridoGuiaQuery,
  useEventosGuiaQuery,
} = guiasApi;
