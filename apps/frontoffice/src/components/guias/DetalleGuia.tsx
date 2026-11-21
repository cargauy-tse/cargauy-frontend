"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Alert,
  ActionIcon,
  Avatar,
  Button,
  Group,
  Menu,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Timeline,
  Title,
  Tooltip,
  useMantineTheme,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconBriefcase,
  IconBuilding,
  IconCalendarEvent,
  IconDotsVertical,
  IconFlag,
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
import {
  GoogleMap,
  GoogleMapsProvider,
  type MapMarkerItem,
  type MapDot,
} from "@cargauy/google-maps";
import { useObtenerEmpresaQuery } from "../../features/empresas/empresasApi";
import {
  useEventosGuiaQuery,
  useObtenerGuiaQuery,
  useRecorridoGuiaQuery,
  useRutaGuiaQuery,
} from "../../features/guias/guiasApi";
import type {
  DetalleGuia as Guia,
  EventoViaje,
  TipoEventoViaje,
} from "../../features/guias/types";
import { t, type I18nKey } from "../../i18n";
import { EstadoGuiaBadge } from "./EstadoGuiaBadge";
import {
  esModificable,
  esNoEncontrada,
  formatearDuracion,
  formatearFecha,
  formatearFechaHora,
  formatearKg,
  formatearKm,
  nombreChofer,
} from "./formulario";
import classes from "./DetalleGuia.module.css";

const ICONOS_EVENTO: Record<TipoEventoViaje, { icono: Icon; color: string }> = {
  INICIO: { icono: IconPlayerPlay, color: "teal" },
  // no "primary": en el mapa se confunden con la ruta
  CARGA: { icono: IconPackageImport, color: "secondary" },
  DESCARGA: { icono: IconPackageExport, color: "secondary" },
  INCIDENTE: { icono: IconAlertTriangle, color: "orange" },
  FIN: { icono: IconFlag, color: "gray" },
};

function Dato({
  icono,
  etiqueta,
  children,
}: {
  icono: ReactNode;
  etiqueta: string;
  children?: ReactNode;
}) {
  return (
    <div className={classes.item}>
      <dt>
        {icono}
        {etiqueta}
      </dt>
      <dd>
        {children ?? (
          <span className={classes.vacio}>{t("guias.listado.unassigned")}</span>
        )}
      </dd>
    </div>
  );
}

function Coordenadas({
  latitud,
  longitud,
}: {
  latitud: number;
  longitud: number;
}) {
  return (
    <span className={classes.coordenadas}>
      {t("guias.detalle.coordinates", {
        latitud: latitud.toFixed(4),
        longitud: longitud.toFixed(4),
      })}
    </span>
  );
}

const idMarcadorEvento = (eventoId: string) => `evento-${eventoId}`;

