"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ActionIcon,
  Alert,
  Avatar,
  Button,
  Group,
  Menu,
  Modal,
  Skeleton,
  Stack,
  Tabs,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconCalendar,
  IconDotsVertical,
  IconFile,
  IconHash,
  IconPencil,
  IconTrash,
  IconTag,
  IconTruck,
  IconUpload,
  IconWeight,
} from "@tabler/icons-react";
import {
  useEliminarVehiculoMutation,
  useObtenerVehiculoQuery,
} from "../../features/vehiculos/vehiculosApi";
import { normalizarError, type ErrorNormalizado } from "../../lib/errores";
import { t, type I18nKey } from "../../i18n";
import { es } from "../../i18n/es";
import { TablaGuiasAsignadas } from "../guias/TablaGuiasAsignadas";
import { TablaPesajesVehiculo } from "./TablaPesajesVehiculo";
import classes from "./DetalleVehiculo.module.css";

const EN_USO: I18nKey = "vehiculos.detail.deleteErrors.VEHICULO_EN_USO";

function claveDeErrorEliminar(error: ErrorNormalizado): I18nKey {
  if (error.estado === null) return "vehiculos.detail.deleteErrors.SIN_CONEXION";
  const codigo = error.codigo?.toUpperCase();
  if (codigo && codigo in es.vehiculos.detail.deleteErrors) {
    return `vehiculos.detail.deleteErrors.${codigo}` as I18nKey;
  }
  return "vehiculos.detail.deleteError";
}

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
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={classes.archivo}
    >
      {nombre ?? t("vehiculos.detail.viewFile")}
    </a>
  );
}

type Props = {
  id: string;
  /** Vista de solo lectura del funcionario: vuelve a esta empresa y no ofrece acciones. */
  empresaId?: string;
};

export function DetalleVehiculo({ id, empresaId }: Props) {
  const comoFuncionario = empresaId !== undefined;
  const {
    data: vehiculo,
    isLoading,
    isError,
    error,
  } = useObtenerVehiculoQuery(id);
  const router = useRouter();
  const [eliminarVehiculo, { isLoading: eliminando }] =
    useEliminarVehiculoMutation();
  const [confirmando, setConfirmando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<I18nKey | null>(null);

  const confirmarEliminar = async () => {
    setErrorEliminar(null);
    const res = await eliminarVehiculo(id);
    if ("error" in res) {
      const errorApi = normalizarError(res.error);
      setErrorEliminar(errorApi ? claveDeErrorEliminar(errorApi) : "vehiculos.detail.deleteError");
      return;
    }
    setConfirmando(false);
    router.push("/vehiculos");
  };
  const noEncontrado = isError && "status" in error && error.status === 404;
  const tieneGuias = (vehiculo?.guias.length ?? 0) > 0;

  return (
    <Stack gap="md" mt="md">
      <Link
        href={comoFuncionario ? `/empresas/${encodeURIComponent(empresaId)}` : "/vehiculos"}
        className={classes.volver}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {comoFuncionario ? t("vehiculos.detail.backToCompany") : t("vehiculos.detail.back")}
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
        <>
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
              {!comoFuncionario && (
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
                    <Menu.Divider />
                    {/* con guías el backend rechaza la baja (VEHICULO_EN_USO):
                        se avisa antes. Las infracciones sin guía no llegan
                        al detalle, esas las sigue avisando el modal. El div
                        es porque un botón deshabilitado no dispara los
                        eventos del mouse que abren el tooltip */}
                    <Tooltip
                      label={t("vehiculos.detail.deleteDisabled")}
                      disabled={!tieneGuias}
                      events={{ hover: true, focus: false, touch: true }}
                      multiline
                      w={220}
                      position="bottom"
                      withArrow
                    >
                      <div>
                        <Menu.Item
                          c={tieneGuias ? undefined : "red"}
                          leftSection={<IconTrash size={16} />}
                          disabled={tieneGuias}
                          onClick={() => {
                            setErrorEliminar(null);
                            setConfirmando(true);
                          }}
                        >
                          {t("vehiculos.detail.delete")}
                        </Menu.Item>
                      </div>
                    </Tooltip>
                  </Menu.Dropdown>
                </Menu>
              )}
            </header>

            <section
              className={classes.section}
              aria-labelledby="datos-vehiculo"
            >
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
          <Tabs
            defaultValue="guias"
            keepMounted={false}
            style={{ marginTop: "var(--mantine-spacing-xl)" }}
          >
            <Tabs.List aria-label={t("vehiculos.detail.tabs.label")}>
              <Tabs.Tab value="guias">{t("vehiculos.detail.tabs.guides")}</Tabs.Tab>
              <Tabs.Tab value="pesajes">{t("vehiculos.detail.tabs.weighings")}</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="guias" pt="md">
              <TablaGuiasAsignadas
                guias={vehiculo.guias}
                rutaGuias={comoFuncionario ? "/funcionario/guias" : undefined}
                conModificar={!comoFuncionario}
                columnasEncabezados={{
                  rubro: t("vehiculos.detail.guideColumns.industry"),
                  tipoCarga: t("vehiculos.detail.guideColumns.cargoType"),
                  fecha: t("vehiculos.detail.guideColumns.date"),
                  estado: t("vehiculos.detail.guideColumns.status"),
                }}
              />
            </Tabs.Panel>
            <Tabs.Panel value="pesajes" pt="md">
              <TablaPesajesVehiculo matricula={vehiculo.matricula} />
            </Tabs.Panel>
          </Tabs>
        </>
      )}

      <Modal
        opened={confirmando}
        onClose={() => !eliminando && setConfirmando(false)}
        title={t("vehiculos.detail.deleteTitle")}
        centered
      >
        <Stack gap="md">
          <Text size="sm">{t("vehiculos.detail.deleteBody")}</Text>
          {errorEliminar && (
            <Alert
              color={errorEliminar === EN_USO ? "yellow" : "red"}
              variant="light"
              radius="md"
              role="alert"
              icon={errorEliminar === EN_USO ? <IconAlertTriangle /> : undefined}
            >
              {t(errorEliminar)}
            </Alert>
          )}
          <Group justify="flex-end" gap="sm">
            <Button
              variant="default"
              disabled={eliminando}
              onClick={() => setConfirmando(false)}
            >
              {t("vehiculos.detail.deleteCancel")}
            </Button>
            <Button
              color="red"
              loading={eliminando}
              onClick={confirmarEliminar}
            >
              {t("vehiculos.detail.deleteConfirm")}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
