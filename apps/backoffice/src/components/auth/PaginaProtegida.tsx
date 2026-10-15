"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Title } from "@mantine/core";
import { selectCargandoSesion, selectSesion } from "../../features/auth/authSlice";
import { rutaInicio } from "../../features/auth/types";
import { useAppSelector } from "../../lib/hooks";
import { t, type I18nKey } from "../../i18n";

type Props = {
  rol: "AUTORIDAD" | "ADMINISTRADOR";
  titleKey?: I18nKey;
  children?: ReactNode;
};

export function PaginaProtegida({ rol, titleKey, children }: Props) {
  const router = useRouter();
  const sesion = useAppSelector(selectSesion);
  const cargando = useAppSelector(selectCargandoSesion);
  const permitido = sesion?.rol === rol;

  useEffect(() => {
    if (!cargando && !permitido) router.replace(rutaInicio(sesion?.rol));
  }, [cargando, permitido, sesion, router]);

  if (cargando || !permitido) return null;

  return (
    <>
      {titleKey && <Title order={1}>{t(titleKey)}</Title>}
      {children}
    </>
  );
}
