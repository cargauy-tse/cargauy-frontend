import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada } from "../../lib/api";
import type {
  ConfiguracionFiscalizacion,
  ModificarConfiguracionFiscalizacion,
} from "./types";

export const configuracionApi = createApi({
  reducerPath: "configuracionApi",
  baseQuery: baseQueryAutenticada,
  tagTypes: ["ConfiguracionFiscalizacion"],
  endpoints: (builder) => ({
    obtenerConfiguracionFiscalizacion: builder.query<ConfiguracionFiscalizacion, void>({
      query: () => "/configuracion-fiscalizacion",
      providesTags: ["ConfiguracionFiscalizacion"],
    }),
    modificarConfiguracionFiscalizacion: builder.mutation<
      ConfiguracionFiscalizacion,
      ModificarConfiguracionFiscalizacion
    >({
      query: (body) => ({ url: "/configuracion-fiscalizacion", method: "PUT", body }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            configuracionApi.util.updateQueryData(
              "obtenerConfiguracionFiscalizacion",
              undefined,
              () => data,
            ),
          );
        } catch {
          // El error lo muestra el componente a través del estado de la mutación.
        }
      },
    }),
  }),
});

export const {
  useObtenerConfiguracionFiscalizacionQuery,
  useModificarConfiguracionFiscalizacionMutation,
} = configuracionApi;
