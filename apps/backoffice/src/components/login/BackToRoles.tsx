"use client";

import Link from "next/link";
import { ActionIcon } from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";
import { t } from "../../i18n";
import classes from "./BackToRoles.module.css";

export function BackToRoles() {
  return (
    <ActionIcon
      component={Link}
      href="/login"
      variant="transparent"
      color="primary"
      size="xl"
      pos="absolute"
      left={0}
      top="50%"
      className={classes.root}
      aria-label={t("login.backToRoles")}
      title={t("login.backToRoles")}
    >
      <IconArrowLeft size={30} />
    </ActionIcon>
  );
}
