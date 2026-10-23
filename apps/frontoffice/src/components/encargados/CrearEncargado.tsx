"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Stack, TextInput, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconDeviceFloppy, IconX } from "@tabler/icons-react";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useCrearEncargadoMutation } from "../../features/encargados/encargadosApi";
import { normalizarError, type ErrorNormalizado } from "../../lib/errores";
import { t, type I18nKey } from "../../i18n";
import { es } from "../../i18n/es";
import classes from "../choferes/CrearChofer.module.css";

const normalizarCi = (ci: string) => ci.replace(/\D/g, "");

function claveDeError(error: ErrorNormalizado): I18nKey {
  if (error.estado === null) return "encargados.alta.errors.SIN_CONEXION";
  const codigo = error.codigo?.toUpperCase();
  if (codigo && codigo in es.encargados.alta.errors) {
    return `encargados.alta.errors.${codigo}` as I18nKey;
  }
  if (error.estado === 403) return "encargados.alta.errors.OPERACION_NO_PERMITIDA";
  return "encargados.alta.errors.DESCONOCIDO";
}

export function CrearEncargado() {
  const { bfcacheId } = useRouter();
  return <FormularioCrearEncargado key={bfcacheId} />;
}

function FormularioCrearEncargado() {
  const router = useRouter();
  const { empresa } = useEmpresaActiva();
  const [crear, { isLoading: guardando, error, reset }] = useCrearEncargadoMutation();

  const form = useForm({
    initialValues: { ci: "" },
    validate: {
      ci: (v) => {
        if (!v.trim()) return t("encargados.alta.required");
        const digitos = normalizarCi(v).length;
        return digitos >= 6 && digitos <= 8 ? null : t("encargados.alta.ciInvalid");
      },
    },
    onValuesChange: () => {
      if (error) reset();
    },
  });

  const errorApi = normalizarError(error);

  return (
    <Stack gap="md" mt="md">
      <Text c="dimmed">{t("encargados.alta.subtitle")}</Text>

      <form
        className={classes.card}
        noValidate
        onSubmit={form.onSubmit(async (v) => {
          if (!empresa) return;
          const res = await crear({ ci: normalizarCi(v.ci), empresaId: empresa.id });
          if (!("error" in res)) router.push("/encargados");
        })}
      >
        <section className={classes.section} aria-labelledby="datos-encargado">
          <h2 id="datos-encargado" className={classes.sectionTitle}>
            {t("encargados.alta.section")}
          </h2>
          <Stack gap="lg">
            {errorApi && (
              <Alert color="red" title={t("encargados.alta.errorTitle")} role="alert">
                {t(claveDeError(errorApi))}
              </Alert>
            )}
            {!empresa && (
              <Alert color="yellow" role="alert">
                {t("encargados.alta.noCompany")}
              </Alert>
            )}
            <Stack gap="md">
              <TextInput
                label={t("encargados.alta.ci")}
                withAsterisk
                inputMode="numeric"
                autoComplete="off"
                {...form.getInputProps("ci")}
              />
            </Stack>
          </Stack>
        </section>

        <footer className={classes.footer}>
          <Button component={Link} href="/encargados" variant="default" leftSection={<IconX size={16} />}>
            {t("encargados.alta.cancel")}
          </Button>
          <Button type="submit" loading={guardando} disabled={!empresa} leftSection={<IconDeviceFloppy size={16} />}>
            {t("encargados.alta.save")}
          </Button>
        </footer>
      </form>
    </Stack>
  );
}
