"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PerfilUsuario } from "@cargauy/perfil-usuario";
import { selectSesion } from "../../features/auth/authSlice";
import { useAppSelector } from "../../lib/hooks";
import { t } from "../../i18n";

export function PerfilUsuarioBackoffice() {
  const router = useRouter();
  const sesion = useAppSelector(selectSesion);

  useEffect(() => {
    if (!sesion) router.replace("/login");
  }, [sesion, router]);

  if (!sesion) return null;

  return (
    <PerfilUsuario titulo={t("layout.pages.profile.title")} />
  );
}
