"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Group, Modal, Skeleton, Stack, Text, TextInput } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { IconCalendar, IconUpload, IconX } from "@tabler/icons-react";
import {
  useCrearPermisoMutation,
  useObtenerEmpresaQuery,
  useReemplazarPermisoMutation,
} from "../../features/empresas/empresasApi";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { normalizarError, type ErrorNormalizado } from "../../lib/errores";
import { t, type I18nKey } from "../../i18n";
import { es } from "../../i18n/es";
import crear from "../vehiculos/CrearVehiculo.module.css";
import { ArchivoCargado, Dropzone } from "../vehiculos/SubirDocumentoVehiculo";

const RUTA_DETALLE = "/empresa/gestion";

type Valores = {
  codigoValidacion: string;
  fechaVencimiento: string;
  archivo: File | null;
};

function claveDeError(error: ErrorNormalizado): I18nKey {
  if (error.estado === null) return "empresas.permiso.errors.SIN_CONEXION";
  const codigo = error.codigo?.toUpperCase();
  if (codigo && codigo in es.empresas.permiso.errors) {
    return `empresas.permiso.errors.${codigo}` as I18nKey;
  }
  if (error.estado === 403) return "empresas.permiso.errors.OPERACION_NO_PERMITIDA";
  return "empresas.permiso.errors.DESCONOCIDO";
}

/**
 * Agrega un permiso a la empresa activa o, con permisoId, reemplaza los datos
 * y el archivo de uno existente. Para su encargado.
 */
export function SubirPermisoEmpresa({ permisoId }: { permisoId?: string }) {
  const { bfcacheId } = useRouter();
  const { empresa } = useEmpresaActiva();
  if (!empresa) return <Skeleton height={320} radius="md" mt="md" />;
  return <Formulario key={`${bfcacheId}-${empresa.id}-${permisoId ?? ""}`} id={empresa.id} permisoId={permisoId} />;
}

function Formulario({ id, permisoId }: { id: string; permisoId?: string }) {
  const router = useRouter();
  const { data: empresa, isLoading, isError } = useObtenerEmpresaQuery(id);
  const [agregar, { isLoading: creando, error: errorCrear }] = useCrearPermisoMutation();
  const [reemplazar, { isLoading: reemplazando, error: errorReemplazar }] = useReemplazarPermisoMutation();
  const guardando = creando || reemplazando;

  const [quitado, setQuitado] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const actual = permisoId ? empresa?.permisos.find((p) => p.id === permisoId) : undefined;
  const noEncontrado = !!permisoId && !!empresa && !actual;

  const form = useForm<Valores>({
    mode: "controlled",
    initialValues: { codigoValidacion: "", fechaVencimiento: "", archivo: null },
    validate: {
      codigoValidacion: (v) => {
        if (!v.trim()) return t("empresas.permiso.required.code");
        return v.trim().length > 255 ? t("empresas.permiso.tooLong") : null;
      },
      fechaVencimiento: (v) => (v ? null : t("empresas.permiso.required.expiresAt")),
      archivo: (v) => (v ? null : t("empresas.permiso.required.file")),
    },
  });

  const [precargado, setPrecargado] = useState(false);
  if (empresa && !precargado) {
    setPrecargado(true);
    if (actual) {
      form.setValues({
        codigoValidacion: actual.codigoValidacion,
        fechaVencimiento: actual.fechaVencimiento.slice(0, 10),
      });
    }
  }

  const errorApi = normalizarError(permisoId ? errorReemplazar : errorCrear);
  const hayActual = !!actual && !quitado;

  return (
    <Stack gap="md" mt="md">
      <Text c="dimmed">
        {empresa ? `${empresa.nombre} · ` : ""}
        {t(permisoId ? "empresas.permiso.subtitleReplace" : "empresas.permiso.subtitleNew")}
      </Text>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {t("empresas.detalle.error")}
        </Alert>
      )}

      {noEncontrado && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {t("empresas.permiso.notFound")}
        </Alert>
      )}

      {isLoading && <Skeleton height={320} radius="md" />}

      {empresa && !noEncontrado && (
        <form
          className={crear.card}
          noValidate
          onSubmit={form.onSubmit(async (v) => {
            const datos = {
              empresaId: id,
              codigoValidacion: v.codigoValidacion.trim(),
              fechaVencimiento: v.fechaVencimiento,
              archivo: v.archivo as File,
            };
            const res = permisoId ? await reemplazar({ ...datos, permisoId }) : await agregar(datos);
            if (!("error" in res)) router.push(RUTA_DETALLE);
          })}
        >
          <section className={crear.section}>
            <Stack gap="lg">
              {errorApi && (
                <Alert color="red" title={t("empresas.permiso.errorTitle")} role="alert">
                  {t(claveDeError(errorApi))}
                </Alert>
              )}
              <div className={crear.grid}>
                <TextInput
                  label={t("empresas.permiso.code")}
                  withAsterisk
                  autoComplete="off"
                  maxLength={255}
                  {...form.getInputProps("codigoValidacion")}
                />
                <DateInput
                  rightSection={<IconCalendar size={18} />}
                  label={t("empresas.permiso.expiresAt")}
                  valueFormat="DD/MM/YYYY"
                  withAsterisk
                  {...form.getInputProps("fechaVencimiento")}
                />
              </div>

              {hayActual ? (
                <ArchivoCargado
                  nombre={actual.nombreArchivo ?? t("vehiculos.upload.currentFile")}
                  url={actual.urlArchivo}
                  onQuitar={() => setConfirmando(true)}
                />
              ) : form.values.archivo ? (
                <ArchivoCargado
                  nombre={form.values.archivo.name}
                  onQuitar={() => form.setFieldValue("archivo", null)}
                />
              ) : (
                <Dropzone
                  error={form.errors.archivo as string | undefined}
                  onArchivo={(f) => form.setFieldValue("archivo", f)}
                />
              )}
            </Stack>
          </section>

          <footer className={crear.footer}>
            <Button component={Link} href={RUTA_DETALLE} variant="default" leftSection={<IconX size={16} />}>
              {t("empresas.permiso.cancel")}
            </Button>
            <Button type="submit" loading={guardando} disabled={hayActual} leftSection={<IconUpload size={16} />}>
              {t("empresas.permiso.save")}
            </Button>
          </footer>
        </form>
      )}

      <Modal
        opened={confirmando}
        onClose={() => setConfirmando(false)}
        title={t("vehiculos.upload.confirmTitle")}
        centered
      >
        <Stack gap="md">
          <Text size="sm">{t("vehiculos.upload.confirmBody")}</Text>
          <Group justify="flex-end" gap="sm">
            <Button variant="default" onClick={() => setConfirmando(false)}>
              {t("vehiculos.upload.confirmCancel")}
            </Button>
            <Button
              color="red"
              onClick={() => {
                setQuitado(true);
                setConfirmando(false);
              }}
            >
              {t("vehiculos.upload.confirmRemove")}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