function MapaRecorrido({ guia }: { guia: Guia }) {
  const theme = useMantineTheme();
  const color = theme.colors[theme.primaryColor][theme.primaryShade as number];
  const origen = {
    latitude: guia.ubicacionOrigen.latitud,
    longitude: guia.ubicacionOrigen.longitud,
  };
  const destino = {
    latitude: guia.ubicacionDestino.latitud,
    longitude: guia.ubicacionDestino.longitud,
  };
  // comparte la cache (y el polling) con la línea de tiempo de eventos
  const { data: eventos = [] } = useEventosGuiaQuery(guia.id);
  const [eventoAbiertoId, setEventoAbiertoId] = useState<string | null>(null);
  const eventoAbierto = eventos.find((e) => e.id === eventoAbiertoId);
  const marcadores: MapMarkerItem[] = [
    { id: "origen", location: origen, color, title: guia.origen },
    { id: "destino", location: destino, color, title: guia.destino },
    // los eventos con ubicación, del color de su tipo en la línea de tiempo
    ...eventos.flatMap((e) =>
      e.ubicacion
        ? [
            {
              id: idMarcadorEvento(e.id),
              location: {
                latitude: e.ubicacion.latitud,
                longitude: e.ubicacion.longitud,
              },
              color:
                theme.colors[ICONOS_EVENTO[e.tipo].color][
                  theme.primaryShade as number
                ],
              title: [
                t(`guias.detalle.events.tipos.${e.tipo}` as I18nKey),
                formatearFechaHora(e.timestamp),
              ].join(" · "),
            },
          ]
        : [],
    ),
  ];
  const ruta = useRutaGuiaQuery(guia.id);
  // la guardada; las guías anteriores a que se guardaran las rutas (404) la calculan acá
  const rutaEsperada = ruta.data
    ? { encodedPath: ruta.data.polilinea, color }
    : ruta.isError
      ? { origin: origen, destination: destino, color }
      : undefined;
  // sin recorrido (404: el viaje no empezó o no hay posiciones) solo se ve la ruta esperada
  const { data: recorrido } = useRecorridoGuiaQuery(guia.id, {
    skip: guia.estado !== "EN_CURSO" && guia.estado !== "FINALIZADA",
    pollingInterval: guia.estado === "EN_CURSO" ? 60_000 : 0,
  });
  const shade = theme.primaryShade as number;
  const colorEnRuta = theme.colors.green[shade];
  const colorFueraDeRuta = theme.colors.red[shade];
  // sin unirlas: una recta entre posiciones GPS no sigue las calles
  const posiciones: MapDot[] = (recorrido?.posiciones ?? []).map((p, i) => ({
    id: `posicion-${i}`,
    location: { latitude: p.latitud, longitude: p.longitud },
    color: p.fueraDeRuta ? colorFueraDeRuta : colorEnRuta,
    title: [
      formatearFechaHora(p.timestamp),
      p.fueraDeRuta && t("guias.detalle.legend.offRoute"),
    ]
      .filter(Boolean)
      .join(" · "),
  }));

  return (
    <GoogleMapsProvider>
      <div
        className={classes.mapa}
        role="region"
        aria-label={t("guias.detalle.map")}
      >
        <GoogleMap
          className={classes.mapaInterno}
          markers={marcadores}
          route={rutaEsperada}
          dots={posiciones}
          onMarkerClick={(id) => {
            const evento = eventos.find((e) => idMarcadorEvento(e.id) === id);
            if (evento) setEventoAbiertoId(evento.id);
          }}
          infoWindow={
            eventoAbierto && {
              markerId: idMarcadorEvento(eventoAbierto.id),
              header: (
                <Text fw={700}>
                  {t(
                    `guias.detalle.events.tipos.${eventoAbierto.tipo}` as I18nKey,
                  )}
                </Text>
              ),
              content: <Evento evento={eventoAbierto} />,
              onClose: () => setEventoAbiertoId(null),
            }
          }
        />
      </div>
      {recorrido && (
        <Group gap="lg" mt="xs" pl="md">
          {rutaEsperada && (
            <Referencia color={color}>{t("guias.detalle.legend.expected")}</Referencia>
          )}
          {recorrido.posiciones.some((p) => !p.fueraDeRuta) && (
            <Referencia color={colorEnRuta}>{t("guias.detalle.legend.onRoute")}</Referencia>
          )}
          {recorrido.posiciones.some((p) => p.fueraDeRuta) && (
            <Referencia color={colorFueraDeRuta}>{t("guias.detalle.legend.offRoute")}</Referencia>
          )}
        </Group>
      )}
    </GoogleMapsProvider>
  );
}

function Referencia({ color, children }: { color: string; children: string }) {
  return (
    <Group gap={6} wrap="nowrap">
      <span className={classes.referencia} style={{ backgroundColor: color }} aria-hidden />
      <Text size="sm">{children}</Text>
    </Group>
  );
}

/** Distancia recorrida según el tracking; nada si el viaje no tiene recorrido. */
function RecorridoReal({ guia }: { guia: Guia }) {
  const { data: recorrido } = useRecorridoGuiaQuery(guia.id, {
    skip: guia.estado !== "EN_CURSO" && guia.estado !== "FINALIZADA",
    pollingInterval: guia.estado === "EN_CURSO" ? 60_000 : 0,
  });
  if (!recorrido) return null;
  return (
    <Dato icono={<IconRoute size={16} />} etiqueta={t("guias.detalle.actualRoute")}>
      {t(
        recorrido.enCurso
          ? "guias.detalle.actualRouteDistanceSoFar"
          : "guias.detalle.actualRouteDistance",
        { distancia: formatearKm(recorrido.distanciaKm) },
      )}
    </Dato>
  );
}

