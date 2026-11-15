"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Alert, Avatar, Skeleton, Stack, Title } from "@mantine/core";
import {
  IconArrowLeft,
  IconCalendar,
  IconId,
  IconMail,
  IconUser,
} from "@tabler/icons-react";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useObtenerChoferQuery } from "../../features/choferes/choferesApi";
import { t } from "../../i18n";
import { TablaGuiasAsignadas } from "../guias/TablaGuiasAsignadas";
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

type Props = {
  id: string;
  /** Vista de solo lectura del funcionario: la empresa viene de la ruta, no de la activa. */
  empresaId?: string;
};

export function DetalleChofer({ id, empresaId }: Props) {
  const comoFuncionario = empresaId !== undefined;
  const { empresa } = useEmpresaActiva({ skip: comoFuncionario });
  const idEmpresa = empresaId ?? empresa?.id;
  const {
    data: chofer,
    isLoading,
    isError,
    error,
  } = useObtenerChoferQuery(
    { empresaId: idEmpresa ?? "", choferId: id },
    { skip: !idEmpresa },
  );
  const noEncontrado = isError && "status" in error && error.status === 404;

  return (
    <Stack gap="md" mt="md">
      <Link
        href={comoFuncionario ? `/empresas/${encodeURIComponent(empresaId)}` : "/choferes"}
        className={classes.volver}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {comoFuncionario ? t("choferes.detail.backToCompany") : t("choferes.detail.back")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {noEncontrado
            ? t("choferes.detail.notFound")
            : t("choferes.detail.error")}
        </Alert>
      )}

      {(isLoading || !idEmpresa) && !isError && (
        <Skeleton height={240} radius="md" />
      )}

      {chofer && (
        <>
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

            <section
              className={classes.section}
              aria-labelledby="datos-usuario"
            >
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
          </article>
          <div style={{ marginTop: "var(--mantine-spacing-xl)" }}>
            <Title order={2} size="h3" mb="-0.5rem">
              {t("choferes.detail.guides")}
            </Title>
            <TablaGuiasAsignadas
              guias={chofer.guias}
              rutaGuias={comoFuncionario ? "/funcionario/guias" : undefined}
              conModificar={!comoFuncionario}
              columnasEncabezados={{
                rubro: t("choferes.detail.guideColumns.industry"),
                tipoCarga: t("choferes.detail.guideColumns.cargoType"),
                fecha: t("choferes.detail.guideColumns.date"),
                estado: t("choferes.detail.guideColumns.status"),
              }}
            />
          </div>
        </>
      )}
    </Stack>
  );
}
