"use client";

import { Fragment, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ActionIcon,
  Alert,
  Anchor,
  Badge,
  Button,
  Divider,
  Group,
  Menu,
  Modal,
  Skeleton,
  Stack,
  Tabs,
  Text,
  Title,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconBuilding,
  IconDotsVertical,
  IconFileText,
  IconHash,
  IconMapPin,
  IconRefresh,
  IconTag,
  IconTrash,
  IconUpload,
} from "@tabler/icons-react";
import { useEliminarPermisoMutation, useObtenerEmpresaQuery } from "../../features/empresas/empresasApi";
import type { DetallePermiso } from "../../features/empresas/types";
import { normalizarError, type ErrorNormalizado } from "../../lib/errores";
import { t, type I18nKey } from "../../i18n";
import { es } from "../../i18n/es";
import { formatearFecha } from "../guias/formulario";
import { VigenciaBadge } from "../vehiculos/VigenciaBadge";
import classes from "../choferes/DetalleChofer.module.css";
import { RubroBadge } from "./RubroBadge";
import { nombreRubro } from "../../features/empresas/rubros";
import {
  TablaChoferesEmpresa,
  TablaEncargadosEmpresa,
  TablaGuiasEmpresa,
  TablaVehiculosEmpresa,
} from "./TablasEmpresa";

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
            {t("empresas.detalle.notAvailable")}
          </span>
        )}
      </dd>
    </div>
  );
}

function claveDeErrorEliminar(error: ErrorNormalizado): I18nKey {
  if (error.estado === null) return "empresas.permiso.deleteErrors.SIN_CONEXION";
  const codigo = error.codigo?.toUpperCase();
  if (codigo && codigo in es.empresas.permiso.deleteErrors) {
    return `empresas.permiso.deleteErrors.${codigo}` as I18nKey;
  }
  if (error.estado === 403) return "empresas.permiso.deleteErrors.OPERACION_NO_PERMITIDA";
  return "empresas.permiso.deleteErrors.DESCONOCIDO";
}

type Props = {
  id: string;
  /** Solo la información de la empresa: sin volver al listado ni tablas (vista del encargado). */
  soloInformacion?: boolean;
};

