import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { Pagina } from "../vehiculos/types";
import type { DetalleInfraccion, ResumenInfraccion, ResumenInfraccionRecurrente, ResumenNotificacion } from "./types";

const TAMANIO_PAGINA = 100;

/**
 * Infracciones de la empresa. El backend no filtra por estado, así que se
 * traen todas (de a páginas) y la separación en pendientes/resueltas y la
 * paginación de cada tabla se hacen en el cliente.
 */
export const infraccionesApi = createApi({
  reducerPath: "infraccionesApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["Infraccion", "Notificacion"],
  endpoints: (build) => ({
    listarInfracciones: build.query<ResumenInfraccion[], string>({
      queryFn: async (empresaId, api, extraOptions, baseQuery) => {
        const todas: ResumenInfraccion[] = [];
        let page = 1;
        let totalPaginas = 1;
        while (page <= totalPaginas) {
          const { data, error } = await baseQuery({
            url: `/empresas/${encodeURIComponent(empresaId)}/infracciones`,
            params: { page, size: TAMANIO_PAGINA },
          });
          if (error) return { error };
          const pagina = data as Pagina<ResumenInfraccion>;
          todas.push(...pagina.contenido);
          totalPaginas = pagina.totalPaginas;
          page++;
        }
        return { data: todas };
      },
      providesTags: ["Infraccion"],
    }),
    /** Bandeja del funcionario: infracciones de todas las empresas. */
    listarBandeja: build.query<ResumenInfraccion[], void>({
      queryFn: async (_arg, _api, _extra, baseQuery) => {
        const todas: ResumenInfraccion[] = [];
        let page = 1;
        let totalPaginas = 1;
        while (page <= totalPaginas) {
          const { data, error } = await baseQuery({
            url: "/infracciones",
            params: { page, size: TAMANIO_PAGINA },
          });
          if (error) return { error };
          const pagina = data as Pagina<ResumenInfraccion>;
          todas.push(...pagina.contenido);
          totalPaginas = pagina.totalPaginas;
          page++;
        }
        return { data: todas };
      },
      providesTags: ["Infraccion"],
    }),
    listarRecurrentes: build.query<ResumenInfraccionRecurrente[], void>({
      queryFn: async (_arg, _api, _extra, baseQuery) => {
        const todas: ResumenInfraccionRecurrente[] = [];
        let page = 1;
        let totalPaginas = 1;
        while (page <= totalPaginas) {
          const { data, error } = await baseQuery({
            url: "/infracciones-recurrentes",
            params: { page, size: TAMANIO_PAGINA },
          });
          if (error) return { error };
          const pagina = data as Pagina<ResumenInfraccionRecurrente>;
          todas.push(...pagina.contenido);
          totalPaginas = pagina.totalPaginas;
          page++;
        }
        return { data: todas };
      },
      providesTags: ["Infraccion"],
    }),
    obtenerInfraccion: build.query<DetalleInfraccion, string>({
      query: (id) => `/infracciones/${encodeURIComponent(id)}`,
      providesTags: ["Infraccion"],
    }),
    /** Notificaciones sin leer del usuario (una por infracción nueva). */
    listarNotificacionesNoLeidas: build.query<ResumenNotificacion[], void>({
      queryFn: async (_arg, _api, _extra, baseQuery) => {
        const todas: ResumenNotificacion[] = [];
        let page = 1;
        let totalPaginas = 1;
        while (page <= totalPaginas) {
          const { data, error } = await baseQuery({
            url: "/notificaciones",
            params: { soloNoLeidas: true, page, size: TAMANIO_PAGINA },
          });
          if (error) return { error };
          const pagina = data as Pagina<ResumenNotificacion>;
          todas.push(...pagina.contenido);
          totalPaginas = pagina.totalPaginas;
          page++;
        }
        return { data: todas };
      },
      providesTags: ["Notificacion"],
    }),
    presentarDescargo: build.mutation<DetalleInfraccion, { id: string; descripcion: string }>({
      query: ({ id, descripcion }) => ({
        url: `/infracciones/${encodeURIComponent(id)}/descargo`,
        method: "POST",
        body: { descripcion },
      }),
      invalidatesTags: ["Infraccion"],
    }),
    resolverInfraccion: build.mutation<
      DetalleInfraccion,
      { id: string; decision: "CONFIRMAR" | "DESESTIMAR"; fundamento: string }
    >({
      query: ({ id, decision, fundamento }) => ({
        url: `/infracciones/${encodeURIComponent(id)}/resolucion`,
        method: "POST",
        body: { decision, fundamento },
      }),
      invalidatesTags: ["Infraccion"],
    }),
    marcarNotificacionLeida: build.mutation<void, string>({
      query: (id) => ({ url: `/notificaciones/${encodeURIComponent(id)}/leida`, method: "POST" }),
      invalidatesTags: ["Notificacion"],
    }),
  }),
});

export const {
  useListarInfraccionesQuery,
  useListarBandejaQuery,
  useListarRecurrentesQuery,
  useObtenerInfraccionQuery,
  useResolverInfraccionMutation,
  useListarNotificacionesNoLeidasQuery,
  useMarcarNotificacionLeidaMutation,
  usePresentarDescargoMutation,
} = infraccionesApi;
