"use client";

import Link from "next/link";
import { Badge, Box, Button, Group, Paper, SimpleGrid, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { IconCircleCheck, IconEye, IconPlus } from "@tabler/icons-react";
import type { ChoferDisponible, DetalleGuia, VehiculoDisponible } from "../../features/guias/types";
import { t, type I18nKey } from "../../i18n";
import { formatearFecha, formatearKg } from "./formulario";
import classes from "./AltaGuia.module.css";

type Props = {
  guia: DetalleGuia;
  vehiculo: VehiculoDisponible | null;
  chofer: ChoferDisponible | null;
  onOtra: () => void;
};

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <Box>
      <Text size="xs" fw={700} tt="uppercase" c="dimmed">
        {etiqueta}
      </Text>
      <Text fw={600}>{valor}</Text>
    </Box>
  );
}

export function GuiaIngresada({ guia, vehiculo, chofer, onOtra }: Props) {
  const pendiente = guia.estado === "PENDIENTE";
  const sinAsignar = t("guias.alta.success.none");

  return (
    <Paper withBorder radius="md" p="xl" className={classes.card} role="status">
      <Stack gap="lg">
        <Group gap="md" wrap="nowrap" align="flex-start">
          <ThemeIcon size={48} radius="xl" color={pendiente ? "green" : "yellow"} variant="light">
            <IconCircleCheck size={28} />
          </ThemeIcon>
          <Box>
            <Group gap="sm">
              <Title order={2} size="h3">
                {t("guias.alta.success.title")}
              </Title>
              <Badge color={pendiente ? "green" : "yellow"} variant="light" size="lg">
                {t(`guias.alta.estados.${guia.estado}` as I18nKey)}
              </Badge>
            </Group>
            <Text c="dimmed" mt={4}>
              {pendiente ? t("guias.alta.success.pending") : t("guias.alta.success.incomplete")}
            </Text>
          </Box>
        </Group>

        <SimpleGrid cols={{ base: 1, xs: 2, md: 3 }} spacing="lg" className={classes.summary} p="md">
          <Dato etiqueta={t("guias.alta.fields.fecha.label")} valor={formatearFecha(guia.fecha)} />
          <Dato etiqueta={t("guias.alta.fields.origen.label")} valor={guia.origen} />
          <Dato etiqueta={t("guias.alta.fields.destino.label")} valor={guia.destino} />
          <Dato
            etiqueta={t("guias.alta.fields.rubroCliente.label")}
            valor={t(`guias.alta.rubros.${guia.rubroCliente}` as I18nKey)}
          />
          <Dato
            etiqueta={t("guias.alta.fields.tipoCarga.label")}
            valor={t(`guias.alta.tiposCarga.${guia.tipoCarga}` as I18nKey)}
          />
          <Dato
            etiqueta={t("guias.alta.fields.pesoCarga.label")}
            valor={`${formatearKg(guia.pesoCarga)} kg`}
          />
          <Dato
            etiqueta={t("guias.alta.success.vehicle")}
            valor={vehiculo ? `${vehiculo.matricula} · ${vehiculo.marca} ${vehiculo.modelo}` : sinAsignar}
          />
          <Dato
            etiqueta={t("guias.alta.success.driver")}
            valor={chofer ? `${chofer.apellido}, ${chofer.nombre}` : sinAsignar}
          />
        </SimpleGrid>

        <Group justify="flex-end">
          <Button
            component={Link}
            href={`/guias/${encodeURIComponent(guia.id)}`}
            variant="default"
            size="md"
            leftSection={<IconEye size={18} />}
          >
            {t("guias.alta.success.view")}
          </Button>
          <Button size="md" leftSection={<IconPlus size={18} />} onClick={onOtra}>
            {t("guias.alta.success.another")}
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}
