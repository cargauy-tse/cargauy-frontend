"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Skeleton, Stack, TextInput, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconDeviceFloppy, IconX } from "@tabler/icons-react";
import {
  useModificarVehiculoMutation,
  useObtenerVehiculoQuery,
} from "../../features/vehiculos/vehiculosApi";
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

/** Campo del formulario al que corresponde un error del backend, si es de un campo puntual. */
const CAMPO_DE_ERROR: Partial<Record<string, keyof Valores>> = {
  MATRICULA_EN_USO: "matricula",
};

/** Traduce el error del backend al texto para el encargado. */
function claveDeError(error: ErrorNormalizado): I18nKey {
  if (error.estado === null) return "vehiculos.modify.errors.SIN_CONEXION";
  const codigo = error.codigo?.toUpperCase();
  if (codigo && codigo in es.vehiculos.modify.errors) {
    return `vehiculos.modify.errors.${codigo}` as I18nKey;
  }
  // el único valor único del vehículo es la matrícula: un 409 sin código conocido es eso
  if (error.estado === 409) return "vehiculos.modify.errors.MATRICULA_EN_USO";
  if (error.estado === 403) return "vehiculos.modify.errors.OPERACION_NO_PERMITIDA";
  return "vehiculos.modify.errorGeneric";
}

export function ModificarVehiculo({ id }: { id: string }) {
  const router = useRouter();
  const rutaDetalle = `/vehiculos/${encodeURIComponent(id)}`;
  const { data: vehiculo, isLoading, isError, error: errorCarga } = useObtenerVehiculoQuery(id);
  const [modificar, { isLoading: guardando, error: errorGuardado, reset }] = useModificarVehiculoMutation();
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
    onValuesChange: () => {
      if (errorGuardado) reset();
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
  const claveError = errorApi ? claveDeError(errorApi) : null;
  // por la clave y no por el código: también cubre el 409 sin código
  const campoConError = claveError ? CAMPO_DE_ERROR[claveError.split(".").pop() ?? ""] : undefined;
  const mensajeError = claveError ? t(claveError) : null;

  /** Props del input con el error del backend en el campo que corresponde. */
  const inputProps = (campo: keyof Valores) => {
    const props = form.getInputProps(campo);
    return campoConError === campo && !props.error ? { ...props, error: mensajeError } : props;
  };

  return (
    <Stack gap="md" mt="md">
      <Text c="dimmed">{t("vehiculos.modify.subtitle")}</Text>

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
          <section className={classes.section} aria-labelledby="datos-vehiculo">
            <h2 id="datos-vehiculo" className={classes.sectionTitle}>
              {t("vehiculos.create.vehicleSection")}
            </h2>
            <Stack gap="lg">
              {mensajeError && !campoConError && (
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
                  {...inputProps("matricula")}
                />
                <TextInput
                  label={t("vehiculos.create.brand")}
                  withAsterisk
                  autoComplete="off"
                  maxLength={LARGO_MAXIMO}
                  {...inputProps("marca")}
                />
                <TextInput
                  label={t("vehiculos.create.model")}
                  withAsterisk
                  autoComplete="off"
                  maxLength={LARGO_MAXIMO}
                  {...inputProps("modelo")}
                />
                <TextInput
                  label={t("vehiculos.create.weight")}
                  withAsterisk
                  inputMode="decimal"
                  autoComplete="off"
                  {...inputProps("peso")}
                />
                <TextInput
                  label={t("vehiculos.create.capacity")}
                  withAsterisk
                  inputMode="decimal"
                  autoComplete="off"
                  {...inputProps("capacidad")}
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
