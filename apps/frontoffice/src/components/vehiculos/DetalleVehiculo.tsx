"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  ActionIcon,
  Alert,
  Avatar,
  Menu,
  Skeleton,
  Stack,
  Title,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconCalendar,
  IconDotsVertical,
  IconFile,
  IconHash,
  IconPencil,
  IconTag,
  IconTruck,
  IconUpload,
  IconWeight,
} from "@tabler/icons-react";
import { useObtenerVehiculoQuery } from "../../features/vehiculos/vehiculosApi";
import { t } from "../../i18n";
import classes from "./DetalleVehiculo.module.css";

function IconMatricula({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <path d="M6 10h.01M18 10h.01M7 14h10" />
    </svg>
  );
}

function Dato({
  icono,
  etiqueta,
  valor,
}: {
  icono: ReactNode;
  etiqueta: string;
  valor?: ReactNode;
}) {
  return (
    <div className={classes.item}>
      <dt>
        {icono}
        {etiqueta}
      </dt>
      <dd>
        {valor ?? (
          <span className={classes.vacio}>
            {t("vehiculos.detail.notAvailable")}
          </span>
        )}
      </dd>
    </div>
  );
}

function formatearFecha(iso?: string | null) {
  if (!iso) return undefined;
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime())
    ? iso
    : fecha.toLocaleDateString("es-UY", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "UTC",
      });
}

function Archivo({
  nombre,
  url,
}: {
  nombre: string | null;
  url: string | null;
}) {
  if (!url) return nombre ?? undefined;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={classes.archivo}>
      {nombre ?? t("vehiculos.detail.viewFile")}
    </a>
  );
}

export function DetalleVehiculo({ id }: { id: string }) {
  const {
    data: vehiculo,
    isLoading,
    isError,
    error,
  } = useObtenerVehiculoQuery(id);
  const noEncontrado = isError && "status" in error && error.status === 404;

  return (
    <Stack gap="md" mt="md">
      <Link href="/vehiculos" className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("vehiculos.detail.back")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {noEncontrado
            ? t("vehiculos.detail.notFound")
            : t("vehiculos.detail.error")}
        </Alert>
      )}

      {isLoading && <Skeleton height={240} radius="md" />}

      {vehiculo && (
        <article className={classes.card}>
          <header className={classes.hero}>
            <Avatar size={64} color="primary" variant="filled">
              <IconTruck size={32} />
            </Avatar>
            <div className={classes.heroInfo}>
              <Title order={2} size="h2" className={classes.nombre}>
                {vehiculo.matricula}
              </Title>
              <p style={{ margin: "0.25rem 0 0" }}>
                {vehiculo.marca} {vehiculo.modelo}
              </p>
            </div>
            <Menu position="bottom-end" width={200} withinPortal>
              <Menu.Target>
                <ActionIcon
                  variant="subtle"
                  color="primary"
                  size="lg"
                  className={classes.menu}
                  aria-label={t("vehiculos.detail.actionsMenu")}
                >
                  <IconDotsVertical size={22} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item
                  component={Link}
                  href={`/vehiculos/${encodeURIComponent(vehiculo.id)}/modificar`}
                  leftSection={<IconPencil size={16} />}
                >
                  {t("vehiculos.detail.modify")}
                </Menu.Item>
                <Menu.Item
                  component={Link}
                  href={`/vehiculos/${encodeURIComponent(vehiculo.id)}/itv`}
                  leftSection={<IconUpload size={16} />}
                >
                  {t("vehiculos.detail.uploadItv")}
                </Menu.Item>
                <Menu.Item
                  component={Link}
                  href={`/vehiculos/${encodeURIComponent(vehiculo.id)}/pnc`}
                  leftSection={<IconUpload size={16} />}
                >
                  {t("vehiculos.detail.uploadPnc")}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </header>

          <section className={classes.section} aria-labelledby="datos-vehiculo">
            <h2 id="datos-vehiculo" className={classes.sectionTitle}>
              {t("vehiculos.detail.vehicleData")}
            </h2>
            <dl className={classes.grid}>
              <Dato
                icono={<IconMatricula size={16} />}
                etiqueta={t("vehiculos.detail.plate")}
                valor={vehiculo.matricula}
              />
              <Dato
                icono={<IconTag size={16} />}
                etiqueta={t("vehiculos.detail.brand")}
                valor={vehiculo.marca}
              />
              <Dato
                icono={<IconTruck size={16} />}
                etiqueta={t("vehiculos.detail.model")}
                valor={vehiculo.modelo}
              />
              <Dato
                icono={<IconWeight size={16} />}
                etiqueta={t("vehiculos.detail.weight")}
                valor={vehiculo.peso?.toLocaleString("es-UY")}
              />
              <Dato
                icono={<IconWeight size={16} />}
                etiqueta={t("vehiculos.detail.capacity")}
                valor={vehiculo.capacidad?.toLocaleString("es-UY")}
              />
            </dl>
          </section>

          <section className={classes.section} aria-labelledby="datos-itv">
            <h2 id="datos-itv" className={classes.sectionTitle}>
              {t("vehiculos.detail.itv")}
            </h2>
            {vehiculo.itv ? (
              <dl className={classes.grid}>
                <Dato
                  icono={<IconCalendar size={16} />}
                  etiqueta={t("vehiculos.detail.expiresAt")}
                  valor={formatearFecha(vehiculo.itv.fechaVencimiento)}
                />
                <Dato
                  icono={<IconFile size={16} />}
                  etiqueta={t("vehiculos.detail.file")}
                  valor={
                    <Archivo
                      nombre={vehiculo.itv.nombreArchivo}
                      url={vehiculo.itv.urlArchivo}
                    />
                  }
                />
              </dl>
            ) : (
              <span className={classes.vacio}>
                {t("vehiculos.detail.notLoaded")}
              </span>
            )}
          </section>

          <section className={classes.section} aria-labelledby="datos-pnc">
            <h2 id="datos-pnc" className={classes.sectionTitle}>
              {t("vehiculos.detail.pnc")}
            </h2>
            {vehiculo.pnc ? (
              <dl className={classes.grid}>
                <div className={classes.par}>
                  <Dato
                    icono={<IconHash size={16} />}
                    etiqueta={t("vehiculos.detail.pncNumber")}
                    valor={vehiculo.pnc.numero}
                  />
                  <Dato
                    icono={<IconCalendar size={16} />}
                    etiqueta={t("vehiculos.detail.expiresAt")}
                    valor={formatearFecha(vehiculo.pnc.fechaVencimiento)}
                  />
                </div>
                <Dato
                  icono={<IconFile size={16} />}
                  etiqueta={t("vehiculos.detail.file")}
                  valor={
                    <Archivo
                      nombre={vehiculo.pnc.nombreArchivo}
                      url={vehiculo.pnc.urlArchivo}
                    />
                  }
                />
              </dl>
            ) : (
              <span className={classes.vacio}>
                {t("vehiculos.detail.notLoaded")}
              </span>
            )}
          </section>
        </article>
      )}
    </Stack>
  );
}
