import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { cerrarSesion } from "../features/auth/authSlice";

/**
 * URL base del backend (context-root /api), la que usa el navegador.
 * NEXT_PUBLIC_* se fija al compilar: en Docker va como build arg.
 */
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api"
).replace(/\/+$/, "");

/** Llamadas sin sesión (p. ej. el login o consultar si hay una abierta). */
export const baseQueryPublica = fetchBaseQuery({
  baseUrl: API_URL,
  // el navegador manda la cookie de sesión que el backend setea (httpOnly)
  credentials: "include",
  prepareHeaders: (headers) => {
    // el backend lo exige en métodos no GET (defensa CSRF); además fuerza el preflight CORS
    headers.set("X-Requested-With", "cargauy");
    return headers;
  },
});

/**
 * Llamadas con sesión: un 401 (venció o la revocaron) la cierra en el cliente
 * y manda al usuario al login. La navegación completa descarta además el caché
 * de RTK Query, así no quedan datos ni errores de la sesión anterior.
 */
export const baseQueryAutenticada: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const resultado = await baseQueryPublica(args, api, extraOptions);
  if (resultado.error?.status === 401) {
    api.dispatch(cerrarSesion());
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.assign("/login");
    }
  }
  return resultado;
};
