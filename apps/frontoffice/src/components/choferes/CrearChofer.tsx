"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Stack, TextInput, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconArrowLeft, IconDeviceFloppy, IconX } from "@tabler/icons-react";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useCrearChoferMutation } from "../../features/choferes/choferesApi";
import { normalizarError, type ErrorNormalizado } from "../../lib/errores";
import { t, type I18nKey } from "../../i18n";
import { es } from "../../i18n/es";
import classes from "./CrearChofer.module.css";

const normalizarCi = (ci: string) => ci.replace(/\D/g, "");

function claveDeError(error: ErrorNormalizado): I18nKey {
  if (error.estado === null) return "choferes.alta.errors.SIN_CONEXION";
  const codigo = error.codigo?.toUpperCase();
  if (codigo && codigo in es.choferes.alta.errors) {
    return `choferes.alta.errors.${codigo}` as I18nKey;
  }
  if (error.estado === 403) return "choferes.alta.errors.OPERACION_NO_PERMITIDA";
  return "choferes.alta.errors.DESCONOCIDO";
}

export function CrearChofer() {
  const { bfcacheId } = useRouter();
  return <FormularioCrearChofer key={bfcacheId} />;
}

function FormularioCrearChofer() {
  const router = useRouter();
  const { empresa } = useEmpresaActiva();
  const [crear, { isLoading: guardando, error, reset }] = useCrearChoferMutation();

  const form = useForm({
    initialValues: { ci: "" },
    validate: {
      ci: (v) => {
        if (!v.trim()) return t("choferes.alta.required");
        const digitos = normalizarCi(v).length;
        return digitos >= 6 && digitos <= 8 ? null : t("choferes.alta.ciInvalid");
      },
    },
    onValuesChange: () => {
      if (error) reset();
    },
  });

  const errorApi = normalizarError(error);

  return (
    <Stack gap="md" mt="md">
      <Link href="/choferes" className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("choferes.alta.back")}
        </span>
      </Link>

      <form
        className={classes.card}
        noValidate
        onSubmit={form.onSubmit(async (v) => {
          if (!empresa) return;
          const res = await crear({ ci: normalizarCi(v.ci), empresaId: empresa.id });
          if (!("error" in res)) router.push("/choferes");
        })}
      >
        <header className={classes.header}>
          <Title order={2} size="h2" className={classes.titulo}>
            {t("choferes.alta.title")}
          </Title>
          <p className={classes.subtitulo}>{t("choferes.alta.subtitle")}</p>
        </header>

        <section className={classes.section} aria-labelledby="datos-chofer">
          <h2 id="datos-chofer" className={classes.sectionTitle}>
            {t("choferes.alta.section")}
          </h2>
          <Stack gap="lg">
            {errorApi && (
              <Alert color="red" title={t("choferes.alta.errorTitle")} role="alert">
                {t(claveDeError(errorApi))}
              </Alert>
            )}
            {!empresa && (
              <Alert color="yellow" role="alert">
                {t("choferes.alta.noCompany")}
              </Alert>
            )}
            <Stack gap="md">
              <TextInput
                label={t("choferes.alta.ci")}
                withAsterisk
                inputMode="numeric"
                autoComplete="off"
                {...form.getInputProps("ci")}
              />
            </Stack>
          </Stack>
        </section>

        <footer className={classes.footer}>
          <Button component={Link} href="/choferes" variant="default" leftSection={<IconX size={16} />}>
            {t("choferes.alta.cancel")}
          </Button>
          <Button type="submit" loading={guardando} disabled={!empresa} leftSection={<IconDeviceFloppy size={16} />}>
            {t("choferes.alta.save")}
          </Button>
        </footer>
      </form>
    </Stack>
  );
}
