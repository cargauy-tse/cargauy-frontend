"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Title } from "@mantine/core";
import { selectCargandoSesion, selectSesion } from "../../features/auth/authSlice";
import type { RolLogin } from "../../features/auth/types";
import { useAppSelector } from "../../lib/hooks";
import { t, type I18nKey } from "../../i18n";

type Props = {
  /** Roles que pueden ver la página; si se omite, cualquier sesión. */
  roles?: readonly RolLogin[];
  titleKey: I18nKey;
  children?: ReactNode;
};

const sinSuscripcion = () => () => { };

const useHidratado = () =>
  useSyncExternalStore(sinSuscripcion, () => true, () => false);

export function PaginaProtegida({ roles, titleKey, children }: Props) {
  const router = useRouter();
  const sesion = useAppSelector(selectSesion);
  const cargando = useAppSelector(selectCargandoSesion);
  const hidratado = useHidratado();
  const permitido = !!sesion && (!roles || roles.includes(sesion.rol));

  useEffect(() => {
    if (!cargando && !permitido) router.replace("/");
  }, [cargando, permitido, router]);

  if (!hidratado || cargando || !permitido) return null;

  return (
    <>
      <Title order={1}>{t(titleKey)}</Title>
      {children}
    </>
  );
}
