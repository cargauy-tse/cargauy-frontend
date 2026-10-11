"use client";

import Link from "next/link";
import { Button, Stack, Text } from "@mantine/core";
import { t } from "../../i18n";
import { ROLES_LOGIN } from "../../features/auth/types";

export function RolOptions() {
  return (
    <Stack gap="lg">
      <Text ta="center" fw={600}>{t("login.loginWith")}</Text>
      {ROLES_LOGIN.map((r) => (
        <Button key={r.slug} component={Link} href={`/login/${r.slug}`} size="lg">
          {t(r.optionKey)}
        </Button>
      ))}
    </Stack>
  );
}