/** Distancia y duración de la ruta guardada; nada si la guía no tiene. */
function RutaEsperada({ guiaId }: { guiaId: string }) {
  const { data: ruta } = useRutaGuiaQuery(guiaId);
  if (!ruta) return null;
  return (
    <Dato icono={<IconRoute size={16} />} etiqueta={t("guias.detalle.route")}>
      {t("guias.detalle.routeEstimate", {
        distancia: formatearKm(ruta.distanciaKm),
        duracion: formatearDuracion(ruta.duracionSegundos),
      })}
    </Dato>
  );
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
            <a
              key={f.url}
              href={f.url}
              target="_blank"
              rel="noopener noreferrer"
              className={classes.enlace}
            >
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
  const eventos = useEventosGuiaQuery(guia.id, {
    pollingInterval: enCurso ? 60_000 : 0,
  });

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
        <Timeline
          active={eventos.data.length - 1}
          bulletSize={28}
          lineWidth={2}
        >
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

/**
 * Detalle de una guía, con sus eventos si el viaje ya empezó. El funcionario la
 * ve de solo lectura, con un acceso a la empresa dueña; sus enlaces al vehículo
 * y al chofer van a las vistas de la empresa.
 */
export function DetalleGuia({
  id,
  comoFuncionario = false,
}: {
  id: string;
  comoFuncionario?: boolean;
}) {
  const {
    data: guia,
    isLoading,
    isError,
    error,
    refetch,
  } = useObtenerGuiaQuery(id, {
    refetchOnMountOrArgChange: true,
  });

  const { data: empresa } = useObtenerEmpresaQuery(guia?.empresaId ?? "", {
    skip: !comoFuncionario || !guia,
  });
  const rutaListado = comoFuncionario ? "/funcionario/guias" : "/guias";
  const rutaModificar = `/guias/${encodeURIComponent(id)}/modificar`;
  const rutaEmpresa = comoFuncionario && guia
    ? `/empresas/${encodeURIComponent(guia.empresaId)}`
    : "";
  const modificable = guia ? esModificable(guia) : false;
  const chofer = guia ? nombreChofer(guia) : null;
  const conEventos =
    guia?.estado === "EN_CURSO" || guia?.estado === "FINALIZADA";

  return (
    <Stack gap="md" mt="md">
      <Link href={rutaListado} className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("guias.detalle.back")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          <Stack gap="sm" align="flex-start">
            <Text size="sm">
              {esNoEncontrada(error)
                ? t("guias.detalle.notFound")
                : t("guias.detalle.error")}
            </Text>
            {!esNoEncontrada(error) && (
              <Button
                variant="light"
                color="red"
                size="xs"
                onClick={() => refetch()}
              >
                {t("guias.detalle.retry")}
              </Button>
            )}
          </Stack>
        </Alert>
      )}

      {isLoading && (
        <Skeleton
          height={320}
          radius="md"
          aria-label={t("guias.detalle.loading")}
        />
      )}

      {guia && (
        <article className={classes.card}>
          <header className={classes.hero}>
            <Avatar size={64} color="primary" variant="filled">
              <IconRoute size={32} />
            </Avatar>
            <div className={classes.heroInfo}>
              <Title order={2} size="h2" className={classes.titulo}>
                {formatearFecha(guia.fecha)}
              </Title>
              <div className={classes.heroMeta}>
                <EstadoGuiaBadge estado={guia.estado} size="lg" />
              </div>
            </div>
            {!comoFuncionario && (
              <Menu position="bottom-end" width={200} withinPortal>
                <Menu.Target>
                  <ActionIcon
                    variant="subtle"
                    color="primary"
                    size="lg"
                    className={classes.menu}
                    aria-label={t("guias.detalle.actionsMenu")}
                  >
                    <IconDotsVertical size={22} />
                  </ActionIcon>
                </Menu.Target>
                <Menu.Dropdown>
                  <Tooltip
                    label={t("guias.detalle.lockedTitle")}
                    disabled={modificable}
                    position="left"
                    withinPortal
                  >
                    <div>
                      {modificable ? (
                        <Menu.Item
                          component={Link}
                          href={rutaModificar}
                          leftSection={<IconPencil size={16} />}
                        >
                          {t("guias.detalle.modify")}
                        </Menu.Item>
                      ) : (
                        <Menu.Item
                          disabled
                          style={{ cursor: "not-allowed" }}
                          leftSection={<IconPencil size={16} />}
                        >
                          {t("guias.detalle.modify")}
                        </Menu.Item>
                      )}
                    </div>
                  </Tooltip>
                </Menu.Dropdown>
              </Menu>
            )}
          </header>

          <MapaRecorrido guia={guia} />

          <section className={classes.section} aria-labelledby="datos-viaje">
            <h2 id="datos-viaje" className={classes.sectionTitle}>
              {t("guias.detalle.trip")}
            </h2>
            <dl className={classes.grid}>
              {comoFuncionario && (
                <Dato
                  icono={<IconBuilding size={16} />}
                  etiqueta={t("guias.detalle.empresa")}
                >
                  {empresa?.nombre ?? "—"}
                  <br />
                  <Link
                    href={`/empresas/${encodeURIComponent(guia.empresaId)}`}
                    className={classes.enlace}
                  >
                    {t("guias.detalle.viewCompany")}
                  </Link>
                </Dato>
              )}
              <Dato
                icono={<IconCalendarEvent size={16} />}
                etiqueta={t("guias.detalle.fecha")}
              >
                {formatearFecha(guia.fecha)}
              </Dato>
              <Dato
                icono={<IconMapPin size={16} />}
                etiqueta={t("guias.detalle.origen")}
              >
                {guia.origen}
                <Coordenadas {...guia.ubicacionOrigen} />
              </Dato>
              <Dato
                icono={<IconMapPin size={16} />}
                etiqueta={t("guias.detalle.destino")}
              >
                {guia.destino}
                <Coordenadas {...guia.ubicacionDestino} />
              </Dato>
              <RutaEsperada guiaId={guia.id} />
              <RecorridoReal guia={guia} />
            </dl>
          </section>

          <section className={classes.section} aria-labelledby="datos-carga">
            <h2 id="datos-carga" className={classes.sectionTitle}>
              {t("guias.detalle.load")}
            </h2>
            <dl className={classes.grid}>
              <Dato
                icono={<IconBriefcase size={16} />}
                etiqueta={t("guias.detalle.rubroCliente")}
              >
                {t(`guias.alta.rubros.${guia.rubroCliente}` as I18nKey)}
              </Dato>
              <Dato
                icono={<IconPackage size={16} />}
                etiqueta={t("guias.detalle.tipoCarga")}
              >
                {t(`guias.alta.tiposCarga.${guia.tipoCarga}` as I18nKey)}
              </Dato>
              <Dato
                icono={<IconWeight size={16} />}
                etiqueta={t("guias.detalle.pesoCarga")}
              >
                {`${formatearKg(guia.pesoCarga)} kg`}
              </Dato>
            </dl>
          </section>

          <section
            className={classes.section}
            aria-labelledby="datos-asignacion"
          >
            <h2 id="datos-asignacion" className={classes.sectionTitle}>
              {t("guias.detalle.assignment")}
            </h2>
            <dl className={classes.grid}>
              <Dato
                icono={<IconTruck size={16} />}
                etiqueta={t("guias.detalle.vehicle")}
              >
                {guia.vehiculoId && (
                  <>
                    <span className={classes.plate}>
                      {guia.vehiculoMatricula ?? "—"}
                    </span>
                    <br />
                    <Link
                      href={`${rutaEmpresa}/vehiculos/${encodeURIComponent(guia.vehiculoId)}`}
                      className={classes.enlace}
                    >
                      {t("guias.detalle.viewVehicle")}
                    </Link>
                  </>
                )}
              </Dato>
              <Dato
                icono={<IconSteeringWheel size={16} />}
                etiqueta={t("guias.detalle.driver")}
              >
                {chofer && guia.choferId && (
                  <>
                    {chofer}
                    <br />
                    <Link
                      href={`${rutaEmpresa}/choferes/${encodeURIComponent(guia.choferId)}`}
                      className={classes.enlace}
                    >
                      {t("guias.detalle.viewDriver")}
                    </Link>
                  </>
                )}
              </Dato>
            </dl>
          </section>

          {conEventos && <EventosDelViaje guia={guia} />}

          <footer className={classes.pie}>
            <ThemeIcon
              size="xs"
              variant="transparent"
              color="gray"
              mr={4}
              aria-hidden
            >
              <IconCalendarEvent size={12} />
            </ThemeIcon>
            {t("guias.detalle.created", {
              fecha: formatearFechaHora(guia.creado),
            })}
          </footer>
        </article>
      )}
    </Stack>
  );
}
