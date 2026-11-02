"use client";

import { useRouter } from "next/navigation";
import { Topbar, type TopbarNavItem } from "@cargauy/layout";
import { t } from "../../i18n";
import { RUTAS_ADMIN, RUTAS_AUDITORIA, RUTAS_CONFIGURACION, RUTA_METRICAS, rutaInicio } from "../../features/auth/types";
import { auditoriaApi } from "../../features/auditoria/auditoriaApi";
import { authApi, useLogoutMutation } from "../../features/auth/authApi";
import { cerrarSesion, selectSesion } from "../../features/auth/authSlice";
import { dashboardApi } from "../../features/dashboard/dashboardApi";
import { infraccionesApi } from "../../features/infracciones/infraccionesApi";
import { metricasApi } from "../../features/metricas/metricasApi";
import { perfilApi } from "../../features/perfil/perfilApi";
import { tareasApi } from "../../features/tareas/tareasApi";
import { useAppDispatch, useAppSelector } from "../../lib/hooks";

export function Header() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const sesion = useAppSelector(selectSesion);
  const nombre = [sesion?.nombre, sesion?.apellido].filter(Boolean).join(" ");

  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } catch {
      return; // si el backend no pudo cerrar la sesión, sigue abierta: se puede reintentar
    }
    dispatch(cerrarSesion());
    dispatch(authApi.util.resetApiState());
    // el perfil es del usuario que se fue: no puede quedar para el próximo
    dispatch(perfilApi.util.resetApiState());
    dispatch(dashboardApi.util.resetApiState());
    dispatch(auditoriaApi.util.resetApiState());
    dispatch(infraccionesApi.util.resetApiState());
    // el resultado de la última corrida no es para el próximo usuario
    dispatch(tareasApi.util.resetApiState());
    dispatch(metricasApi.util.resetApiState());
    router.push("/login");
  };

  const navItems: TopbarNavItem[] =
    sesion?.rol === "ADMINISTRADOR"
      ? [
          ...RUTAS_ADMIN.map((r) => ({ label: t(r.labelKey), href: r.href })),
          {
            label: t("layout.nav.audit"),
            children: RUTAS_AUDITORIA.map((r) => ({ label: t(r.labelKey), href: r.href })),
          },
          {
            label: t("layout.nav.settings"),
            children: RUTAS_CONFIGURACION.map((r) => ({ label: t(r.labelKey), href: r.href })),
          },
          { label: t(RUTA_METRICAS.labelKey), href: RUTA_METRICAS.href },
        ]
      : [];

  return (
    <Topbar
      navItems={navItems}
      user={sesion ? { primary: sesion.ci ?? "", secondary: nombre || undefined } : null}
      onLogout={handleLogout}
      brandHref={rutaInicio(sesion?.rol)}
    />
  );
}
