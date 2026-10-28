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
import { useObtenerEncargadoQuery } from "../../features/encargados/encargadosApi";
import { t } from "../../i18n";
import classes from "../choferes/DetalleChofer.module.css";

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
            {t("encargados.detail.notAvailable")}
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
  empresaId?: string;
};

export function DetalleEncargado({ id, empresaId }: Props) {
  const comoFuncionario = empresaId !== undefined;
  const { empresa } = useEmpresaActiva({ skip: comoFuncionario });
  const idEmpresa = empresaId ?? empresa?.id;
  const {
    data: encargado,
    isLoading,
    isError,
    error,
  } = useObtenerEncargadoQuery(
    { empresaId: idEmpresa ?? "", encargadoId: id },
    { skip: !idEmpresa },
  );
  const noEncontrado = isError && "status" in error && error.status === 404;

  return (
    <Stack gap="md" mt="md">
      <Link
        href={comoFuncionario ? `/empresas/${encodeURIComponent(empresaId)}` : "/encargados"}
        className={classes.volver}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {comoFuncionario ? t("encargados.detail.backToCompany") : t("encargados.detail.back")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {noEncontrado
            ? t("encargados.detail.notFound")
            : t("encargados.detail.error")}
        </Alert>
      )}

      {(isLoading || !idEmpresa) && !isError && (
        <Skeleton height={240} radius="md" />
      )}

      {encargado && (
        <>
          <article className={classes.card}>
            <header className={classes.hero}>
              <Avatar
                size={64}
                color="primary"
                variant="filled"
                name={`${encargado.nombre} ${encargado.apellido}`}
              />
              <div className={classes.heroInfo}>
                <Title order={2} size="h2" className={classes.nombre}>
                  {encargado.nombre} {encargado.apellido}
                </Title>
              </div>
            </header>

            <section
              className={classes.section}
              aria-labelledby="datos-usuario"
            >
              <h2 id="datos-usuario" className={classes.sectionTitle}>
                {t("encargados.detail.personalData")}
              </h2>
              <dl className={classes.grid}>
                <Dato
                  icono={<IconId size={16} />}
                  etiqueta={t("encargados.detail.ci")}
                  valor={encargado.ci}
                />
                <Dato
                  icono={<IconUser size={16} />}
                  etiqueta={t("encargados.detail.name")}
                  valor={encargado.nombre}
                />
                <Dato
                  icono={<IconUser size={16} />}
                  etiqueta={t("encargados.detail.surname")}
                  valor={encargado.apellido}
                />
                <Dato
                  icono={<IconMail size={16} />}
                  etiqueta={t("encargados.detail.email")}
                  valor={encargado.email}
                />
                <Dato
                  icono={<IconCalendar size={16} />}
                  etiqueta={t("encargados.detail.birthDate")}
                  valor={formatearFecha(encargado.fechaNacimiento)}
                />
              </dl>
            </section>
          </article>
        </>
      )}
    </Stack>
  );
}
