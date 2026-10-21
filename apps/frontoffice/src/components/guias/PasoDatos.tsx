"use client";

import { DateInput } from "@mantine/dates";
import {
  Box,
  Group,
  NumberInput,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Title,
} from "@mantine/core";
import { IconPackage, type Icon, IconCalendar } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { RUBROS, TIPOS_CARGA } from "../../features/guias/types";
import { t } from "../../i18n";
import { hoyEnMontevideo, type FormGuia } from "./formulario";
import classes from "./AltaGuia.module.css";

function Seccion({
  icon: SeccionIcon,
  titulo,
  children,
}: {
  icon: Icon;
  titulo: string;
  children: ReactNode;
}) {
  return (
    <Paper withBorder p="xl" radius="md" className={classes.card}>
      <Group gap="md" mb="lg" wrap="nowrap">
        <Box className={classes.sectionIcon} aria-hidden>
          <SeccionIcon size={24} />
        </Box>
        <Title order={2} size="h4">
          {titulo}
        </Title>
      </Group>
      {children}
    </Paper>
  );
}

export function PasoDatos({ form }: { form: FormGuia }) {
  return (
    <Stack>
      <Seccion icon={IconPackage} titulo={t("guias.alta.sections.load")}>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <Select
            id="guia-rubroCliente"
            size="md"
            label={t("guias.alta.fields.rubroCliente.label")}
            placeholder={t("guias.alta.fields.rubroCliente.placeholder")}
            data={RUBROS.map((r) => ({
              value: r,
              label: t(`guias.alta.rubros.${r}`),
            }))}
            allowDeselect={false}
            withAsterisk
            {...form.getInputProps("rubroCliente")}
          />
          <Select
            id="guia-tipoCarga"
            size="md"
            label={t("guias.alta.fields.tipoCarga.label")}
            placeholder={t("guias.alta.fields.tipoCarga.placeholder")}
            data={TIPOS_CARGA.map((c) => ({
              value: c,
              label: t(`guias.alta.tiposCarga.${c}`),
            }))}
            allowDeselect={false}
            withAsterisk
            {...form.getInputProps("tipoCarga")}
          />
          <NumberInput
            id="guia-pesoCarga"
            size="md"
            label={t("guias.alta.fields.pesoCarga.label")}
            description={t("guias.alta.fields.pesoCarga.description")}
            inputWrapperOrder={["label", "input", "description", "error"]}
            min={0}
            decimalScale={3}
            allowNegative={false}
            thousandSeparator="."
            decimalSeparator=","
            hideControls
            withAsterisk
            rightSection={
              <span className={classes.unit}>
                {t("guias.alta.fields.pesoCarga.unit")}
              </span>
            }
            rightSectionWidth={48}
            rightSectionPointerEvents="none"
            {...form.getInputProps("pesoCarga")}
          />
          <DateInput
            rightSection={<IconCalendar size={18} />}
            id="guia-fecha"
            size="md"
            valueFormat="DD/MM/YYYY"
            label={t("guias.alta.fields.fecha.label")}
            minDate={hoyEnMontevideo()}
            withAsterisk
            {...form.getInputProps("fecha")}
          />
        </SimpleGrid>
      </Seccion>
    </Stack>
  );
}
