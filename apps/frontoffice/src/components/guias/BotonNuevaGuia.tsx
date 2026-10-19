"use client";

import Link from "next/link";
import { Button } from "@mantine/core";
import { t } from "../../i18n";

export function BotonNuevaGuia() {
  return (
    <Button component={Link} href="/guias/nueva" mt="md" w="fit-content">
      {t("layout.nav.newGuide")}
    </Button>
  );
}
