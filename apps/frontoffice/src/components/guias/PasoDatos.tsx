"use client";

import {
  Autocomplete,
  Box,
  Group,
  NumberInput,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { IconMapPin, IconPackage, type Icon } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { buscarLocalidad, LOCALIDADES } from "../../features/guias/localidades";
import { RUBROS, TIPOS_CARGA } from "../../features/guias/types";
import { t, type I18nKey } from "../../i18n";
import { hoyEnMontevideo, type FormGuia } from "./formulario";
import classes from "./AltaGuia.module.css";

const NOMBRES_LOCALIDADES = LOCALIDADES.map((l) => l.nombre);

function Seccion({ icon: SeccionIcon, titulo, children }: { icon: Icon; titulo: string; children: ReactNode }) {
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

/** Nombre del lugar y sus coordenadas; elegir una localidad conocida las completa. */
function Lugar({ form, campo }: { form: FormGuia; campo: "origen" | "destino" }) {
  const lat = `${campo}Latitud` as const;
  const lng = `${campo}Longitud` as const;

  const alCambiarNombre = (valor: string) => {
    form.setFieldValue(campo, valor);
    const localidad = buscarLocalidad(valor);
    if (localidad) {
      form.setFieldValue(lat, localidad.latitud);
      form.setFieldValue(lng, localidad.longitud);
    }
  };

  return (
    <Box className={classes.field}>
      <Autocomplete
        id={`guia-${campo}`}
        size="md"
        label={t(`guias.alta.fields.${campo}.label` as I18nKey)}
        placeholder={t(`guias.alta.fields.${campo}.placeholder` as I18nKey)}
        data={NOMBRES_LOCALIDADES}
        leftSection={<IconMapPin size={18} />}
        withAsterisk
        {...form.getInputProps(campo)}
        onChange={alCambiarNombre}
      />
      <SimpleGrid cols={2} spacing="sm" mt="sm">
        <NumberInput
          size="sm"
          label={t("guias.alta.fields.latitud")}
          decimalScale={6}
          min={-90}
          max={90}
          hideControls
          {...form.getInputProps(lat)}
        />
        <NumberInput
          size="sm"
          label={t("guias.alta.fields.longitud")}
          decimalScale={6}
          min={-180}
          max={180}
          hideControls
          {...form.getInputProps(lng)}
        />
      </SimpleGrid>
    </Box>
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
            data={RUBROS.map((r) => ({ value: r, label: t(`guias.alta.rubros.${r}`) }))}
            allowDeselect={false}
            withAsterisk
            {...form.getInputProps("rubroCliente")}
          />
          <Select
            id="guia-tipoCarga"
            size="md"
            label={t("guias.alta.fields.tipoCarga.label")}
            placeholder={t("guias.alta.fields.tipoCarga.placeholder")}
            data={TIPOS_CARGA.map((c) => ({ value: c, label: t(`guias.alta.tiposCarga.${c}`) }))}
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
            rightSection={<span className={classes.unit}>{t("guias.alta.fields.pesoCarga.unit")}</span>}
            rightSectionWidth={48}
            rightSectionPointerEvents="none"
            {...form.getInputProps("pesoCarga")}
          />
          <TextInput
            id="guia-fecha"
            size="md"
            type="date"
            label={t("guias.alta.fields.fecha.label")}
            min={hoyEnMontevideo()}
            withAsterisk
            {...form.getInputProps("fecha")}
          />
        </SimpleGrid>
      </Seccion>

      <Seccion icon={IconMapPin} titulo={t("guias.alta.sections.route")}>
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          <Lugar form={form} campo="origen" />
          <Lugar form={form} campo="destino" />
        </SimpleGrid>
        <Text size="sm" c="dimmed" mt="md">
          {t("guias.alta.fields.coordinatesHint")}
        </Text>
      </Seccion>
    </Stack>
  );
}
