"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Select, Stack, Text, TextInput, ThemeIcon, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconBuildingPlus, IconCircleCheck, IconHome, IconX } from "@tabler/icons-react";
import { useCrearEmpresaMutation } from "../../features/empresas/empresasApi";
import { nombreRubro, opcionesRubros, type Rubro } from "../../features/empresas/rubros";
import type { DetalleEmpresa } from "../../features/empresas/types";
import { normalizarError, type ErrorNormalizado } from "../../lib/errores";
import { t, type I18nKey } from "../../i18n";
import { es } from "../../i18n/es";
import classes from "./AltaEmpresa.module.css";

const LARGO_MAXIMO = 255;

type Valores = {
  nombre: string;
  razonSocial: string;
  numero: string;
  direccion: string;
  rubro: string;
  ciEncargado: string;
};

const VALORES_INICIALES: Valores = {
  nombre: "",
  razonSocial: "",
  numero: "",
  direccion: "",
  rubro: "",
  ciEncargado: "",
};

/** Solo los dígitos: "1.234.567-8" y "12345678" son la misma cédula (como en el backend). */
const normalizarCi = (ci: string) => ci.replace(/\D/g, "");

function requerido(clave: keyof typeof es.empresas.alta.required) {
  return (v: string) => {
    if (!v.trim()) return t(`empresas.alta.required.${clave}`);
    return v.trim().length > LARGO_MAXIMO ? t("empresas.alta.tooLong") : null;
  };
}

/** Campo del formulario al que corresponde un error del backend, si es de un campo puntual. */
const CAMPO_DE_ERROR: Partial<Record<string, keyof Valores>> = {
  CI_INVALIDA: "ciEncargado",
  PERSONA_NO_ENCONTRADA: "ciEncargado",
  MENOR_DE_EDAD: "ciEncargado",
  USUARIO_DADO_DE_BAJA: "ciEncargado",
  RUBRO_INVALIDO: "rubro",
  NUMERO_EMPRESA_EN_USO: "numero",
};

/** Traduce el error del backend al texto para el funcionario. */
function claveDeError(error: ErrorNormalizado): I18nKey {
  if (error.estado === null) return "empresas.alta.errors.SIN_CONEXION";
  const codigo = error.codigo?.toUpperCase();
  if (codigo && codigo in es.empresas.alta.errors) {
    return `empresas.alta.errors.${codigo}` as I18nKey;
  }
  // el único valor único de la empresa es el número: un 409 sin código conocido es eso
  if (error.estado === 409) return "empresas.alta.errors.NUMERO_EMPRESA_EN_USO";
  if (error.estado === 403) return "empresas.alta.errors.OPERACION_NO_PERMITIDA";
  return "empresas.alta.errors.DESCONOCIDO";
}

/**
 * Con cacheComponents, Next mantiene la página montada (oculta) al salir de ella: la key
 * remonta el formulario vacío en cada navegación nueva, pero lo conserva al volver con atrás/adelante.
 */
export function AltaEmpresa() {
  const { bfcacheId } = useRouter();
  const [intento, setIntento] = useState(0);
  return <FormularioAltaEmpresa key={`${bfcacheId}-${intento}`} onOtra={() => setIntento((n) => n + 1)} />;
}

