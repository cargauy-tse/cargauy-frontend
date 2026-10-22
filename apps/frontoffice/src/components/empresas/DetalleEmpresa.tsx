"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  ActionIcon,
  Alert,
  Anchor,
  Badge,
  Menu,
  Skeleton,
  Stack,
  Tabs,
  Title,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconBuilding,
  IconDotsVertical,
  IconFileText,
  IconHash,
  IconMapPin,
  IconTag,
  IconUpload,
} from "@tabler/icons-react";
import { useObtenerEmpresaQuery } from "../../features/empresas/empresasApi";
import { t } from "../../i18n";
import { formatearFecha } from "../guias/formulario";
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
              {soloInformacion && !empresa.fechaBaja && (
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
                    <Menu.Item component={Link} href="/empresa/permiso" leftSection={<IconUpload size={16} />}>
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
              {empresa.permiso ? (
                <dl className={classes.grid}>
                  <Dato
                    icono={<IconHash size={16} />}
                    etiqueta={t("empresas.detalle.permitCode")}
                    valor={empresa.permiso.codigoValidacion}
                  />
                  <Dato
                    icono={<IconFileText size={16} />}
                    etiqueta={t("empresas.detalle.permitExpiry")}
                    valor={formatearFecha(empresa.permiso.fechaVencimiento)}
                  />
                  <Dato
                    icono={<IconFileText size={16} />}
                    etiqueta={t("empresas.detalle.permitFile")}
                    valor={
                      empresa.permiso.urlArchivo ? (
                        <Anchor
                          href={empresa.permiso.urlArchivo}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {empresa.permiso.nombreArchivo ??
                            empresa.permiso.urlArchivo}
                        </Anchor>
                      ) : undefined
                    }
                  />
                </dl>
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
    </Stack>
  );
}
