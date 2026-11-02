"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Group, NumberInput, Paper, Skeleton, Text, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconCheck } from "@tabler/icons-react";
import {
  useModificarConfiguracionNodosMutation,
  useObtenerConfiguracionNodosQuery,
} from "../../features/nodos/nodosApi";
import { mensajeDeError } from "../../features/nodos/formato";
import { LIMITES_INTERVALO } from "../../features/nodos/types";
import { t } from "../../i18n";

const { min, max } = LIMITES_INTERVALO;

export function ConfiguracionChequeo() {
  const { data, isLoading, isError } = useObtenerConfiguracionNodosQuery();
  const [guardar, { isLoading: guardando, error }] = useModificarConfiguracionNodosMutation();
  const [guardadoOk, setGuardadoOk] = useState(false);

  const form = useForm<{ intervalo: number | string }>({
    initialValues: { intervalo: "" },
    validate: {
      intervalo: (v) =>
        typeof v !== "number" || v < min || v > max
          ? t("nodos.settings.outOfRange", { min, max })
          : null,
    },
  });

  useEffect(() => {
    if (data) {
      // Como valor inicial, para que "Guardar" se habilite solo si cambia
      const valores = { intervalo: data.intervaloChequeoSegundos };
      form.setInitialValues(valores);
      form.setValues(valores);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const alEnviar = form.onSubmit(async ({ intervalo }) => {
    setGuardadoOk(false);
    const res = await guardar({ intervaloChequeoSegundos: Number(intervalo) });
    if (!("error" in res)) setGuardadoOk(true);
  });

  return (
    <Paper withBorder p="lg" radius="md">
      <Title order={2} size="h4">
        {t("nodos.settings.title")}
      </Title>
      <Text size="sm" c="dimmed" mb="md">
        {t("nodos.settings.description")}
      </Text>
      {isLoading ? (
        <Skeleton height={60} />
      ) : isError ? (
        <Alert color="red" role="alert">
          {t("nodos.settings.loadError")}
        </Alert>
      ) : (
        <form onSubmit={alEnviar} noValidate>
          <Group align="flex-end" gap="md">
            <NumberInput
              label={t("nodos.settings.interval")}
              min={min}
              max={max}
              allowDecimal={false}
              allowNegative={false}
              rightSection={<Text size="sm" c="dimmed">{t("nodos.settings.unit")}</Text>}
              rightSectionWidth={84}
              rightSectionPointerEvents="none"
              w={240}
              {...form.getInputProps("intervalo")}
              onChange={(v) => {
                setGuardadoOk(false);
                form.setFieldValue("intervalo", v);
              }}
            />
            <Button type="submit" loading={guardando} disabled={!form.isDirty()}>
              {t("nodos.settings.save")}
            </Button>
            {guardadoOk && (
              <Text size="sm" c="green" role="status">
                <IconCheck size={14} /> {t("nodos.settings.saved")}
              </Text>
            )}
          </Group>
          {error && (
            <Alert color="red" role="alert" mt="md">
              {mensajeDeError(error)}
            </Alert>
          )}
        </form>
      )}
    </Paper>
  );
}
