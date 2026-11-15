import { createApi, type FetchArgs, type FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type { Pagina } from "../vehiculos/types";
import type { DetalleInfraccion, ResumenInfraccion, ResumenInfraccionRecurrente } from "./types";

const TAMANIO_PAGINA = 100;

type BaseQuery = (arg: FetchArgs) => PromiseLike<{ data?: unknown; error?: FetchBaseQueryError }> | { data?: unknown; error?: FetchBaseQueryError };

/**
 * Todas las páginas de un listado. Los filtros y la paginación de cada tabla
 * se hacen en el cliente, igual que en el frontoffice.
 */
async function todasLasPaginas<T>(
  url: string,
  baseQuery: BaseQuery,
): Promise<{ data: T[]; error?: undefined } | { error: FetchBaseQueryError; data?: undefined }> {
  const todas: T[] = [];
  let page = 1;
  let totalPaginas = 1;
  while (page <= totalPaginas) {
    const { data, error } = await baseQuery({ url, params: { page, size: TAMANIO_PAGINA } });
    if (error) return { error };
    const pagina = data as Pagina<T>;
    todas.push(...pagina.contenido);
    totalPaginas = pagina.totalPaginas;
    page++;
  }
  return { data: todas };
}

// El administrador y la autoridad solo consultan: no presentan descargos ni resuelven
export const infraccionesApi = createApi({
  reducerPath: "infraccionesApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (builder) => ({
    /** Infracciones de todas las empresas, en cualquier estado (autoridad). */
    listarInfracciones: builder.query<ResumenInfraccion[], void>({
      queryFn: (_arg, _api, _extra, baseQuery) => todasLasPaginas<ResumenInfraccion>("/infracciones", baseQuery),
    }),
    /** Infracciones recurrentes de todas las empresas (autoridad). */
    listarRecurrentes: builder.query<ResumenInfraccionRecurrente[], void>({
      queryFn: (_arg, _api, _extra, baseQuery) =>
        todasLasPaginas<ResumenInfraccionRecurrente>("/infracciones-recurrentes", baseQuery),
    }),
    obtenerInfraccion: builder.query<DetalleInfraccion, string>({
      query: (id) => `/infracciones/${encodeURIComponent(id)}`,
    }),
  }),
});

export const { useListarInfraccionesQuery, useListarRecurrentesQuery, useObtenerInfraccionQuery } = infraccionesApi;
