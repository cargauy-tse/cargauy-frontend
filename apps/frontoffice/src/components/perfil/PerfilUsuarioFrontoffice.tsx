"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PerfilUsuario } from "@cargauy/perfil-usuario";
import { selectCargandoSesion, selectSesion } from "../../features/auth/authSlice";
import { useAppSelector } from "../../lib/hooks";
import { t } from "../../i18n";

export function PerfilUsuarioFrontoffice() {
  const router = useRouter();
  const sesion = useAppSelector(selectSesion);
  const cargando = useAppSelector(selectCargandoSesion);

  useEffect(() => {
    if (!cargando && !sesion) router.replace("/login");
  }, [cargando, sesion, router]);

  if (!sesion) return null;

  return <PerfilUsuario titulo={t("layout.pages.profile.title")} />;
}
