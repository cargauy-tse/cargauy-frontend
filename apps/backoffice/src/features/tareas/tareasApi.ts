import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import { auditoriaApi } from "../auditoria/auditoriaApi";
import { dashboardApi } from "../dashboard/dashboardApi";
import type { ResultadoAuditoriaPesaje, ResultadoAuditoriaTracking } from "./types";

/**
 * Ejecución manual de las auditorías programadas (POST /tareas/...). El
 * backend responde cuando termina la corrida, con su resumen.
 */
export const tareasApi = createApi({
  reducerPath: "tareasApi",
  baseQuery: baseQueryAutenticada,
  endpoints: (builder) => ({
    ejecutarAuditoriaTracking: builder.mutation<ResultadoAuditoriaTracking, void>({
      query: () => ({ url: "/tareas/auditoria-tracking", method: "POST" }),
      onQueryStarted: (_, { dispatch, queryFulfilled }) =>
        queryFulfilled.then(() => descartarDatosDeInfracciones(dispatch), () => {}),
    }),
    ejecutarAuditoriaPesaje: builder.mutation<ResultadoAuditoriaPesaje, void>({
      query: () => ({ url: "/tareas/auditoria-pesaje", method: "POST" }),
      onQueryStarted: (_, { dispatch, queryFulfilled }) =>
        queryFulfilled.then(() => descartarDatosDeInfracciones(dispatch), () => {}),
    }),
  }),
});

// La corrida pudo generar infracciones nuevas: la auditoría y el dashboard en
// caché quedaron viejos, así que se vuelven a pedir al entrar.
function descartarDatosDeInfracciones(dispatch: (action: unknown) => unknown) {
  dispatch(auditoriaApi.util.resetApiState());
  dispatch(dashboardApi.util.resetApiState());
}

export const { useEjecutarAuditoriaTrackingMutation, useEjecutarAuditoriaPesajeMutation } =
  tareasApi;
