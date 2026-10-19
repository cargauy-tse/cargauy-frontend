import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada, baseQueryPublica } from "../../lib/api";
import type { SesionApi } from "./types";

/**
 * Sesión: /auth/me va sin sesión (un 401 ahí es que no hay sesión, no que venció).
 * Las apis que requieren sesión usan baseQueryAutenticada de lib/api.
 * El ingreso no es un endpoint: es la redirección a gub.uy (LoginGubUy).
 */
export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: baseQueryPublica,
  endpoints: (build) => ({
    sesionActual: build.query<SesionApi, void>({
      query: () => "/auth/me",
      // se queda solo con los datos para mostrar, aunque el backend mande de más
      transformResponse: (d: SesionApi): SesionApi => ({
        rol: d.rol,
        expiraEn: d.expiraEn,
        ci: d.ci,
        nombre: d.nombre,
        apellido: d.apellido,
      }),
    }),
    logout: build.mutation<null, void>({
      // con sesión: si ya había vencido, el 401 la cierra igual en el cliente
      queryFn: async (_arg, api, extraOptions) => {
        const { error } = await baseQueryAutenticada(
          { url: "/auth/logout", method: "POST" },
          api,
          extraOptions,
        );
        return error ? { error } : { data: null }; // RTK Query no admite data: undefined
      },
    }),
  }),
});

export const { useLogoutMutation } = authApi;
