"use client";

import Link from "next/link";
import { ActionIcon, Box, Container, Group } from "@mantine/core";
import { IconUser } from "@tabler/icons-react";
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
      </Container>
    </Box>
  );
}
