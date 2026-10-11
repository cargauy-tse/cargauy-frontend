"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ActionIcon, Box, Container, Group, Menu, Text, UnstyledButton } from "@mantine/core";
import { IconLogout, IconUser, IconUserCircle } from "@tabler/icons-react";
import { I18nText } from "../I18nText";
import { t } from "../../i18n";
import { RUTAS_ADMIN, rutaInicio } from "../../features/auth/types";
import { cerrarSesion, selectSesion } from "../../features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "../../lib/hooks";
import classes from "./Header.module.css";

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const sesion = useAppSelector(selectSesion);
  const nombre = [sesion?.nombre, sesion?.apellido].filter(Boolean).join(" ");

  const handleLogout = () => {
    dispatch(cerrarSesion());
    router.push("/login");
  };

  return (
    <Box component="header" className={classes.header}>
      <a href="#main-content" className={classes.skipLink}>
        <I18nText k="layout.header.skipToContent" />
      </a>
      <Container size="xl" h="100%">
        <Group justify="space-between" h="100%" wrap="nowrap">
          <Link href={rutaInicio(sesion?.rol)} className={classes.brand}>
            <I18nText k="layout.header.brand" />
          </Link>

          <Group gap="xs" h="100%" wrap="nowrap">
            {sesion?.rol === "ADMINISTRADOR" && (
              <Box component="nav" aria-label={t("layout.header.nav")} className={classes.nav}>
                {RUTAS_ADMIN.map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    className={classes.navItem}
                    aria-current={pathname.startsWith(r.href) ? "page" : undefined}
                    data-active={pathname.startsWith(r.href) || undefined}
                  >
                    {t(r.labelKey)}
                  </Link>
                ))}
              </Box>
            )}

            {sesion ? (
              <Menu position="bottom-end" width={220} withinPortal>
                <Menu.Target>
                  <UnstyledButton
                    c="white"
                    aria-label={t("layout.header.userMenu")}
                    className={classes.userButton}
                  >
                    <Group gap="xs" wrap="nowrap" px="xs">
                      <Box visibleFrom="xs" ta="right" lh={1.2}>
                        <Text size="sm" fw={600} c="white">{sesion.ci}</Text>
                        {nombre && <Text size="xs" c="white">{nombre}</Text>}
                      </Box>
                      <IconUser size={24} />
                    </Group>
                  </UnstyledButton>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item component={Link} href="/perfil" leftSection={<IconUserCircle size={16} />}>
                    {t("layout.header.profile")}
                  </Menu.Item>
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
