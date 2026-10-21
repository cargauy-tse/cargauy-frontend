"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
  Avatar,
  Badge,
  Skeleton,
  Stack,
  Table,
  Title,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconCalendar,
  IconId,
  IconMail,
  IconUser,
} from "@tabler/icons-react";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useObtenerChoferQuery } from "../../features/choferes/choferesApi";
import type { I18nKey } from "../../i18n";
import { t } from "../../i18n";
import classes from "./DetalleChofer.module.css";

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
            {t("choferes.detail.notAvailable")}
          </span>
        )}
      </dd>
    </div>
  );
}

// Las fechas sin hora (yyyy-MM-dd) se interpretan como UTC; se formatean en UTC
// para que no se corran un día según la zona horaria.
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

// Los valores vienen del backend: si llega uno que no está en el diccionario, se muestra tal cual.
function traducir(clave: string, valor: string) {
  const texto = t(clave as I18nKey);
  return texto ?? valor;
}

export function DetalleChofer({ id }: { id: string }) {
  const router = useRouter();
  const { empresa } = useEmpresaActiva();
  const {
    data: chofer,
    isLoading,
    isError,
    error,
  } = useObtenerChoferQuery(
    { empresaId: empresa?.id ?? "", choferId: id },
    { skip: !empresa },
  );
  const noEncontrado = isError && "status" in error && error.status === 404;

  return (
    <Stack gap="md" mt="md">
      <Link href="/choferes" className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("choferes.detail.back")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {noEncontrado
            ? t("choferes.detail.notFound")
            : t("choferes.detail.error")}
        </Alert>
      )}

      {(isLoading || !empresa) && !isError && (
        <Skeleton height={240} radius="md" />
      )}

      {chofer && (
        <article className={classes.card}>
          <header className={classes.hero}>
            <Avatar
              size={64}
              color="primary"
              variant="filled"
              name={`${chofer.nombre} ${chofer.apellido}`}
            />
            <div className={classes.heroInfo}>
              <Title order={2} size="h2" className={classes.nombre}>
                {chofer.nombre} {chofer.apellido}
              </Title>
            </div>
          </header>

          <section className={classes.section} aria-labelledby="datos-usuario">
            <h2 id="datos-usuario" className={classes.sectionTitle}>
              {t("choferes.detail.personalData")}
            </h2>
            <dl className={classes.grid}>
              <Dato
                icono={<IconId size={16} />}
                etiqueta={t("choferes.detail.ci")}
                valor={chofer.ci}
              />
              <Dato
                icono={<IconUser size={16} />}
                etiqueta={t("choferes.detail.name")}
                valor={chofer.nombre}
              />
              <Dato
                icono={<IconUser size={16} />}
                etiqueta={t("choferes.detail.surname")}
                valor={chofer.apellido}
              />
              <Dato
                icono={<IconMail size={16} />}
                etiqueta={t("choferes.detail.email")}
                valor={chofer.email}
              />
              <Dato
                icono={<IconCalendar size={16} />}
                etiqueta={t("choferes.detail.birthDate")}
                valor={formatearFecha(chofer.fechaNacimiento)}
              />
            </dl>
          </section>

          <section className={classes.section} aria-labelledby="guias-chofer">
            <h2 id="guias-chofer" className={classes.sectionTitle}>
              {t("choferes.detail.guides")}
            </h2>
            {chofer.guias.length === 0 ? (
              <span className={classes.vacio}>
                {t("choferes.detail.noGuides")}
              </span>
            ) : (
              <Table.ScrollContainer minWidth={520}>
                <Table verticalSpacing="xs" highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>
                        {t("choferes.detail.guideColumns.industry")}
                      </Table.Th>
                      <Table.Th>
                        {t("choferes.detail.guideColumns.cargoType")}
                      </Table.Th>
                      <Table.Th>
                        {t("choferes.detail.guideColumns.weight")}
                      </Table.Th>
                      <Table.Th>
                        {t("choferes.detail.guideColumns.date")}
                      </Table.Th>
                      <Table.Th>
                        {t("choferes.detail.guideColumns.status")}
                      </Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {chofer.guias.map((g) => (
                      <Table.Tr
                        key={g.id}
                        onClick={() =>
                          router.push(`/guias/${encodeURIComponent(g.id)}`)
                        }
                        style={{ cursor: "pointer" }}
                      >
                        <Table.Td>
                          {traducir(
                            `guias.alta.rubros.${g.rubroCliente}`,
                            g.rubroCliente,
                          )}
                        </Table.Td>
                        <Table.Td>
                          {traducir(
                            `guias.alta.tiposCarga.${g.tipoCarga}`,
                            g.tipoCarga,
                          )}
                        </Table.Td>
                        <Table.Td>
                          {Number(g.pesoCarga).toLocaleString("es-UY")}
                        </Table.Td>
                        <Table.Td>
                          <Link
                            href={`/guias/${encodeURIComponent(g.id)}`}
                            onClick={(e) => e.stopPropagation()}
                            style={{ color: "inherit", textDecoration: "none" }}
                          >
                            {formatearFecha(g.fecha)}
                          </Link>
                        </Table.Td>
                        <Table.Td>
                          <Badge variant="light" radius="sm">
                            {traducir(
                              `guias.alta.estados.${g.estado}`,
                              g.estado,
                            )}
                          </Badge>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            )}
          </section>
        </article>
      )}
    </Stack>
  );
}
