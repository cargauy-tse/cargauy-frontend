"use client";

import { useState, type ReactNode } from "react";
import { skipToken } from "@reduxjs/toolkit/query/react";
import { useRouter } from "next/navigation";
import { Alert, Button, Stack, Text, TextInput, ThemeIcon, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import {
  IconAlertTriangle,
  IconBan,
  IconCircleCheck,
  IconFileSearch,
  IconEraser,
  IconShieldCheck,
} from "@tabler/icons-react";
import { nombreRubro } from "../../features/empresas/rubros";
import { useValidarPermisoQuery } from "../../features/publico/publicoApi";
import type {
  ResultadoValidacion,
  ValidacionPermiso as Validacion,
  ValidarPermisoArgs,
} from "../../features/publico/types";
import { normalizarError, type ErrorNormalizado } from "../../lib/errores";
import { t, type I18nKey } from "../../i18n";
import { formatearFecha } from "../guias/formulario";
import formClasses from "../empresas/AltaEmpresa.module.css";
import classes from "./Validacion.module.css";

const LARGO_MAXIMO = 255;

type Valores = { numero: string; codigo: string };

const ESTILO: Record<ResultadoValidacion, { color: string; icono: ReactNode }> = {
  VIGENTE: { color: "green", icono: <IconCircleCheck size={28} /> },
  VENCIDO: { color: "yellow", icono: <IconAlertTriangle size={28} /> },
  EMPRESA_DADA_DE_BAJA: { color: "red", icono: <IconBan size={28} /> },
  NO_ENCONTRADO: { color: "gray", icono: <IconFileSearch size={28} /> },
};

function requerido(clave: "numero" | "codigo") {
  return (v: string) => {
    if (!v.trim()) return t(`publico.validacion.required.${clave}`);
    return v.trim().length > LARGO_MAXIMO ? t("publico.validacion.tooLong") : null;
  };
}

function claveDeError(error: ErrorNormalizado): I18nKey {
  if (error.estado === null) return "publico.validacion.errors.SIN_CONEXION";
  if (error.estado === 400) return "publico.validacion.errors.DATOS_INVALIDOS";
  return "publico.validacion.errors.DESCONOCIDO";
}

export function ValidacionPermiso() {
  const { bfcacheId } = useRouter();
  return <FormularioValidacion key={bfcacheId} />;
}

function FormularioValidacion() {
  const [consulta, setConsulta] = useState<ValidarPermisoArgs | null>(null);
  const { currentData, error, isFetching, isError, refetch } = useValidarPermisoQuery(consulta ?? skipToken, {
    refetchOnMountOrArgChange: true,
  });
  const errorApi = isError && !isFetching ? normalizarError(error) : null;

  const form = useForm<Valores>({
    initialValues: { numero: "", codigo: "" },
    validate: { numero: requerido("numero"), codigo: requerido("codigo") },
    onValuesChange: () => {
      if (isError) setConsulta(null);
    },
  });

  const consultar = (v: Valores) => {
    const args = { numero: v.numero.trim(), codigo: v.codigo.trim() };
    if (consulta && consulta.numero === args.numero && consulta.codigo === args.codigo) refetch();
    else setConsulta(args);
  };

  const limpiar = () => {
    form.reset();
    setConsulta(null);
  };

  return (
    <Stack gap="md" mt="md">
      <Text c="dimmed">{t("publico.validacion.subtitle")}</Text>

      <form className={formClasses.card} noValidate onSubmit={form.onSubmit(consultar)}>
        <section className={formClasses.section} aria-labelledby="datos-permiso">
          <h2 id="datos-permiso" className={formClasses.sectionTitle}>
            {t("publico.validacion.section")}
          </h2>
          <Stack gap="lg">
            {errorApi && (
              <Alert color="red" title={t("publico.validacion.errorTitle")} role="alert">
                {t(claveDeError(errorApi))}
              </Alert>
            )}
            <div className={formClasses.grid}>
              <TextInput
                label={t("publico.validacion.numero")}
                placeholder={t("publico.validacion.numeroPlaceholder")}
                withAsterisk
                autoComplete="off"
                classNames={{ root: classes.campo }}
                inputMode="numeric"
                {...form.getInputProps("numero")}
              />
              <TextInput
                label={t("publico.validacion.codigo")}
                placeholder={t("publico.validacion.codigoPlaceholder")}
                description={t("publico.validacion.codigoHelp")}
                withAsterisk
                autoComplete="off"
                classNames={{ root: classes.campo }}
                autoCapitalize="characters"
                spellCheck={false}
                {...form.getInputProps("codigo")}
              />
            </div>
          </Stack>
        </section>

        <footer className={formClasses.footer}>
          <Button variant="default" leftSection={<IconEraser size={16} />} onClick={limpiar}>
            {t("publico.validacion.clear")}
          </Button>
          <Button type="submit" loading={isFetching} leftSection={<IconShieldCheck size={16} />}>
            {t("publico.validacion.submit")}
          </Button>
        </footer>
      </form>

      <div role="status" aria-live="polite">
        {currentData && !isFetching && consulta && (
          <Resultado key={`${consulta.numero}|${consulta.codigo}`} validacion={currentData} />
        )}
      </div>
    </Stack>
  );
}

const mostrar = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest", behavior: "smooth" });

function Resultado({ validacion }: { validacion: Validacion }) {
  const { color, icono } = ESTILO[validacion.resultado];
  const textos = `publico.validacion.resultados.${validacion.resultado}` as const;
  const fecha = validacion.fechaVencimiento ? formatearFecha(validacion.fechaVencimiento) : "";
  const encontrado = validacion.resultado !== "NO_ENCONTRADO";

  return (
    <article ref={mostrar} className={classes.resultado} data-resultado={validacion.resultado}>
      <header className={classes.resultadoHeader} style={{ backgroundColor: `var(--mantine-color-${color}-0)` }}>
        <ThemeIcon size={48} radius="xl" color={color} variant="light" aria-hidden>
          {icono}
        </ThemeIcon>
        <div>
          <Title order={2} size="h3" className={classes.resultadoTitulo}>
            {t(`${textos}.title`)}
          </Title>
          <Text size="sm" mt={4}>
            {t(`${textos}.body`, { fecha })}
          </Text>
        </div>
      </header>

      {encontrado && (
        <dl className={classes.datos}>
          <Dato etiqueta={t("publico.validacion.datos.empresa")} valor={validacion.nombreEmpresa} />
          <Dato etiqueta={t("publico.validacion.datos.numero")} valor={validacion.numeroEmpresa} />
          <Dato etiqueta={t("publico.validacion.datos.rubro")} valor={validacion.rubro && nombreRubro(validacion.rubro)} />
          <Dato etiqueta={t("publico.validacion.datos.vencimiento")} valor={fecha} />
        </dl>
      )}

      <footer className={classes.resultadoPie}>
        <Text size="xs" c="dimmed">
          {t("publico.validacion.consultedOn", { fecha: formatearFecha(validacion.fechaConsulta) })}
        </Text>
      </footer>
    </article>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string | null }) {
  return (
    <div className={classes.dato}>
      <dt>{etiqueta}</dt>
      <dd>{valor || "—"}</dd>
    </div>
  );
}
