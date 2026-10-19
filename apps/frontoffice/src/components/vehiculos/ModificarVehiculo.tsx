"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Skeleton, Stack, TextInput, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconArrowLeft, IconDeviceFloppy, IconX } from "@tabler/icons-react";
import {
  useModificarVehiculoMutation,
  useObtenerVehiculoQuery,
} from "../../features/vehiculos/vehiculosApi";
import { normalizarError } from "../../lib/errores";
import { t } from "../../i18n";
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
    if (!v.trim()) return t(`vehiculos.create.required.${clave}`);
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

export function ModificarVehiculo({ id }: { id: string }) {
  const router = useRouter();
  const rutaDetalle = `/vehiculos/${encodeURIComponent(id)}`;
  const { data: vehiculo, isLoading, isError, error: errorCarga } = useObtenerVehiculoQuery(id);
  const [modificar, { isLoading: guardando, error: errorGuardado }] = useModificarVehiculoMutation();
  const noEncontrado = isError && "status" in errorCarga && errorCarga.status === 404;

  const form = useForm<Valores>({
    initialValues: { matricula: "", marca: "", modelo: "", peso: "", capacidad: "" },
    validate: {
      matricula: requerido("plate"),
      marca: requerido("brand"),
      modelo: requerido("model"),
      peso: numeroPositivo("weight"),
      capacidad: numeroPositivo("capacity"),
    },
  });

  const { setValues, resetDirty } = form;
  useEffect(() => {
    if (!vehiculo) return;
    const valores = {
      matricula: vehiculo.matricula,
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      peso: String(vehiculo.peso),
      capacidad: String(vehiculo.capacidad),
    };
    setValues(valores);
    resetDirty(valores);
  }, [vehiculo, setValues, resetDirty]);

  const errorApi = normalizarError(errorGuardado);
  const mensajeError = errorApi ? t("vehiculos.modify.errorGeneric") : null;

  return (
    <Stack gap="md" mt="md">
      <Link href={rutaDetalle} className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("vehiculos.modify.cancel")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {noEncontrado ? t("vehiculos.detail.notFound") : t("vehiculos.detail.error")}
        </Alert>
      )}

      {isLoading && <Skeleton height={320} radius="md" />}

      {vehiculo && (
        <form
          className={classes.card}
          noValidate
          onSubmit={form.onSubmit(async (v) => {
            const res = await modificar({
              id,
              matricula: v.matricula.trim(),
              marca: v.marca.trim(),
              modelo: v.modelo.trim(),
              peso: aNumero(v.peso) as number,
              capacidad: aNumero(v.capacidad) as number,
            });
            if (!("error" in res)) router.push(rutaDetalle);
          })}
        >
          <header className={classes.header}>
            <Title order={1} size="h2" className={classes.titulo}>
              {t("vehiculos.modify.title")}
            </Title>
            <p className={classes.subtitulo}>{t("vehiculos.modify.subtitle")}</p>
          </header>

          <section className={classes.section} aria-labelledby="datos-vehiculo">
            <h2 id="datos-vehiculo" className={classes.sectionTitle}>
              {t("vehiculos.create.vehicleSection")}
            </h2>
            <Stack gap="lg">
              {mensajeError && (
                <Alert color="red" title={t("vehiculos.modify.errorTitle")} role="alert">
                  {mensajeError}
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
            <Button component={Link} href={rutaDetalle} variant="default" leftSection={<IconX size={16} />}>
              {t("vehiculos.modify.cancel")}
            </Button>
            <Button type="submit" loading={guardando} leftSection={<IconDeviceFloppy size={16} />}>
              {t("vehiculos.modify.save")}
            </Button>
          </footer>
        </form>
      )}
    </Stack>
  );
}
