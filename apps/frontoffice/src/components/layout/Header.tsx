"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ActionIcon,
  Box,
  Container,
  Group,
  Menu,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { IconChevronDown, IconLogout, IconUser } from "@tabler/icons-react";
import { I18nText } from "../I18nText";
import { t, type I18nKey } from "../../i18n";
import { authApi, useLogoutMutation } from "../../features/auth/authApi";
import { cerrarSesion, selectSesion } from "../../features/auth/authSlice";
import { empresasApi } from "../../features/empresas/empresasApi";
import { guiasApi } from "../../features/guias/guiasApi";
import { useAppDispatch, useAppSelector } from "../../lib/hooks";
import classes from "./Header.module.css";

export function Header() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const sesion = useAppSelector(selectSesion);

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
    router.push("/login");
  };

  return (
    <Box component="header" className={classes.header}>
      <a href="#main-content" className={classes.skipLink}>
        <I18nText k="layout.header.skipToContent" />
      </a>
      <Container size="xl" h="100%">
        <Group justify="space-between" h="100%" wrap="nowrap">
          <Link href="/" className={classes.brand}>
            <I18nText k="layout.header.brand" />
          </Link>

          <Group gap="xs" h="100%" wrap="nowrap">
            <nav aria-label={t("layout.nav.companies")} className={classes.nav}>
              <Menu
                trigger="click"
                position="bottom-start"
                offset={0}
                radius="md"
                width="target"
                shadow="md"
              >
                <Menu.Target>
                  <UnstyledButton className={classes.navItem}>
                    <Text component="span" fw={600} fz="sm">
                      <I18nText k="layout.nav.companies" />
                    </Text>
                    <IconChevronDown size={16} className={classes.chevron} />
                  </UnstyledButton>
                </Menu.Target>
                <Menu.Dropdown className={classes.dropdown}>
                  <Menu.Item
                    component={Link}
                    href="/empresas/validacion"
                    className={classes.dropdownItem}
                  >
                    <I18nText k="layout.nav.validation" />
                  </Menu.Item>
                  {sesion?.rol === "FUNCIONARIO" && (
                    <Menu.Item
                      component={Link}
                      href="/empresas/alta"
                      className={classes.dropdownItem}
                    >
                      <I18nText k="layout.nav.newCompany" />
                    </Menu.Item>
                  )}
                </Menu.Dropdown>
              </Menu>

              {sesion?.rol === "ENCARGADO_EMPRESA" && (
                <Menu
                  trigger="click"
                  position="bottom-start"
                  offset={0}
                  radius="md"
                  width="target"
                  shadow="md"
                >
                  <Menu.Target>
                    <UnstyledButton className={classes.navItem}>
                      <Text component="span" fw={600} fz="sm">
                        <I18nText k="layout.nav.guides" />
                      </Text>
                      <IconChevronDown size={16} className={classes.chevron} />
                    </UnstyledButton>
                  </Menu.Target>
                  <Menu.Dropdown className={classes.dropdown}>
                    <Menu.Item
                      component={Link}
                      href="/guias/nueva"
                      className={classes.dropdownItem}
                    >
                      <I18nText k="layout.nav.newGuide" />
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              )}
            </nav>

            {sesion ? (
              <Menu position="bottom-end" width={220} withinPortal>
                <Menu.Target>
                  <UnstyledButton
                    c="white"
                    aria-label={t("layout.header.userMenu")}
                    className={classes.userButton}
                  >
                    <Group gap="xs" wrap="nowrap" px="xs">
                      <Text visibleFrom="xs" size="sm" fw={600} c="white">
                        {t(`login.roleNames.${sesion.rol}` as I18nKey)}
                      </Text>
                      <IconUser size={24} />
                    </Group>
                  </UnstyledButton>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item leftSection={<IconLogout size={16} />} onClick={handleLogout}>
                    {t("layout.header.logout")}
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            ) : (
              <ActionIcon
                component={Link}
                href="/login"
                variant="transparent"
                size="lg"
                c="white"
                aria-label={t("layout.header.login")}
                className={classes.userButton}
              >
                <IconUser size={24} />
              </ActionIcon>
            )}
          </Group>
        </Group>
      </Container>
    </Box>
  );
}
