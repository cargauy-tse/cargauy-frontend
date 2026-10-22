"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PerfilUsuario } from "@cargauy/perfil-usuario";
import { selectCargandoSesion, selectSesion } from "../../features/auth/authSlice";
import { useObtenerPerfilQuery } from "../../features/perfil/perfilApi";
import { useAppSelector } from "../../lib/hooks";
import { t } from "../../i18n";

export function PerfilUsuarioBackoffice() {
  const router = useRouter();
  const sesion = useAppSelector(selectSesion);
  const cargando = useAppSelector(selectCargandoSesion);
  const perfil = useObtenerPerfilQuery(undefined, { skip: !sesion });

  // esperar a GET /auth/me: si no, un refresh en /perfil manda al login con sesión abierta
  useEffect(() => {
    if (!cargando && !sesion) router.replace("/login");
  }, [cargando, sesion, router]);

  if (!sesion) return null;

  return (
    <PerfilUsuario
      titulo={t("layout.pages.profile.title")}
      perfil={perfil.data}
      cargando={perfil.isLoading}
      error={perfil.isError}
      onReintentar={perfil.refetch}
      rolSesion={sesion.rol}
    />
  );
}
