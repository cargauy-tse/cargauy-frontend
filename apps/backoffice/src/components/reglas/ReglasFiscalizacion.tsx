"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Group,
  NumberInput,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import {
  IconAlertTriangle,
  IconCalendarTime,
  IconCheck,
  IconRepeat,
  IconScale,
  type Icon,
} from "@tabler/icons-react";
import {
  useModificarConfiguracionFiscalizacionMutation,
  useObtenerConfiguracionFiscalizacionQuery,
} from "../../features/configuracion/configuracionApi";
import {
  LIMITES_CONFIGURACION,
  type CampoConfiguracion,
  type ConfiguracionFiscalizacion,
} from "../../features/configuracion/types";
import type { ErrorApi } from "../../features/auth/types";
import { t } from "../../i18n";
import classes from "./ReglasFiscalizacion.module.css";

type Seccion = {
  key: "tolerances" | "periods" | "recurrence";
  icon: Icon;
  campos: CampoConfiguracion[];
};

const SECCIONES: Seccion[] = [
  {
    key: "tolerances",
    icon: IconScale,
    campos: [
      "toleranciaExcesoCarga",
      "toleranciaDesvioRutaMetros",
      "toleranciaDiferenciaPesoBalanzas",
    ],
  },
  {
    key: "periods",
    icon: IconCalendarTime,
    campos: ["periodoDescargoHoras", "periodoMaximoViajeHoras"],
  },
  {
    key: "recurrence",
    icon: IconRepeat,
    campos: ["cantidadInfraccionesRecurrentes", "periodoInfraccionRecurrenteDias"],
  },
];

const CAMPOS = SECCIONES.flatMap((s) => s.campos);

function mensajeDeError(error: unknown): string {
  const data = (error as { data?: Partial<ErrorApi> } | undefined)?.data;
  const detalles = data?.detalles?.length ? ` ${data.detalles.join(". ")}` : "";
  return data?.mensaje ? `${data.mensaje}${detalles}` : t("reglas.errorGeneric");
}

function rango(campo: CampoConfiguracion, plantilla: string): string {
  const { min, max } = LIMITES_CONFIGURACION[campo];
  return plantilla.replace("{min}", String(min)).replace("{max}", String(max));
}

function validarCampo(campo: CampoConfiguracion, valor: number | string) {
  if (valor === "" || typeof valor !== "number" || Number.isNaN(valor)) {
    return t("reglas.required");
  }
  const { min, max } = LIMITES_CONFIGURACION[campo];
  return valor < min || valor > max ? rango(campo, t("reglas.outOfRange")) : null;
}

function Cargando() {
  return (
    <Stack gap="lg" aria-busy="true" aria-label={t("reglas.loading")}>
      {SECCIONES.map((s) => (
        <Skeleton key={s.key} height={220} radius="md" />
      ))}
    </Stack>
  );
}

export function ReglasFiscalizacion() {
  const { data, isLoading, isError, error, refetch } =
    useObtenerConfiguracionFiscalizacionQuery();
  const [guardar, { isLoading: guardando, error: errorGuardado }] =
    useModificarConfiguracionFiscalizacionMutation();
  const [guardadoOk, setGuardadoOk] = useState(false);

  const form = useForm<Record<CampoConfiguracion, number | string>>({
    mode: "controlled",
    initialValues: {
      toleranciaExcesoCarga: "",
      toleranciaDesvioRutaMetros: "",
      toleranciaDiferenciaPesoBalanzas: "",
      periodoDescargoHoras: "",
      periodoMaximoViajeHoras: "",
      cantidadInfraccionesRecurrentes: "",
      periodoInfraccionRecurrenteDias: "",
    },
    validate: Object.fromEntries(
      CAMPOS.map((c) => [c, (v: number | string) => validarCampo(c, v)]),
    ),
  });

  useEffect(() => {
    if (data) {
      form.setValues(data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const alEnviar = form.onSubmit(async (values) => {
    setGuardadoOk(false);
    const res = await guardar(values as ConfiguracionFiscalizacion);
    if (!("error" in res)) setGuardadoOk(true);
  });

  if (isLoading) return <Cargando />;

  if (isError || !data) {
    return (
      <Alert
        color="red"
        icon={<IconAlertTriangle />}
        title={t("reglas.loadErrorTitle")}
        role="alert"
      >
        <Stack gap="sm" align="flex-start">
          <Text size="sm">{mensajeDeError(error)}</Text>
          <Button variant="light" color="red" onClick={() => refetch()}>
            {t("reglas.retry")}
          </Button>
        </Stack>
      </Alert>
    );
  }

  return (
    <form onSubmit={alEnviar} noValidate>
      <Stack gap="lg">
        {SECCIONES.map(({ key, icon: SectionIcon, campos }) => (
          <Paper key={key} withBorder p="xl" radius="md" className={classes.card}>
            <Group gap="md" mb="lg" wrap="nowrap" align="center">
              <Box className={classes.sectionIcon} aria-hidden>
                <SectionIcon size={24} />
              </Box>
              <Box>
                <Title order={2} size="h4">
                  {t(`reglas.sections.${key}.title`)}
                </Title>
                <Text size="sm" c="dimmed">
                  {t(`reglas.sections.${key}.description`)}
                </Text>
              </Box>
            </Group>

            <SimpleGrid cols={{ base: 1, md: campos.length === 2 ? 2 : 3 }} spacing="md">
              {campos.map((campo) => {
                const { min, max, decimales } = LIMITES_CONFIGURACION[campo];
                return (
                  <Box key={campo} className={classes.field}>
                    <NumberInput
                      size="md"
                      classNames={{ root: classes.inputRoot, description: classes.inputDescription }}
                      label={t(`reglas.fields.${campo}.label`)}
                      description={t(`reglas.fields.${campo}.description`)}
                      min={min}
                      max={max}
                      decimalScale={decimales}
                      allowNegative={false}
                      allowDecimal={decimales > 0}
                      hideControls={false}
                      thousandSeparator="."
                      decimalSeparator=","
                      rightSection={
                        <span className={classes.unit}>{t(`reglas.fields.${campo}.unit`)}</span>
                      }
                      rightSectionWidth={decimales > 0 || campo.endsWith("Metros") ? 72 : 104}
                      rightSectionPointerEvents="none"
                      {...form.getInputProps(campo)}
                    />
                  </Box>
                );
              })}
            </SimpleGrid>
          </Paper>
        ))}

        {guardadoOk && (
          <Alert
            color="green"
            icon={<IconCheck />}
            title={t("reglas.saveSuccessTitle")}
            withCloseButton
            onClose={() => setGuardadoOk(false)}
          >
            {t("reglas.saveSuccess")}
          </Alert>
        )}
        {errorGuardado && (
          <Alert
            color="red"
            icon={<IconAlertTriangle />}
            title={t("reglas.saveErrorTitle")}
            role="alert"
          >
            {mensajeDeError(errorGuardado)}
          </Alert>
        )}
      </Stack>

      <Group justify="flex-end" mt="xl">
        <Button type="submit" size="md" loading={guardando}>
          {t("reglas.save")}
        </Button>
      </Group>
    </form>
  );
}
