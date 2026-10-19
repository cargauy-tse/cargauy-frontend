"use client";

import { useEffect, useRef } from "react";
import { authApi } from "../../features/auth/authApi";
import { cerrarSesion, establecerSesion } from "../../features/auth/authSlice";
import { esRolLogin } from "../../features/auth/types";
import { useAppDispatch } from "../../lib/hooks";

/**
 * Al abrir la app pregunta al backend si hay una sesión (la cookie httpOnly la
 * manda el navegador sola) y carga el resultado en el store. Así la sesión
 * sobrevive a un refresh sin que el token pase por el JavaScript.
 */
export function CargarSesion() {
  const dispatch = useAppDispatch();
  const iniciado = useRef(false);

  useEffect(() => {
    if (iniciado.current) return; // StrictMode corre el efecto dos veces en desarrollo
    iniciado.current = true;

    dispatch(
      authApi.endpoints.sesionActual.initiate(undefined, { forceRefetch: true, subscribe: false }),
    )
      .unwrap()
      // una sesión de otro rol (la cookie es una sola por navegador) no cuenta para esta app
      .then(({ rol, ...datos }) =>
        dispatch(esRolLogin(rol) ? establecerSesion({ rol, ...datos }) : cerrarSesion()),
      )
      .catch(() => dispatch(cerrarSesion()));
  }, [dispatch]);

  return null;
}
