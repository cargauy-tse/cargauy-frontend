"use client";

import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { Alert, Anchor, Badge, Divider, Group, Skeleton, Stack, Tabs, Title } from "@mantine/core";
import { IconArrowLeft, IconBuilding, IconFileText, IconHash, IconMapPin, IconTag } from "@tabler/icons-react";
import { useObtenerEmpresaQuery } from "../../features/empresas/empresasApi";
import { nombreRubro } from "../../features/empresas/rubros";
import type { DetallePermiso } from "../../features/empresas/types";
import { t } from "../../i18n";
import { formatearFecha } from "../guias/formulario";
import { VigenciaBadge } from "../vehiculos/VigenciaBadge";
import classes from "../choferes/DetalleChofer.module.css";
import { RubroBadge } from "./RubroBadge";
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

/**
 * Detalle de una empresa para la autoridad: lo mismo que ve el funcionario
 * (datos, permisos y sus encargados, vehículos, choferes y guías), de solo
 * lectura.
 */
export function DetalleEmpresa({ id }: { id: string }) {
  const {
    data: empresa,
    isLoading,
    isError,
    error,
  } = useObtenerEmpresaQuery(id);
  const noEncontrada = isError && "status" in error && error.status === 404;

  return (
    <Stack gap="md" mt="md">
      <Link href="/empresas" className={classes.volver}>
        <span
          style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
        >
          <IconArrowLeft size={18} />
          {t("empresas.detalle.back")}
        </span>
      </Link>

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
                    <Permiso permiso={permiso} />
                  </Fragment>
                ))
              ) : (
                <span className={classes.vacio}>
                  {t("empresas.detalle.permitMissing")}
                </span>
              )}
            </section>
          </article>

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
        </>
      )}
    </Stack>
  );
}

function Permiso({ permiso }: { permiso: DetallePermiso }) {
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
    </dl>
  );
}
