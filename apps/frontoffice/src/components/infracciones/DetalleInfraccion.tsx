"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { Alert, Button, Skeleton, Stack, Text, Title, Tooltip } from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";
import {
  useListarNotificacionesNoLeidasQuery,
  useMarcarNotificacionLeidaMutation,
  useObtenerInfraccionQuery,
} from "../../features/infracciones/infraccionesApi";
import { estaPorResolver, type DetalleInfraccion as Infraccion } from "../../features/infracciones/types";
import { t, type I18nKey } from "../../i18n";
import { esNoEncontrada, formatearFecha, formatearFechaDeInstante, formatearKg } from "../guias/formulario";
import { EstadoInfraccionBadge } from "./EstadoInfraccionBadge";
import classes from "./DetalleInfraccion.module.css";

const CAMPOS_KG = new Set(["pesoRegistrado", "pesoVehiculo", "capacidad", "toleranciaKg", "pesoMaximoPermitido", "exceso"]);

function Dato({ etiqueta, children, ancho }: { etiqueta: string; children: ReactNode; ancho?: boolean }) {
  return (
    <div className={`${classes.item} ${ancho ? classes.ancho : ""}`}>
      <dt>{etiqueta}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Fechas solo con el día; los números de peso en kg. */
function valorEvidencia(clave: string, valor: unknown): string {
  if (typeof valor === "string") {
    if (/^\d{4}-\d{2}-\d{2}T/.test(valor)) return formatearFechaDeInstante(valor);
    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return formatearFecha(valor);
    return valor;
  }
  if (typeof valor === "number") return CAMPOS_KG.has(clave) ? `${formatearKg(valor)} kg` : String(valor);
  return typeof valor === "object" ? JSON.stringify(valor) : String(valor);
}

function etiquetaEvidencia(clave: string): string {
  return (t(`infracciones.detalle.campos.${clave}` as I18nKey) as string | undefined) ?? clave;
}

function Contenido({ infraccion, comoFuncionario }: { infraccion: Infraccion; comoFuncionario: boolean }) {
  const evidencia = Object.entries(infraccion.evidencia ?? {}).filter(([, v]) => v !== null && v !== undefined);

  return (
    <article className={classes.card}>
      <header className={classes.hero}>
        <Title order={2} size="h2" className={classes.titulo}>
          {t(`infracciones.tipos.${infraccion.tipo}`) ?? infraccion.tipo}
        </Title>
        <EstadoInfraccionBadge estado={infraccion.estado} size="lg" />
      </header>

      <section className={classes.section} aria-labelledby="info-infraccion">
        <h2 id="info-infraccion" className={classes.sectionTitle}>{t("infracciones.detalle.info")}</h2>
        <dl className={classes.grid}>
          <Dato etiqueta={t("infracciones.detalle.empresa")}>{infraccion.empresaNombre}</Dato>
          {infraccion.matricula && <Dato etiqueta={t("infracciones.detalle.matricula")}>{infraccion.matricula}</Dato>}
          <Dato etiqueta={t("infracciones.detalle.creado")}>{formatearFechaDeInstante(infraccion.creado)}</Dato>
          {infraccion.limiteDescargo && (
            <Dato etiqueta={t("infracciones.detalle.limiteDescargo")}>{formatearFechaDeInstante(infraccion.limiteDescargo)}</Dato>
          )}
          {infraccion.resolucion && (
            <Dato ancho etiqueta={`${t("infracciones.detalle.resolucion")} · ${t("infracciones.detalle.resuelto", { fecha: formatearFechaDeInstante(infraccion.resolucion.resuelto) })}`}>
              {t(`infracciones.detalle.decision.${infraccion.resolucion.decision}`)}
              <br />
              <span className={classes.texto}>{infraccion.resolucion.fundamento}</span>
            </Dato>
          )}
        </dl>
      </section>

      <section className={classes.section} aria-labelledby="evidencia-infraccion">
        <h2 id="evidencia-infraccion" className={classes.sectionTitle}>{t("infracciones.detalle.evidencia")}</h2>
        {evidencia.length === 0 ? (
          <Text c="dimmed">{t("infracciones.detalle.sinEvidencia")}</Text>
        ) : (
          <dl className={classes.grid}>
            {evidencia.map(([clave, valor]) => (
              <Dato key={clave} etiqueta={etiquetaEvidencia(clave)}>{valorEvidencia(clave, valor)}</Dato>
            ))}
          </dl>
        )}
      </section>

      {infraccion.descargo && (
        <section className={classes.section} aria-labelledby="descargo-infraccion">
          <h2 id="descargo-infraccion" className={classes.sectionTitle}>{t("infracciones.detalle.descargo")}</h2>
          <dl className={classes.grid}>
            <Dato etiqueta={t("infracciones.detalle.descargoFecha")}>{formatearFechaDeInstante(infraccion.descargo.presentado)}</Dato>
            <Dato etiqueta={t("infracciones.detalle.descargoDescripcion")}>
              <span className={classes.texto}>{infraccion.descargo.descripcion}</span>
            </Dato>
          </dl>
        </section>
      )}

      {comoFuncionario ? (
        !infraccion.resolucion && (
          <section className={`${classes.section} ${classes.pie}`}>
            <Tooltip label={t("infracciones.funcionario.resolverNoDisponible")} disabled={estaPorResolver(infraccion)}>
              <span>
                <Button
                  component={Link}
                  href={`/funcionario/infracciones/${encodeURIComponent(infraccion.id)}/resolucion`}
                  disabled={!estaPorResolver(infraccion)}
                >
                  {t("infracciones.funcionario.resolverBoton")}
                </Button>
              </span>
            </Tooltip>
          </section>
        )
      ) : (
      <section className={`${classes.section} ${classes.pie}`}>
        <Tooltip label={t("infracciones.detalle.descargoNoDisponible")} disabled={infraccion.puedePresentarDescargo}>
          <span>
            <Button
              component={Link}
              href={`/infracciones/${encodeURIComponent(infraccion.id)}/descargo`}
              disabled={!infraccion.puedePresentarDescargo}
            >
              {t("infracciones.detalle.descargoBoton")}
            </Button>
          </span>
        </Tooltip>
  </section>

      )}

    </article>
  );
}

/** Detalle de una infracción; al abrirla se marca como vista (notificación leída). */
export function DetalleInfraccion({ id, comoFuncionario = false }: { id: string; comoFuncionario?: boolean }) {
  const { data: infraccion, isLoading, error } = useObtenerInfraccionQuery(id);
  const { data: noLeidas } = useListarNotificacionesNoLeidasQuery();
  const [marcarLeida] = useMarcarNotificacionLeidaMutation();

  const clave = (noLeidas ?? []).filter((n) => n.infraccionId === id).map((n) => n.id).join(",");
  useEffect(() => {
    // solo una vez cargado el detalle
    if (!infraccion || !clave) return;
    clave.split(",").forEach((nid) => void marcarLeida(nid));
  }, [infraccion, clave, marcarLeida]);

  return (
    <Stack mt="md" gap="md">
      <Link href={comoFuncionario ? "/funcionario/infracciones" : "/infracciones"} className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("infracciones.detalle.back")}
        </span>
      </Link>
      {isLoading && <Skeleton height={320} radius="md" aria-label={t("infracciones.detalle.loading")} />}
      {error && (
        <Alert color="red" variant="light" role="alert">
          {t(esNoEncontrada(error) ? "infracciones.detalle.notFound" : "infracciones.detalle.error")}
        </Alert>
      )}
      {infraccion && <Contenido infraccion={infraccion} comoFuncionario={comoFuncionario} />}
    </Stack>
  );
}
