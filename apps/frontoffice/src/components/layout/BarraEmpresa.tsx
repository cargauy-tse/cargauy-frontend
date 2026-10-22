"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ActionIcon, Box, Container, Group, Select, Tooltip } from "@mantine/core";
import { IconBell, IconBuildings } from "@tabler/icons-react";
import { t } from "../../i18n";
import { seleccionarEmpresa, selectEmpresaRehidratada } from "../../features/empresas/empresaActivaSlice";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useCambiarEmpresa } from "../../features/empresas/useCambiarEmpresa";
import { selectSesion } from "../../features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "../../lib/hooks";
import classes from "./BarraEmpresa.module.css";

export function BarraEmpresa() {
  const dispatch = useAppDispatch();
  const esEncargado = useAppSelector(selectSesion)?.rol === "ENCARGADO_EMPRESA";
  const rehidratada = useAppSelector(selectEmpresaRehidratada);
  const { activas, empresa } = useEmpresaActiva({ skip: !esEncargado });
  const cambiarEmpresa = useCambiarEmpresa();

  useEffect(() => {
    if (rehidratada && !empresa && activas.length > 0) dispatch(seleccionarEmpresa(activas[0].id));
  }, [rehidratada, empresa, activas, dispatch]);

  if (!esEncargado || activas.length === 0) return null;

  return (
    <Box component="div" className={classes.barra}>
      <Container size="xl">
        <Group justify="flex-end" wrap="nowrap">
          <Select
            size="sm"
            aria-label={t("layout.activeCompany.label")}
            data={activas.map((e) => ({ value: e.id, label: e.nombre }))}
            value={empresa?.id ?? null}
            onChange={(id) => id !== empresa?.id && void cambiarEmpresa(id)}
            allowDeselect={false}
            comboboxProps={{ withinPortal: true }}
            w={{ base: "100%", sm: 240 }}
          />
          <Tooltip label={t("layout.activeCompany.detail")}>
            <ActionIcon
              component={Link}
              href="/empresa/gestion"
              variant="subtle"
              size="lg"
              className={classes.notificaciones}
              aria-label={t("layout.activeCompany.detail")}
            >
              <IconBuildings size={22} stroke={1.5} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label={t("layout.userMenu.notifications")}>
            <ActionIcon
              component={Link}
              href="/notificaciones"
              variant="subtle"
              size="lg"
              className={classes.notificaciones}
              aria-label={t("layout.userMenu.notifications")}
            >
              <IconBell size={22} stroke={1.5} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Container>
    </Box>
  );
}
