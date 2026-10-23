"use client";

import { useRouter } from "next/navigation";
import { Topbar, type TopbarNavItem } from "@cargauy/layout";
import { t } from "../../i18n";
import { authApi, useLogoutMutation } from "../../features/auth/authApi";
import { cerrarSesion, selectSesion } from "../../features/auth/authSlice";
import { empresasApi } from "../../features/empresas/empresasApi";
import { guiasApi } from "../../features/guias/guiasApi";
import { perfilApi } from "../../features/perfil/perfilApi";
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
    dispatch(guiasApi.util.resetApiState());
    dispatch(empresasApi.util.resetApiState());
    // el perfil es del usuario que se fue: no puede quedar para el próximo
    dispatch(perfilApi.util.resetApiState());
    router.push("/login");
  };

  const esFuncionario = sesion?.rol === "FUNCIONARIO";
  const esEncargado = sesion?.rol === "ENCARGADO_EMPRESA";

  const navItems: TopbarNavItem[] = [
    {
      label: t("layout.nav.companies"),
      children: [
        { label: t("layout.nav.validation"), href: "/empresas/validacion" },
        ...(esFuncionario
          ? [{ label: t("layout.nav.companies"), href: "/empresas/gestion" }]
          : []),
      ],
    },
    ...(esFuncionario
      ? [
          {
            label: t("layout.nav.infractions"),
            children: [
              { label: t("layout.nav.infractions"), href: "/funcionario/infracciones" },
              { label: t("layout.nav.recurringInfractions"), href: "/funcionario/infracciones/recurrentes" },
            ],
          },
          { label: t("layout.nav.guides"), href: "/funcionario/guias" },
        ]
      : []),
    ...(esEncargado
      ? [
          { label: t("layout.nav.guides"), href: "/guias" },
          { label: t("layout.nav.vehicles"), href: "/vehiculos" },
          {
            label: t("layout.nav.employees"),
            children: [
              { label: t("layout.nav.drivers"), href: "/choferes" },
              { label: t("layout.nav.managers"), href: "/encargados" },
            ],
          },
          { label: t("layout.nav.infractions"), href: "/infracciones" },
        ]
      : []),
  ];

  return (
    <Topbar
      navItems={navItems}
      user={sesion ? { primary: sesion.ci ?? "", secondary: nombre || undefined } : null}
      onLogout={handleLogout}
      brandHref="/"
      loginHref="/login"
    />
  );
}
