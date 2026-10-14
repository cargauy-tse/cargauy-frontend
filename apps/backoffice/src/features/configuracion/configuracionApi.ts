import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../../lib/store";
import type {
  ConfiguracionFiscalizacion,
  ModificarConfiguracionFiscalizacion,
} from "./types";

export const configuracionApi = createApi({
  reducerPath: "configuracionApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.sesion?.token;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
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
