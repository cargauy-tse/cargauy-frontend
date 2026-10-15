"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Loader, Stack, Text } from "@mantine/core";
import { selectCargandoSesion, selectSesion } from "../../features/auth/authSlice";
import { useAppSelector } from "../../lib/hooks";
import { t, type I18nKey } from "../../i18n";
import { es } from "../../i18n/es";

function claveDeError(codigo: string): I18nKey {
  const normalizado = codigo.toUpperCase();
  return normalizado in es.login.errors
    ? (`login.errors.${normalizado}` as I18nKey)
    : "login.errors.DESCONOCIDO";
}

/**
 * El backend vuelve acá con la sesión ya guardada en su cookie, o con
 * `#error=<codigo>` si el ingreso falló. El fragmento no viaja al servidor ni
 * queda en logs: se lee y se limpia de la URL enseguida. Sin error, se espera a
 * que CargarSesion consulte GET /auth/me y se entra si hay sesión.
 */
export function CallbackGubUy() {
  const router = useRouter();
  const sesion = useAppSelector(selectSesion);
  const cargando = useAppSelector(selectCargandoSesion);
  const [errorUrl, setErrorUrl] = useState<I18nKey | null>(null);
  const [leido, setLeido] = useState(false);
  const iniciado = useRef(false);

  useEffect(() => {
    if (iniciado.current) return; // StrictMode corre el efecto dos veces en desarrollo
    iniciado.current = true;

    function leerFragmento() {
      const codigo = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("error");
      window.history.replaceState(null, "", window.location.pathname);
      if (codigo) setErrorUrl(claveDeError(codigo));
      setLeido(true);
    }
    leerFragmento();
  }, []);

  useEffect(() => {
    if (leido && !errorUrl && !cargando && sesion) router.replace("/");
  }, [leido, errorUrl, cargando, sesion, router]);

  // sin error en la URL y sin sesión: el backend no la dejó (o la cookie no llegó)
  const error: I18nKey | null =
    errorUrl ?? (leido && !cargando && !sesion ? "login.errors.DESCONOCIDO" : null);

  if (error) {
    return (
      <Stack gap="md">
        <Alert color="red" title={t("login.errorTitle")} role="alert">
          {t(error)}
        </Alert>
        <Button component={Link} href="/login">
          {t("login.retry")}
        </Button>
      </Stack>
    );
  }
  return (
    <Stack align="center" gap="sm" role="status">
      <Loader />
      <Text>{t("login.callbackWorking")}</Text>
    </Stack>
  );
}
