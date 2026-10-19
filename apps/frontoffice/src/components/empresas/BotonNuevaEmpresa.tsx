"use client";

import Link from "next/link";
import { Button } from "@mantine/core";
import { t } from "../../i18n";

export function BotonNuevaEmpresa() {
  return (
    <Button component={Link} href="/empresas/alta" mt="md" w="fit-content">
      {t("layout.nav.newCompany")}
    </Button>
  );
}
