"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  ActionIcon,
  Box,
  Burger,
  Container,
  Drawer,
  Group,
  Menu,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChevronDown, IconLogout, IconUser, IconUserCircle } from "@tabler/icons-react";
import { labels } from "./labels";
import { Logo } from "./Logo";
import classes from "./Topbar.module.css";

export type TopbarNavItem = {
  label: string;
  href?: string;
  children?: { label: string; href: string }[];
};

export type TopbarMenuItem = {
  label: string;
  href: string;
  icon?: ReactNode;
};

export type TopbarUser = {
  primary: string;
  secondary?: string;
};

export type TopbarProps = {
  navItems: TopbarNavItem[];
  user: TopbarUser | null;
  onLogout: () => void | Promise<void>;
  userMenuItems?: TopbarMenuItem[];
  brandHref: string;
  loginHref?: string;
  profileHref?: string;
};

export function Topbar({
  navItems,
  user,
  onLogout,
  userMenuItems = [],
  brandHref,
  loginHref,
  profileHref = "/perfil",
}: TopbarProps) {
  const pathname = usePathname();
  const hrefs = navItems.flatMap((i) => (i.children ? i.children.map((c) => c.href) : i.href ? [i.href] : []));
  const esActivo = (href?: string) =>
    !!href &&
    (pathname === href || pathname.startsWith(`${href}/`)) &&
    !hrefs.some(
      (otro) => otro.length > href.length && (pathname === otro || pathname.startsWith(`${otro}/`)),
    );
  const [menuAbierto, { toggle: alternarMenu, close: cerrarMenu }] = useDisclosure(false);

  return (
    <Box component="header" className={classes.header}>
      <a href="#main-content" className={classes.skipLink}>
        {labels.skipToContent}
      </a>
      <Container size="xl" h="100%">
        <Group justify="space-between" h="100%" wrap="nowrap">
          <Link href={brandHref} className={classes.brand}>
            <Logo tamanio={50} />
          </Link>

          <Group gap="xs" h="100%" wrap="nowrap">
            {navItems.length > 0 && (
              <Box component="nav" aria-label={labels.nav} className={classes.nav} visibleFrom="lg">
                {navItems.map((item) =>
                  item.children ? (
                    <Menu
                      key={item.label}
                      trigger="click"
                      position="bottom-start"
                      offset={0}
                      radius="md"
                      width="target"
                      shadow="md"
                    >
                      <Menu.Target>
                        <UnstyledButton className={classes.navItem}>
                          {item.label}
                          <IconChevronDown size={16} className={classes.chevron} />
                        </UnstyledButton>
                      </Menu.Target>
                      <Menu.Dropdown className={classes.dropdown}>
                        {item.children.map((child) => (
                          <Menu.Item
                            key={child.href}
                            component={Link}
                            href={child.href}
                            className={classes.dropdownItem}
                          >
                            {child.label}
                          </Menu.Item>
                        ))}
                      </Menu.Dropdown>
                    </Menu>
                  ) : (
                    <Link
                      key={item.href}
                      href={item.href ?? "#"}
                      className={classes.navItem}
                      aria-current={esActivo(item.href) ? "page" : undefined}
                      data-active={esActivo(item.href) || undefined}
                    >
                      {item.label}
                    </Link>
                  ),
                )}
              </Box>
            )}

            {user ? (
              <Menu position="bottom-end" width={220} withinPortal>
                <Menu.Target>
                  <UnstyledButton c="white" aria-label={labels.userMenu} className={classes.userButton}>
                    <Group gap="xs" wrap="nowrap" px="xs">
                      <Box visibleFrom="xs" ta="right" lh={1.2}>
                        <Text size="sm" fw={600} c="white">{user.primary}</Text>
                        {user.secondary && <Text size="xs" c="white">{user.secondary}</Text>}
                      </Box>
                      <IconUser size={24} />
                    </Group>
                  </UnstyledButton>
                </Menu.Target>
                <Menu.Dropdown>
                  {userMenuItems.map((item) => (
                    <Menu.Item key={item.href} component={Link} href={item.href} leftSection={item.icon}>
                      {item.label}
                    </Menu.Item>
                  ))}
                  <Menu.Item component={Link} href={profileHref} leftSection={<IconUserCircle size={16} />}>
                    {labels.profile}
                  </Menu.Item>
                  <Menu.Item leftSection={<IconLogout size={16} />} onClick={onLogout}>
                    {labels.logout}
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            ) : (
              loginHref && (
                <ActionIcon
                  component={Link}
                  href={loginHref}
                  variant="transparent"
                  size="lg"
                  c="white"
                  aria-label={labels.login}
                  className={classes.userButton}
                >
                  <IconUser size={24} />
                </ActionIcon>
              )
            )}

            {navItems.length > 0 && (
              <Burger
                hiddenFrom="lg"
                color="white"
                size="sm"
                opened={menuAbierto}
                onClick={alternarMenu}
                aria-label={menuAbierto ? labels.closeMenu : labels.openMenu}
              />
            )}
          </Group>
        </Group>
      </Container>

      <Drawer
        opened={menuAbierto}
        onClose={cerrarMenu}
        position="right"
        size="xs"
        hiddenFrom="lg"
        title={labels.menu}
        classNames={{ content: classes.drawer, header: classes.drawerHeader, close: classes.drawerClose }}
      >
        <Box component="nav" aria-label={labels.nav} className={classes.drawerNav}>
          {navItems.map((item) =>
            item.children ? (
              <div key={item.label} className={classes.drawerGroup}>
                <Text className={classes.drawerGroupLabel}>{item.label}</Text>
                {item.children.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    className={classes.drawerItem}
                    data-active={esActivo(child.href) || undefined}
                    onClick={cerrarMenu}
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            ) : (
              <div key={item.href} className={classes.drawerGroup}>
                <Text className={classes.drawerGroupLabel}>{item.label}</Text>
                <Link
                  href={item.href ?? "#"}
                  className={classes.drawerItem}
                  aria-current={esActivo(item.href) ? "page" : undefined}
                  data-active={esActivo(item.href) || undefined}
                  onClick={cerrarMenu}
                >
                  {item.label}
                </Link>
              </div>
            ),
          )}
        </Box>
      </Drawer>
    </Box>
  );
}
