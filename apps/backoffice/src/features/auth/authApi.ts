import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryAutenticada, baseQueryPublica } from "../../lib/api";
import type { LoginRequest, Sesion } from "./types";

/** Se queda solo con los datos para mostrar, aunque el backend mande de más (p. ej. el token). */
const aSesion = (d: Sesion): Sesion => ({
  rol: d.rol,
  expiraEn: d.expiraEn,
  ci: d.ci,
  nombre: d.nombre,
  apellido: d.apellido,
});

/**
 * Sesión: el login y /auth/me van sin sesión (un 401 ahí no es una sesión vencida).
 * Las apis que requieren sesión usan baseQueryAutenticada de lib/api.
 */
export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: baseQueryPublica,
  endpoints: (build) => ({
    login: build.mutation<Sesion, LoginRequest>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      transformResponse: aSesion,
    }),
    sesionActual: build.query<Sesion, void>({
      query: () => "/auth/me",
      transformResponse: aSesion,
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

export const { useLoginMutation, useLogoutMutation } = authApi;
