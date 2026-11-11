"use client";

import { useEffect, useRef } from "react";
import { authApi } from "../../features/auth/authApi";
import { cerrarSesion, establecerSesion } from "../../features/auth/authSlice";
import { esRolLogin } from "../../features/auth/types";
import { expulsarAlLogin, sigueSiendoLaMismaSesion } from "../../lib/api";
import { useAppDispatch, useAppStore } from "../../lib/hooks";

/**
 * Al abrir la app pregunta al backend si hay una sesión (la cookie httpOnly la
 * manda el navegador sola) y carga el resultado en el store. Así la sesión
 * sobrevive a un refresh sin que el token pase por el JavaScript.
 */
export function CargarSesion() {
  const dispatch = useAppDispatch();
  const store = useAppStore();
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

  // La cookie es una sola por navegador: al volver a esta pestaña se verifica
  // que la sesión siga siendo la misma (en otra pestaña pudo cerrarse o
  // iniciarse con otro usuario/rol). Si cambió, se va al login sin esperar a
  // que alguna llamada falle.
  useEffect(() => {
    const verificar = () => {
      if (document.visibilityState !== "visible") return;
      if (!store.getState().auth.sesion) return;
      dispatch(
        authApi.endpoints.sesionActual.initiate(undefined, { forceRefetch: true, subscribe: false }),
      )
        .unwrap()
        .then((remota) => {
          if (!sigueSiendoLaMismaSesion(store.getState().auth.sesion, remota)) {
            expulsarAlLogin(dispatch);
          }
        })
        .catch(() => expulsarAlLogin(dispatch));
    };
    document.addEventListener("visibilitychange", verificar);
    return () => document.removeEventListener("visibilitychange", verificar);
  }, [dispatch, store]);

  return null;
}
