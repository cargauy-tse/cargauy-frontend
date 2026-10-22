"use client";

import { useEffect, useState, type ReactNode } from "react";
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

export function PaginaProtegida({ roles, titleKey, children }: Props) {
  const router = useRouter();
  const sesion = useAppSelector(selectSesion);
  const cargando = useAppSelector(selectCargandoSesion);
  // El servidor no conoce la sesión: el primer render del cliente tiene que coincidir con el suyo.
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);
  const permitido = !!sesion && (!roles || roles.includes(sesion.rol));

  useEffect(() => {
    if (!cargando && !permitido) router.replace("/");
  }, [cargando, permitido, router]);

  if (!montado || cargando || !permitido) return null;

  return (
    <>
      <Title order={1}>{t(titleKey)}</Title>
      {children}
    </>
  );
}
