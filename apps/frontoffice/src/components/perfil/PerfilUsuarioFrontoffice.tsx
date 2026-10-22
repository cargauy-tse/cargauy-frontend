"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Alert, Badge, Button, Group, Skeleton, Stack, Text } from "@mantine/core";
import { IconBuildings } from "@tabler/icons-react";
import { PerfilUsuario, SeccionPerfil } from "@cargauy/perfil-usuario";
import { selectCargandoSesion, selectSesion } from "../../features/auth/authSlice";
import { seleccionarEmpresa } from "../../features/empresas/empresaActivaSlice";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useObtenerPerfilQuery } from "../../features/perfil/perfilApi";
import { useAppDispatch, useAppSelector } from "../../lib/hooks";
import { t } from "../../i18n";
import classes from "./PerfilUsuarioFrontoffice.module.css";

export function PerfilUsuarioFrontoffice() {
  const router = useRouter();
  const sesion = useAppSelector(selectSesion);
  const cargando = useAppSelector(selectCargandoSesion);
  const perfil = useObtenerPerfilQuery(undefined, { skip: !sesion });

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
    >
      {sesion.rol === "ENCARGADO_EMPRESA" && <EmpresasACargo />}
    </PerfilUsuario>
  );
}

/** Las empresas del encargado (GET /empresas/mias), con la activa marcada. */
function EmpresasACargo() {
  const dispatch = useAppDispatch();
  const { consulta, empresa: activa } = useEmpresaActiva();
  // activas primero; dentro de cada grupo, por nombre
  const empresas = [...(consulta.data ?? [])].sort(
    (a, b) => Number(!!a.fechaBaja) - Number(!!b.fechaBaja) || a.nombre.localeCompare(b.nombre, "es"),
  );

  return (
    <SeccionPerfil id="perfil-empresas" titulo={t("perfil.companies.title")}>
      {consulta.isLoading && <Skeleton height={64} radius="md" />}
      {consulta.isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {t("perfil.companies.error")}
        </Alert>
      )}
      {consulta.isSuccess && empresas.length === 0 && (
        <Text size="sm" c="dimmed">
          {t("perfil.companies.empty")}
        </Text>
      )}
      {empresas.length > 0 && (
        <Stack component="ul" gap="xs" className={classes.lista}>
          {empresas.map((e) => {
            const esActiva = e.id === activa?.id;
            const deBaja = !!e.fechaBaja;
            return (
              <li key={e.id} className={classes.empresa} data-activa={esActiva || undefined}>
                <Group gap="sm" wrap="nowrap" className={classes.empresaInfo}>
                  <IconBuildings size={20} stroke={1.5} className={classes.icono} />
                  <div className={classes.texto}>
                    <Text fw={600} className={classes.nombre}>
                      {e.nombre}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {t("perfil.companies.number", { numero: e.numero })}
                    </Text>
                  </div>
                </Group>
                {esActiva && (
                  <Badge variant="light" color="green" radius="sm">
                    {t("perfil.companies.active")}
                  </Badge>
                )}
                {deBaja && (
                  <Badge variant="light" color="red" radius="sm">
                    {t("perfil.companies.deactivated")}
                  </Badge>
                )}
                {!esActiva && !deBaja && (
                  <Button size="xs" variant="subtle" className={classes.seleccionar} onClick={() => dispatch(seleccionarEmpresa(e.id))}>
                    {t("perfil.companies.select")}
                  </Button>
                )}
              </li>
            );
          })}
        </Stack>
      )}
    </SeccionPerfil>
  );
}
