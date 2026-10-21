"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Alert,
  Avatar,
  Button,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Timeline,
  Title,
  VisuallyHidden,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconBriefcase,
  IconCalendarEvent,
  IconFlag,
  IconLock,
  IconMapPin,
  IconPackage,
  IconPackageExport,
  IconPackageImport,
  IconPencil,
  IconPlayerPlay,
  IconRoute,
  IconSteeringWheel,
  IconTruck,
  IconWeight,
  type Icon,
} from "@tabler/icons-react";
import { useEventosGuiaQuery, useObtenerGuiaQuery } from "../../features/guias/guiasApi";
import type { DetalleGuia as Guia, EventoViaje, TipoEventoViaje } from "../../features/guias/types";
import { t, type I18nKey } from "../../i18n";
import { EstadoGuiaBadge } from "./EstadoGuiaBadge";
import {
  esModificable,
  esNoEncontrada,
  formatearFecha,
  formatearFechaHora,
  formatearKg,
  nombreChofer,
} from "./formulario";
import classes from "./DetalleGuia.module.css";

const ICONOS_EVENTO: Record<TipoEventoViaje, { icono: Icon; color: string }> = {
  INICIO: { icono: IconPlayerPlay, color: "teal" },
  CARGA: { icono: IconPackageImport, color: "primary" },
  DESCARGA: { icono: IconPackageExport, color: "primary" },
  INCIDENTE: { icono: IconAlertTriangle, color: "orange" },
  FIN: { icono: IconFlag, color: "gray" },
};

function Dato({ icono, etiqueta, children }: { icono: ReactNode; etiqueta: string; children?: ReactNode }) {
  return (
    <div className={classes.item}>
      <dt>
        {icono}
        {etiqueta}
      </dt>
      <dd>{children ?? <span className={classes.vacio}>{t("guias.listado.unassigned")}</span>}</dd>
    </div>
  );
}

function Coordenadas({ latitud, longitud }: { latitud: number; longitud: number }) {
  return (
    <span className={classes.coordenadas}>
      {t("guias.detalle.coordinates", { latitud: latitud.toFixed(4), longitud: longitud.toFixed(4) })}
    </span>
  );
}

/** Por qué ya no se puede modificar, o null si se puede. */
function motivoBloqueo(guia: Guia): string | null {
  if (esModificable(guia)) return null;
  if (guia.estado === "EN_CURSO" || guia.estado === "FINALIZADA" || guia.estado === "NO_REALIZADA") {
    return t(`guias.detalle.locked.${guia.estado}`);
  }
  return t("guias.detalle.locked.FECHA_PASADA");
}

function Evento({ evento }: { evento: EventoViaje }) {
  const fotos = evento.archivos ?? [];
  return (
    <Stack gap={2}>
      <Text size="sm" c="dimmed">
        {formatearFechaHora(evento.timestamp)}
      </Text>
      {evento.peso != null && (
        <Text size="sm" fw={600}>
          {t("guias.detalle.events.weight", { peso: formatearKg(evento.peso) })}
        </Text>
      )}
      {evento.descripcion && <Text size="sm">{evento.descripcion}</Text>}
      {fotos.length > 0 && (
        <div className={classes.fotos}>
          {fotos.map((f, i) => (
            <a key={f.url} href={f.url} target="_blank" rel="noopener noreferrer" className={classes.enlace}>
              {f.nombre ?? t("guias.detalle.events.photo", { n: i + 1 })}
            </a>
          ))}
        </div>
      )}
      {evento.autogenerado && (
        <Text size="xs" c="dimmed" fs="italic">
          {t("guias.detalle.events.system")}
        </Text>
      )}
    </Stack>
  );
}

function EventosDelViaje({ guia }: { guia: Guia }) {
  const enCurso = guia.estado === "EN_CURSO";
  // mientras el viaje está en curso el chofer sigue registrando eventos
  const eventos = useEventosGuiaQuery(guia.id, { pollingInterval: enCurso ? 60_000 : 0 });

  return (
    <section className={classes.section} aria-labelledby="eventos-guia">
      <h2 id="eventos-guia" className={classes.sectionTitle}>
        {t("guias.detalle.events.title")}
      </h2>
      {eventos.isLoading ? (
        <Skeleton height={96} radius="md" />
      ) : eventos.isError ? (
        <Alert color="red" variant="light" role="alert">
          {t("guias.detalle.events.error")}
        </Alert>
      ) : !eventos.data?.length ? (
        <Text c="dimmed">{t("guias.detalle.events.empty")}</Text>
      ) : (
        <Timeline active={eventos.data.length - 1} bulletSize={28} lineWidth={2}>
          {eventos.data.map((e) => {
            const { icono: IconoEvento, color } = ICONOS_EVENTO[e.tipo];
            return (
              <Timeline.Item
                key={e.id}
                color={color}
                bullet={<IconoEvento size={15} />}
                title={t(`guias.detalle.events.tipos.${e.tipo}` as I18nKey)}
              >
                <Evento evento={e} />
              </Timeline.Item>
            );
          })}
        </Timeline>
      )}
    </section>
  );
}