function FormularioAltaEmpresa({ onOtra }: { onOtra: () => void }) {
  const [crear, { isLoading: guardando, error, reset }] = useCrearEmpresaMutation();
  const [creada, setCreada] = useState<DetalleEmpresa | null>(null);
  const [ciCreada, setCiCreada] = useState("");

  const form = useForm<Valores>({
    initialValues: VALORES_INICIALES,
    validate: {
      nombre: requerido("name"),
      razonSocial: requerido("businessName"),
      numero: requerido("number"),
      direccion: requerido("address"),
      rubro: (v) => (v ? null : t("empresas.alta.required.sector")),
      ciEncargado: (v) => {
        if (!v.trim()) return t("empresas.alta.required.managerCi");
        const digitos = normalizarCi(v).length;
        return digitos >= 6 && digitos <= 8 ? null : t("empresas.alta.ciInvalid");
      },
    },
    // al corregir un campo se descarta el error que vino del backend
    onValuesChange: () => {
      if (error) reset();
    },
  });

  const errorApi = normalizarError(error);
  const campoConError = errorApi?.codigo ? CAMPO_DE_ERROR[errorApi.codigo.toUpperCase()] : undefined;
  const mensajeError = errorApi ? t(claveDeError(errorApi)) : null;

  /** Props del input con el error del backend en el campo que corresponde. */
  const inputProps = (campo: keyof Valores) => {
    const props = form.getInputProps(campo);
    return campoConError === campo && !props.error ? { ...props, error: mensajeError } : props;
  };

  if (creada) {
    return (
      <Stack gap="md" mt="md">
        <AltaExitosa empresa={creada} ciEncargado={ciCreada} onOtra={onOtra} />
      </Stack>
    );
  }

  return (
    <Stack gap="md" mt="md">
      <Text c="dimmed">{t("empresas.alta.subtitle")}</Text>

      <form
        className={classes.card}
        noValidate
        onSubmit={form.onSubmit(async (v) => {
          const ci = normalizarCi(v.ciEncargado);
          const res = await crear({
            nombre: v.nombre.trim(),
            razonSocial: v.razonSocial.trim(),
            numero: v.numero.trim(),
            direccion: v.direccion.trim(),
            rubro: v.rubro as Rubro,
            ciEncargado: ci,
          });
          if ("data" in res && res.data) {
            setCiCreada(ci);
            setCreada(res.data);
            window.scrollTo({ top: 0 });
          }
        })}
      >
        {mensajeError && !campoConError && (
          <div className={classes.section}>
            <Alert color="red" title={t("empresas.alta.errorTitle")} role="alert">
              {mensajeError}
            </Alert>
          </div>
        )}

        <section className={classes.section} aria-labelledby="datos-empresa">
          <h2 id="datos-empresa" className={classes.sectionTitle}>
            {t("empresas.alta.companySection")}
          </h2>
          <div className={classes.grid}>
            <TextInput
              label={t("empresas.alta.name")}
              withAsterisk
              autoComplete="off"
              maxLength={LARGO_MAXIMO}
              {...inputProps("nombre")}
            />
            <TextInput
              label={t("empresas.alta.businessName")}
              withAsterisk
              autoComplete="off"
              maxLength={LARGO_MAXIMO}
              {...inputProps("razonSocial")}
            />
            <TextInput
              label={t("empresas.alta.number")}
              withAsterisk
              autoComplete="off"
              maxLength={LARGO_MAXIMO}
              {...inputProps("numero")}
            />
            <Select
              label={t("empresas.alta.sector")}
              placeholder={t("empresas.alta.sectorPlaceholder")}
              withAsterisk
              allowDeselect={false}
              data={opcionesRubros()}
              {...inputProps("rubro")}
            />
            <TextInput
              className={classes.full}
              label={t("empresas.alta.address")}
              withAsterisk
              autoComplete="off"
              maxLength={LARGO_MAXIMO}
              {...inputProps("direccion")}
            />
          </div>
        </section>

        <section className={classes.section} aria-labelledby="encargado-empresa">
          <h2 id="encargado-empresa" className={classes.sectionTitle}>
            {t("empresas.alta.managerSection")}
          </h2>
          <div className={classes.campoCorto}>
            <TextInput
              label={t("empresas.alta.managerCi")}
              placeholder={t("empresas.alta.managerCiPlaceholder")}
              description={t("empresas.alta.managerCiHelp")}
              withAsterisk
              inputMode="numeric"
              autoComplete="off"
              {...inputProps("ciEncargado")}
            />
          </div>
        </section>

        <footer className={classes.footer}>
          <Button component={Link} href="/empresas/gestion" variant="default" leftSection={<IconX size={16} />}>
            {t("empresas.alta.cancel")}
          </Button>
          <Button type="submit" loading={guardando} leftSection={<IconBuildingPlus size={16} />}>
            {t("empresas.alta.save")}
          </Button>
        </footer>
      </form>
    </Stack>
  );
}

function AltaExitosa({
  empresa,
  ciEncargado,
  onOtra,
}: {
  empresa: DetalleEmpresa;
  ciEncargado: string;
  onOtra: () => void;
}) {
  const filas: [I18nKey, string][] = [
    ["empresas.alta.name", empresa.nombre],
    ["empresas.alta.businessName", empresa.razonSocial],
    ["empresas.alta.number", empresa.numero],
    ["empresas.alta.sector", nombreRubro(empresa.rubro)],
    ["empresas.alta.address", empresa.direccion],
    ["empresas.alta.managerCi", ciEncargado],
  ];

  return (
    <div className={classes.card} role="status" aria-live="polite">
      <header className={classes.successHeader}>
        <ThemeIcon color="green" variant="light" size={48} radius="xl" aria-hidden>
          <IconCircleCheck size={30} />
        </ThemeIcon>
        <div>
          <Title order={2} size="h3" className={classes.successTitle}>
            {t("empresas.alta.success.title")}
          </Title>
          <Text size="sm" c="dimmed">
            {t("empresas.alta.success.body")}
          </Text>
        </div>
      </header>

      <section className={classes.section}>
        <dl className={classes.datos}>
          {filas.map(([etiqueta, valor]) => (
            <div key={etiqueta} className={classes.dato}>
              <dt>{t(etiqueta)}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className={classes.footer}>
        <Button component={Link} href="/" variant="default" leftSection={<IconHome size={16} />}>
          {t("empresas.alta.success.home")}
        </Button>
        <Button onClick={onOtra} leftSection={<IconBuildingPlus size={16} />}>
          {t("empresas.alta.success.another")}
        </Button>
      </footer>
    </div>
  );
}
