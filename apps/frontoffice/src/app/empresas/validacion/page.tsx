import type { Metadata } from "next";
import { Title } from "@mantine/core";
import { I18nText } from "../../../components/I18nText";
import { ValidacionPermiso } from "../../../components/publico/ValidacionPermiso";

export const metadata: Metadata = {
  title: "Validación de empresas - carga.uy Frontoffice",
};

/** Validación pública del permiso de una empresa (no requiere sesión). */
export default function CompaniesValidationPage() {
  return (
    <>
      <Title order={1}>
        <I18nText k="layout.pages.companiesValidation.title" />
      </Title>
      <ValidacionPermiso />
    </>
  );
}