export function DetalleEmpresa({ id, soloInformacion = false }: Props) {
  const {
    data: empresa,
    isLoading,
    isError,
    error,
  } = useObtenerEmpresaQuery(id);
  const noEncontrada = isError && "status" in error && error.status === 404;
  const [eliminarPermiso, { isLoading: eliminando }] = useEliminarPermisoMutation();
  const [aEliminar, setAEliminar] = useState<DetallePermiso | null>(null);
  const [errorEliminar, setErrorEliminar] = useState<I18nKey | null>(null);
  // solo el encargado gestiona los permisos, y no si la empresa está dada de baja
  const gestionaPermisos = soloInformacion && !!empresa && !empresa.fechaBaja;

  const confirmarEliminar = async () => {
    if (!aEliminar) return;
    setErrorEliminar(null);
    const res = await eliminarPermiso({ empresaId: id, permisoId: aEliminar.id });
    if ("error" in res) {
      const errorApi = normalizarError(res.error);
      setErrorEliminar(errorApi ? claveDeErrorEliminar(errorApi) : "empresas.permiso.deleteErrors.DESCONOCIDO");
      return;
    }
    setAEliminar(null);
  };

  return (
    <Stack gap="md" mt="md">
      {!soloInformacion && (
        <Link href="/empresas/gestion" className={classes.volver}>
          <span
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <IconArrowLeft size={18} />
            {t("empresas.detalle.back")}
          </span>
        </Link>
      )}

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {noEncontrada
            ? t("empresas.detalle.notFound")
            : t("empresas.detalle.error")}
        </Alert>
      )}

      {isLoading && (
        <Skeleton
          height={240}
          radius="md"
          aria-label={t("empresas.detalle.loading")}
        />
      )}

      {empresa && (
        <>
          <article className={classes.card}>
            <header className={classes.hero}>
              <div className={classes.heroInfo}>
                <Title order={2} size="h2" className={classes.nombre}>
                  {empresa.nombre}
                </Title>
                <RubroBadge rubro={empresa.rubro} />{" "}
                {empresa.fechaBaja && (
                  <Badge variant="light" color="red" radius="sm">
                    {t("empresas.detalle.inactive")}
                  </Badge>
                )}
              </div>
              {gestionaPermisos && (
                <Menu position="bottom-end" width={200} withinPortal>
                  <Menu.Target>
                    <ActionIcon
                      variant="subtle"
                      color="primary"
                      size="lg"
                      className={classes.menu}
                      aria-label={t("empresas.permiso.menu")}
                    >
                      <IconDotsVertical size={22} />
                    </ActionIcon>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item component={Link} href="/empresa/permisos/nuevo" leftSection={<IconUpload size={16} />}>
                      {t("empresas.permiso.upload")}
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              )}
            </header>

            <section
              className={classes.section}
              aria-labelledby="datos-empresa"
            >
              <h2 id="datos-empresa" className={classes.sectionTitle}>
                {t("empresas.detalle.companyData")}
              </h2>
              <dl className={classes.grid}>
                <Dato
                  icono={<IconHash size={16} />}
                  etiqueta={t("empresas.detalle.number")}
                  valor={empresa.numero}
                />
                <Dato
                  icono={<IconBuilding size={16} />}
                  etiqueta={t("empresas.detalle.name")}
                  valor={empresa.nombre}
                />
                <Dato
                  icono={<IconBuilding size={16} />}
                  etiqueta={t("empresas.detalle.businessName")}
                  valor={empresa.razonSocial}
                />
                <Dato
                  icono={<IconMapPin size={16} />}
                  etiqueta={t("empresas.detalle.address")}
                  valor={empresa.direccion}
                />
                <Dato
                  icono={<IconTag size={16} />}
                  etiqueta={t("empresas.detalle.sector")}
                  valor={nombreRubro(empresa.rubro)}
                />
              </dl>
            </section>

            <section
              className={classes.section}
              aria-labelledby="permiso-empresa"
            >
              <h2 id="permiso-empresa" className={classes.sectionTitle}>
                {t("empresas.detalle.permit")}
              </h2>
              {empresa.permisos.length > 0 ? (
                empresa.permisos.map((permiso, i) => (
                  <Fragment key={permiso.id}>
                    {i > 0 && <Divider my="md" />}
                    <Permiso
                      permiso={permiso}
                      onEliminar={
                        gestionaPermisos
                          ? () => {
                              setErrorEliminar(null);
                              setAEliminar(permiso);
                            }
                          : undefined
                      }
                    />
                  </Fragment>
                ))
              ) : (
                <span className={classes.vacio}>
                  {t("empresas.detalle.permitMissing")}
                </span>
              )}
            </section>
          </article>

          {!soloInformacion && (
            <Tabs defaultValue="encargados" keepMounted={false}>
              <Tabs.List aria-label={t("empresas.detalle.tabs.label")}>
                <Tabs.Tab value="encargados">
                  {t("empresas.detalle.tabs.managers")}
                </Tabs.Tab>
                <Tabs.Tab value="vehiculos">
                  {t("empresas.detalle.tabs.vehicles")}
                </Tabs.Tab>
                <Tabs.Tab value="choferes">
                  {t("empresas.detalle.tabs.drivers")}
                </Tabs.Tab>
                <Tabs.Tab value="guias">
                  {t("empresas.detalle.tabs.guides")}
                </Tabs.Tab>
              </Tabs.List>
              <Tabs.Panel value="encargados" pt="md">
                <TablaEncargadosEmpresa empresaId={id} />
              </Tabs.Panel>
              <Tabs.Panel value="vehiculos" pt="md">
                <TablaVehiculosEmpresa empresaId={id} />
              </Tabs.Panel>
              <Tabs.Panel value="choferes" pt="md">
                <TablaChoferesEmpresa empresaId={id} />
              </Tabs.Panel>
              <Tabs.Panel value="guias" pt="md">
                <TablaGuiasEmpresa empresaId={id} />
              </Tabs.Panel>
            </Tabs>
          )}
        </>
      )}

      <Modal
        opened={aEliminar !== null}
        onClose={() => !eliminando && setAEliminar(null)}
        title={t("empresas.permiso.deleteTitle")}
        centered
      >
        <Stack gap="md">
          <Text size="sm">
            {t("empresas.permiso.deleteBody", { codigo: aEliminar?.codigoValidacion ?? "" })}
          </Text>
          {errorEliminar && (
            <Alert color="red" variant="light" radius="md" role="alert">
              {t(errorEliminar)}
            </Alert>
          )}
          <Group justify="flex-end" gap="sm">
            <Button variant="default" disabled={eliminando} onClick={() => setAEliminar(null)}>
              {t("empresas.permiso.deleteCancel")}
            </Button>
            <Button color="red" loading={eliminando} onClick={confirmarEliminar}>
              {t("empresas.permiso.deleteConfirm")}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

/** Un permiso de la empresa; con onEliminar, además sus acciones (solo para el encargado). */
function Permiso({ permiso, onEliminar }: { permiso: DetallePermiso; onEliminar?: () => void }) {
  return (
    <dl className={classes.grid}>
      <Dato
        icono={<IconHash size={16} />}
        etiqueta={t("empresas.detalle.permitCode")}
        valor={permiso.codigoValidacion}
      />
      <Dato
        icono={<IconFileText size={16} />}
        etiqueta={t("empresas.detalle.permitExpiry")}
        valor={
          <Group gap="xs" component="span">
            {formatearFecha(permiso.fechaVencimiento)}
            <VigenciaBadge vencimiento={permiso.fechaVencimiento.slice(0, 10)} />
          </Group>
        }
      />
      <Dato
        icono={<IconFileText size={16} />}
        etiqueta={t("empresas.detalle.permitFile")}
        valor={
          permiso.urlArchivo ? (
            <Anchor href={permiso.urlArchivo} target="_blank" rel="noopener noreferrer">
              {permiso.nombreArchivo ?? permiso.urlArchivo}
            </Anchor>
          ) : undefined
        }
      />
      {onEliminar && (
        <Group justify="flex-end" align="flex-start">
          <Menu position="bottom-end" width={200} withinPortal>
            <Menu.Target>
              <ActionIcon
                variant="subtle"
                color="primary"
                className={classes.menu}
                aria-label={t("empresas.permiso.actions", { codigo: permiso.codigoValidacion })}
              >
                <IconDotsVertical size={18} />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item
                component={Link}
                href={`/empresa/permisos/${encodeURIComponent(permiso.id)}`}
                leftSection={<IconRefresh size={16} />}
              >
                {t("empresas.permiso.replace")}
              </Menu.Item>
              <Menu.Item c="red" leftSection={<IconTrash size={16} />} onClick={onEliminar}>
                {t("empresas.permiso.delete")}
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      )}
    </dl>
  );
}
