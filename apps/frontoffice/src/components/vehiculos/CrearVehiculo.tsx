"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Stack, TextInput, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconArrowLeft, IconDeviceFloppy, IconX } from "@tabler/icons-react";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useCrearVehiculoMutation } from "../../features/vehiculos/vehiculosApi";
import { normalizarError, type ErrorNormalizado } from "../../lib/errores";
import { t, type I18nKey } from "../../i18n";
import { es } from "../../i18n/es";
import classes from "./CrearVehiculo.module.css";

const LARGO_MAXIMO = 255;

type Valores = {
  matricula: string;
  marca: string;
  modelo: string;
  peso: string;
  capacidad: string;
};

function aNumero(v: string): number | null {
  const n = Number(v.trim().replace(",", "."));
  return v.trim() && Number.isFinite(n) ? n : null;
}

function numeroPositivo(clave: "weight" | "capacity") {
  return (v: string) => {
    if (!v.trim()) return t(`vehiculos.create.required.${clave === "weight" ? "weight" : "capacity"}`);
    const n = aNumero(v);
    return n !== null && n > 0 && /^\d{1,9}([.,]\d{1,3})?$/.test(v.trim())
      ? null
      : t("vehiculos.create.numberInvalid");
  };
}

function requerido(clave: "plate" | "brand" | "model") {
  return (v: string) => {
    if (!v.trim()) return t(`vehiculos.create.required.${clave}`);
    return v.trim().length > LARGO_MAXIMO ? t("vehiculos.create.tooLong") : null;
  };
}

function claveDeError(error: ErrorNormalizado): I18nKey {
  if (error.estado === null) return "vehiculos.create.errors.SIN_CONEXION";
  const codigo = error.codigo?.toUpperCase();
  if (codigo && codigo in es.vehiculos.create.errors) {
    return `vehiculos.create.errors.${codigo}` as I18nKey;
  }
  if (error.estado === 403) return "vehiculos.create.errors.OPERACION_NO_PERMITIDA";
  return "vehiculos.create.errors.DESCONOCIDO";
}

export function CrearVehiculo() {
  const { bfcacheId } = useRouter();
  return <FormularioCrearVehiculo key={bfcacheId} />;
}

function FormularioCrearVehiculo() {
  const router = useRouter();
  const { empresa } = useEmpresaActiva();
  const [crear, { isLoading: guardando, error, reset }] = useCrearVehiculoMutation();

  const form = useForm<Valores>({
    initialValues: { matricula: "", marca: "", modelo: "", peso: "", capacidad: "" },
    validate: {
      matricula: requerido("plate"),
      marca: requerido("brand"),
      modelo: requerido("model"),
      peso: numeroPositivo("weight"),
      capacidad: numeroPositivo("capacity"),
    },
    onValuesChange: () => {
      if (error) reset();
    },
  });

  const errorApi = normalizarError(error);
  const mensajeError = errorApi ? t(claveDeError(errorApi)) : null;

  return (
    <Stack gap="md" mt="md">
      <Link href="/vehiculos" className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("vehiculos.detail.back")}
        </span>
      </Link>

      <form
        className={classes.card}
        noValidate
        onSubmit={form.onSubmit(async (v) => {
          if (!empresa) return;
          const res = await crear({
            matricula: v.matricula.trim(),
            marca: v.marca.trim(),
            modelo: v.modelo.trim(),
            peso: aNumero(v.peso) as number,
            capacidad: aNumero(v.capacidad) as number,
            empresaId: empresa.id,
          });
          if ("data" in res && res.data) router.push(`/vehiculos/${encodeURIComponent(res.data.id)}`);
        })}
      >
        <header className={classes.header}>
          <Title order={1} size="h2" className={classes.titulo}>
            {t("vehiculos.create.title")}
          </Title>
          <p className={classes.subtitulo}>{t("vehiculos.create.subtitle")}</p>
        </header>

        <section className={classes.section} aria-labelledby="datos-vehiculo">
          <h2 id="datos-vehiculo" className={classes.sectionTitle}>
            {t("vehiculos.create.vehicleSection")}
          </h2>
          <Stack gap="lg">
            {(mensajeError || !empresa) && (
              <Alert color="red" title={t("vehiculos.create.errorTitle")} role="alert">
                {mensajeError ?? t("vehiculos.create.noCompany")}
              </Alert>
            )}
            <div className={classes.grid}>
              <TextInput
                label={t("vehiculos.create.plate")}
                withAsterisk
                autoComplete="off"
                maxLength={LARGO_MAXIMO}
                {...form.getInputProps("matricula")}
              />
              <TextInput
                label={t("vehiculos.create.brand")}
                withAsterisk
                autoComplete="off"
                maxLength={LARGO_MAXIMO}
                {...form.getInputProps("marca")}
              />
              <TextInput
                label={t("vehiculos.create.model")}
                withAsterisk
                autoComplete="off"
                maxLength={LARGO_MAXIMO}
                {...form.getInputProps("modelo")}
              />
              <TextInput
                label={t("vehiculos.create.weight")}
                withAsterisk
                inputMode="decimal"
                autoComplete="off"
                {...form.getInputProps("peso")}
              />
              <TextInput
                label={t("vehiculos.create.capacity")}
                withAsterisk
                inputMode="decimal"
                autoComplete="off"
                {...form.getInputProps("capacidad")}
              />
            </div>
          </Stack>
        </section>

        <footer className={classes.footer}>
          <Button component={Link} href="/vehiculos" variant="default" leftSection={<IconX size={16} />}>
            {t("vehiculos.create.cancel")}
          </Button>
          <Button type="submit" loading={guardando} disabled={!empresa} leftSection={<IconDeviceFloppy size={16} />}>
            {t("vehiculos.create.save")}
          </Button>
        </footer>
      </form>
    </Stack>
  );
}
