"use client";

import Link from "next/link";
import {
  ActionIcon,
  Box,
  Container,
  Group,
  Menu,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { IconChevronDown, IconUser } from "@tabler/icons-react";
import { I18nText } from "../I18nText";
import { t } from "../../i18n";
import classes from "./Header.module.css";

export function Header() {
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
                radius={0}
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
                </Menu.Dropdown>
              </Menu>
            </nav>

            <ActionIcon
              variant="transparent"
              size="lg"
              c="white"
              aria-label={t("layout.header.login")}
              className={classes.userButton}
            >
              <IconUser size={24} />
            </ActionIcon>
          </Group>
        </Group>
      </Container>
    </Box>
  );
}