/** Detalle de una guía de la empresa, con sus eventos si el viaje ya empezó. */
export function DetalleGuia({ id }: { id: string }) {
  const { data: guia, isLoading, isError, error, refetch } = useObtenerGuiaQuery(id, {
    refetchOnMountOrArgChange: true,
  });

  const rutaModificar = `/guias/${encodeURIComponent(id)}/modificar`;
  const bloqueo = guia ? motivoBloqueo(guia) : null;
  const chofer = guia ? nombreChofer(guia) : null;
  const conEventos = guia?.estado === "EN_CURSO" || guia?.estado === "FINALIZADA";

  return (
    <Stack gap="md" mt="md">
      <Link href="/guias" className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("guias.detalle.back")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          <Stack gap="sm" align="flex-start">
            <Text size="sm">{esNoEncontrada(error) ? t("guias.detalle.notFound") : t("guias.detalle.error")}</Text>
            {!esNoEncontrada(error) && (
              <Button variant="light" color="red" size="xs" onClick={() => refetch()}>
                {t("guias.detalle.retry")}
              </Button>
            )}
          </Stack>
        </Alert>
      )}

      {isLoading && <Skeleton height={320} radius="md" aria-label={t("guias.detalle.loading")} />}

      {guia && (
        <article className={classes.card}>
          <header className={classes.hero}>
            <Avatar size={64} color="primary" variant="filled">
              <IconRoute size={32} />
            </Avatar>
            <div className={classes.heroInfo}>
              <Title order={2} size="h2" className={classes.recorrido}>
                {guia.origen}
                <IconArrowRight size={24} aria-hidden />
                <VisuallyHidden>{t("guias.listado.to")}</VisuallyHidden>
                {guia.destino}
              </Title>
              <div className={classes.heroMeta}>
                <Text fw={600}>{formatearFecha(guia.fecha)}</Text>
                <EstadoGuiaBadge estado={guia.estado} size="lg" />
              </div>
            </div>
            {!bloqueo && (
              <Button
                component={Link}
                href={rutaModificar}
                variant="light"
                leftSection={<IconPencil size={16} />}
                className={classes.acciones}
              >
                {t("guias.detalle.modify")}
              </Button>
            )}
          </header>

          {guia.estado === "INCOMPLETA" && !bloqueo && (
            <Alert
              color="yellow"
              variant="light"
              radius={0}
              icon={<IconAlertTriangle />}
              title={t("guias.detalle.incompleteTitle")}
            >
              <Stack gap="xs" align="flex-start">
                <Text size="sm">{t("guias.detalle.incomplete")}</Text>
                <Button component={Link} href={rutaModificar} size="xs" variant="white" color="yellow">
                  {t("guias.detalle.assign")}
                </Button>
              </Stack>
            </Alert>
          )}

          {bloqueo && guia.estado !== "FINALIZADA" && (
            <Alert color="gray" variant="light" radius={0} icon={<IconLock />} title={t("guias.detalle.lockedTitle")}>
              {bloqueo}
            </Alert>
          )}

          <section className={classes.section} aria-labelledby="datos-viaje">
            <h2 id="datos-viaje" className={classes.sectionTitle}>
              {t("guias.detalle.trip")}
            </h2>
            <dl className={classes.grid}>
              <Dato icono={<IconCalendarEvent size={16} />} etiqueta={t("guias.detalle.fecha")}>
                {formatearFecha(guia.fecha)}
              </Dato>
              <Dato icono={<IconMapPin size={16} />} etiqueta={t("guias.detalle.origen")}>
                {guia.origen}
                <Coordenadas {...guia.ubicacionOrigen} />
              </Dato>
              <Dato icono={<IconMapPin size={16} />} etiqueta={t("guias.detalle.destino")}>
                {guia.destino}
                <Coordenadas {...guia.ubicacionDestino} />
              </Dato>
            </dl>
          </section>

          <section className={classes.section} aria-labelledby="datos-carga">
            <h2 id="datos-carga" className={classes.sectionTitle}>
              {t("guias.detalle.load")}
            </h2>
            <dl className={classes.grid}>
              <Dato icono={<IconBriefcase size={16} />} etiqueta={t("guias.detalle.rubroCliente")}>
                {t(`guias.alta.rubros.${guia.rubroCliente}` as I18nKey)}
              </Dato>
              <Dato icono={<IconPackage size={16} />} etiqueta={t("guias.detalle.tipoCarga")}>
                {t(`guias.alta.tiposCarga.${guia.tipoCarga}` as I18nKey)}
              </Dato>
              <Dato icono={<IconWeight size={16} />} etiqueta={t("guias.detalle.pesoCarga")}>
                {`${formatearKg(guia.pesoCarga)} kg`}
              </Dato>
            </dl>
          </section>

          <section className={classes.section} aria-labelledby="datos-asignacion">
            <h2 id="datos-asignacion" className={classes.sectionTitle}>
              {t("guias.detalle.assignment")}
            </h2>
            <dl className={classes.grid}>
              <Dato icono={<IconTruck size={16} />} etiqueta={t("guias.detalle.vehicle")}>
                {guia.vehiculoId && (
                  <>
                    <span className={classes.plate}>{guia.vehiculoMatricula ?? "—"}</span>{" "}
                    <Link href={`/vehiculos/${encodeURIComponent(guia.vehiculoId)}`} className={classes.enlace}>
                      {t("guias.detalle.viewVehicle")}
                    </Link>
                  </>
                )}
              </Dato>
              <Dato icono={<IconSteeringWheel size={16} />} etiqueta={t("guias.detalle.driver")}>
                {chofer}
              </Dato>
            </dl>
          </section>

          {conEventos && <EventosDelViaje guia={guia} />}

          <footer className={classes.pie}>
            <ThemeIcon size="xs" variant="transparent" color="gray" mr={4} aria-hidden>
              <IconCalendarEvent size={12} />
            </ThemeIcon>
            {t("guias.detalle.created", { fecha: formatearFechaHora(guia.creado) })}
          </footer>
        </article>
      )}
    </Stack>
  );
}
