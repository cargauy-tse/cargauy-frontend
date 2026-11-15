"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Title } from "@mantine/core";
import { selectCargandoSesion, selectSesion } from "../../features/auth/authSlice";
import { rutaInicio } from "../../features/auth/types";
import { useAppSelector } from "../../lib/hooks";
import { t, type I18nKey } from "../../i18n";

type Rol = "AUTORIDAD" | "ADMINISTRADOR";

type Props = {
  /** El rol, o los roles, que pueden ver la página. */
  rol: Rol | readonly Rol[];
  titleKey?: I18nKey;
  children?: ReactNode;
};

const sinSuscripcion = () => () => { };

const useHidratado = () =>
  useSyncExternalStore(sinSuscripcion, () => true, () => false);

export function PaginaProtegida({ rol, titleKey, children }: Props) {
  const router = useRouter();
  const sesion = useAppSelector(selectSesion);
  const cargando = useAppSelector(selectCargandoSesion);
  const roles: readonly string[] = typeof rol === "string" ? [rol] : rol;
  const permitido = !!sesion && roles.includes(sesion.rol);
  const hidratado = useHidratado();

  useEffect(() => {
    if (!cargando && !permitido) router.replace(rutaInicio(sesion?.rol));
  }, [cargando, permitido, sesion, router]);

  if (!hidratado || cargando || !permitido) return null;

  return (
    <>
      {titleKey && <Title order={1}>{t(titleKey)}</Title>}
      {children}
    </>
  );
}
