"use client";

import { useRef, useState, type DragEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ActionIcon,
  Alert,
  Button,
  Group,
  Input,
  Modal,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { IconArrowLeft, IconFile, IconUpload, IconX, IconCalendar } from "@tabler/icons-react";
import {
  useObtenerVehiculoQuery,
  useReemplazarItvMutation,
  useReemplazarPncMutation,
} from "../../features/vehiculos/vehiculosApi";
import type { DetalleItv } from "../../features/vehiculos/types";
import { normalizarError, type ErrorNormalizado } from "../../lib/errores";
import { t, type I18nKey } from "../../i18n";
import { es } from "../../i18n/es";
import crear from "./CrearVehiculo.module.css";
import classes from "./SubirDocumentoVehiculo.module.css";

export type TipoDocumento = "itv" | "pnc";

type Valores = {
  numero: string;
  fechaVencimiento: string;
  archivo: File | null;
};

function claveDeError(error: ErrorNormalizado): I18nKey {
  if (error.estado === null) return "vehiculos.upload.errors.SIN_CONEXION";
  const codigo = error.codigo?.toUpperCase();
  if (codigo && codigo in es.vehiculos.upload.errors) {
    return `vehiculos.upload.errors.${codigo}` as I18nKey;
  }
  if (error.estado === 403) return "vehiculos.upload.errors.OPERACION_NO_PERMITIDA";
  return "vehiculos.upload.errors.DESCONOCIDO";
}

const esPdf = (f: File) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");

export function Dropzone({ onArchivo, error }: { onArchivo: (f: File) => void; error?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [encima, setEncima] = useState(false);
  const [rechazado, setRechazado] = useState(false);

  const recibir = (f?: File) => {
    if (!f) return;
    setRechazado(!esPdf(f));
    if (esPdf(f)) onArchivo(f);
  };
  const soltar = (e: DragEvent) => {
    e.preventDefault();
    setEncima(false);
    recibir(e.dataTransfer.files[0]);
  };
  const mensaje = rechazado ? t("vehiculos.upload.notPdf") : error;

  return (
    <Input.Wrapper label={t("vehiculos.upload.file")} withAsterisk error={mensaje}>
      <div
        className={classes.dropzone}
        role="button"
        tabIndex={0}
        data-activo={encima || undefined}
        data-error={mensaje ? true : undefined}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            input.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={soltar}
      >
        <IconUpload size={28} />
        <Text fw={600}>{t("vehiculos.upload.dropHere")}</Text>
        <Text size="sm">{t("vehiculos.upload.dropOr")}</Text>
        <input
          ref={input}
          type="file"
          accept="application/pdf"
          hidden
          onChange={(e) => {
            recibir(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </Input.Wrapper>
  );
}

export function ArchivoCargado({ nombre, url, onQuitar }: { nombre: string; url?: string | null; onQuitar: () => void }) {
  return (
    <Input.Wrapper label={t("vehiculos.upload.file")}>
      <div className={classes.archivo}>
        <IconFile size={20} />
        <span className={classes.archivoNombre}>
          {url ? (
            <a href={url} target="_blank" rel="noopener noreferrer" className={classes.enlace}>
              {nombre}
            </a>
          ) : (
            nombre
          )}
        </span>
        <ActionIcon
          variant="subtle"
          color="primary"
          className={classes.quitar}
          aria-label={t("vehiculos.upload.remove")}
          onClick={onQuitar}
        >
          <IconX size={18} />
        </ActionIcon>
      </div>
    </Input.Wrapper>
  );
}

export function SubirDocumentoVehiculo({ id, tipo }: { id: string; tipo: TipoDocumento }) {
  const { bfcacheId } = useRouter();
  return <Formulario key={bfcacheId} id={id} tipo={tipo} />;
}

function Formulario({ id, tipo }: { id: string; tipo: TipoDocumento }) {
  const router = useRouter();
  const rutaDetalle = `/vehiculos/${encodeURIComponent(id)}`;
  const { data: vehiculo, isLoading, isError, error: errorCarga } = useObtenerVehiculoQuery(id);
  const [reemplazarItv, itv] = useReemplazarItvMutation();
  const [reemplazarPnc, pnc] = useReemplazarPncMutation();
  const { isLoading: guardando, error } = tipo === "pnc" ? pnc : itv;
  const noEncontrado = isError && "status" in errorCarga && errorCarga.status === 404;

  const [quitado, setQuitado] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  const actual: (DetalleItv & { numero?: string }) | null | undefined = vehiculo
    ? tipo === "pnc"
      ? vehiculo.pnc
      : vehiculo.itv
    : undefined;

  const form = useForm<Valores>({
    mode: "controlled",
    initialValues: { numero: "", fechaVencimiento: "", archivo: null },
    validate: {
      numero: (v) => {
        if (tipo !== "pnc") return null;
        if (!v.trim()) return t("vehiculos.upload.required.number");
        return v.trim().length > 255 ? t("vehiculos.upload.tooLong") : null;
      },
      fechaVencimiento: (v) => (v ? null : t("vehiculos.upload.required.expiresAt")),
      archivo: (v) => (v ? null : t("vehiculos.upload.required.file")),
    },
  });

  const [precargado, setPrecargado] = useState(false);
  if (vehiculo && !precargado) {
    setPrecargado(true);
    if (actual) {
      form.setValues({
        numero: actual.numero ?? "",
        fechaVencimiento: actual.fechaVencimiento?.slice(0, 10) ?? "",
      });
    }
  }

  const errorApi = normalizarError(error);
  const hayActual = !!actual && !quitado;
  const titulo = tipo === "pnc" ? t("vehiculos.upload.pncTitle") : t("vehiculos.upload.itvTitle");

  return (
    <Stack gap="md" mt="md">
      <Link href={rutaDetalle} className={crear.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("vehiculos.upload.cancel")}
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
          className={crear.card}
          noValidate
          onSubmit={form.onSubmit(async (v) => {
            const base = { id, fechaVencimiento: v.fechaVencimiento, archivo: v.archivo as File };
            const res =
              tipo === "pnc"
                ? await reemplazarPnc({ ...base, numero: v.numero.trim() })
                : await reemplazarItv(base);
            if (!("error" in res)) router.push(rutaDetalle);
          })}
        >
          <header className={crear.header}>
            <Title order={1} size="h2" className={crear.titulo}>
              {titulo}
            </Title>
            <p className={crear.subtitulo}>
              {vehiculo.matricula} · {tipo === "pnc" ? t("vehiculos.upload.pncSubtitle") : t("vehiculos.upload.itvSubtitle")}
            </p>
          </header>

          <section className={crear.section}>
            <Stack gap="lg">
              {errorApi && (
                <Alert color="red" title={t("vehiculos.upload.errorTitle")} role="alert">
                  {t(claveDeError(errorApi))}
                </Alert>
              )}
              <div className={crear.grid}>
                {tipo === "pnc" && (
                  <TextInput
                    label={t("vehiculos.upload.number")}
                    withAsterisk
                    autoComplete="off"
                    maxLength={255}
                    {...form.getInputProps("numero")}
                  />
                )}
                <DateInput
                  rightSection={<IconCalendar size={18} />}
                  label={t("vehiculos.upload.expiresAt")}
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
            <Button component={Link} href={rutaDetalle} variant="default" leftSection={<IconX size={16} />}>
              {t("vehiculos.upload.cancel")}
            </Button>
            <Button
              type="submit"
              loading={guardando}
              disabled={hayActual}
              leftSection={<IconUpload size={16} />}
            >
              {t("vehiculos.upload.save")}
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
