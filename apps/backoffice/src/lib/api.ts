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

/** La sesión de esta pestaña, tal como la tiene el store. */
const sesionLocal = (getState: () => unknown) =>
  (getState() as { auth: { sesion: { rol: string; ci?: string } | null } }).auth.sesion;

/**
 * Cierra la sesión en el cliente y manda al login. La navegación completa
 * descarta además el caché de RTK Query, así no quedan datos ni errores de la
 * sesión anterior.
 */
export function expulsarAlLogin(dispatch: (accion: ReturnType<typeof cerrarSesion>) => unknown) {
  dispatch(cerrarSesion());
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    window.location.assign("/login");
  }
}

/**
 * La cookie de sesión es una sola por navegador (compartida entre backoffice y
 * frontoffice): si en otra pestaña se inició sesión con otro usuario o rol, la
 * sesión que esta pestaña cree tener ya no existe.
 */
export function sigueSiendoLaMismaSesion(
  local: { rol: string; ci?: string } | null,
  remota: { rol: string; ci?: string },
): boolean {
  return local !== null && local.rol === remota.rol && (local.ci ?? null) === (remota.ci ?? null);
}

/**
 * Llamadas con sesión:
 * - un 401 (venció o la revocaron) cierra la sesión y manda al login;
 * - un 403 puede ser una regla de negocio o que la cookie cambió en otra
 *   pestaña (p. ej. un admin que después entró al frontoffice como
 *   funcionario). Se pregunta a /auth/me quién es la sesión real: si ya no es
 *   la de esta pestaña, se trata igual que una sesión cerrada.
 */
export const baseQueryAutenticada: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const resultado = await baseQueryPublica(args, api, extraOptions);
  const estado = resultado.error?.status;

  if (estado === 401) {
    expulsarAlLogin(api.dispatch);
  } else if (estado === 403) {
    const actual = await baseQueryPublica("/auth/me", api, extraOptions);
    const remota = actual.data as { rol: string; ci?: string } | undefined;
    if (!remota || !sigueSiendoLaMismaSesion(sesionLocal(api.getState), remota)) {
      expulsarAlLogin(api.dispatch);
    }
  }
  return resultado;
};
