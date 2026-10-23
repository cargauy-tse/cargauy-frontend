"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ActionIcon, Box, Button, Container, Group, Indicator, Popover, Select, Text, Tooltip } from "@mantine/core";
import { IconBell, IconBuildings } from "@tabler/icons-react";
import { t } from "../../i18n";
import { seleccionarEmpresa, selectEmpresaRehidratada } from "../../features/empresas/empresaActivaSlice";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useCambiarEmpresa } from "../../features/empresas/useCambiarEmpresa";
import { useInfraccionesNoVistas } from "../../features/infracciones/useInfraccionesNoVistas";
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

  const hayNoVistas = useInfraccionesNoVistas({ skip: !esEncargado }).size > 0;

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
          <Popover position="bottom-end" withArrow shadow="md" width={300}>
            <Popover.Target>
              <ActionIcon
                variant="subtle"
                size="lg"
                className={classes.notificaciones}
                aria-label={t("layout.userMenu.notifications")}
              >
                <Indicator color="red" size={10} offset={3} disabled={!hayNoVistas} aria-label={t("layout.userMenu.unreadIndicator")}>
                  <IconBell size={22} stroke={1.5} />
                </Indicator>
              </ActionIcon>
            </Popover.Target>
            <Popover.Dropdown>
              {hayNoVistas ? (
                <>
                  <Text size="sm" mb="sm">{t("layout.userMenu.pendingInfractions")}</Text>
                  <Button component={Link} href="/infracciones" size="xs" fullWidth>
                    {t("layout.userMenu.viewInfractions")}
                  </Button>
                </>
              ) : (
                <Text size="sm">{t("layout.userMenu.noNotifications")}</Text>
              )}
            </Popover.Dropdown>
          </Popover>
        </Group>
      </Container>
    </Box>
  );
}
