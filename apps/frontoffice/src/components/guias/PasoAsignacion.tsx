"use client";

import { useEffect } from "react";
import {
  Alert,
  Anchor,
  Badge,
  Box,
  Button,
  Group,
  Paper,
  Radio,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconCalendarEvent,
  IconInfoCircle,
  IconPencil,
  IconSteeringWheel,
  IconTruck,
  type Icon,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import {
  useChoferesDisponiblesQuery,
  useVehiculosDisponiblesQuery,
} from "../../features/guias/guiasApi";
import type {
  ChoferDisponible,
  ConsultaDisponibilidad,
  EmpresaResumen,
  VehiculoDisponible,
} from "../../features/guias/types";
import { t } from "../../i18n";
import {
  formatearFecha,
  formatearKg,
  mensajeDeError,
  reemplazar,
  type ValoresGuia,
} from "./formulario";
import classes from "./AltaGuia.module.css";

type Props = {
  consulta: ConsultaDisponibilidad;
  valores: ValoresGuia;
  /** Solo si el encargado tiene más de una empresa. */
  empresa?: EmpresaResumen;
  vehiculo: VehiculoDisponible | null;
  chofer: ChoferDisponible | null;
  onVehiculo: (vehiculo: VehiculoDisponible | null) => void;
  onChofer: (chofer: ChoferDisponible | null) => void;
  onCambiarFecha: () => void;
  onEditar: () => void;
  /** Código del último error al guardar: si la disponibilidad cambió, se vuelve a consultar. */
  errorGuardado?: string;
  /**
   * Al modificar: lo que la guía ya tenía asignado, para seleccionarlo cuando
   * llegue la disponibilidad si sigue estando en la lista.
   */
  pendientes?: { vehiculoId: string | null; choferId: string | null };
  /** Se llama una vez por cada pendiente, con si seguía disponible o no. */
  onPendienteResuelto?: (cual: "vehiculo" | "chofer", disponible: boolean) => void;
};

const ERRORES_DE_DISPONIBILIDAD = [
  "CAPACIDAD_EXCEDIDA",
  "ITV_NO_VIGENTE",
  "PNC_NO_VIGENTE",
  "VEHICULO_NO_ENCONTRADO",
  "CHOFER_NO_ENCONTRADO",
];

function Columna({
  icon: ColumnaIcon,
  titulo,
  ayuda,
  children,
}: {
  icon: Icon;
  titulo: string;
  ayuda: string;
  children: ReactNode;
}) {
  return (
    <Paper withBorder p="lg" radius="md" className={classes.card}>
      <Group gap="md" mb="md" wrap="nowrap" align="flex-start">
        <Box className={classes.sectionIcon} aria-hidden>
          <ColumnaIcon size={24} />
        </Box>
        <Box>
          <Title order={2} size="h4">
            {titulo}
          </Title>
          <Text size="sm" c="dimmed">
            {ayuda}
          </Text>
        </Box>
      </Group>
      {children}
    </Paper>
  );
}

function SinDisponibles({
  titulo,
  texto,
  onCambiarFecha,
}: {
  titulo: string;
  texto: string;
  /** Si cambiar la fecha puede dar otro resultado. */
  onCambiarFecha?: () => void;
}) {
  return (
    <Alert color="yellow" icon={<IconAlertTriangle />} title={titulo}>
      <Stack gap="sm" align="flex-start">
        <Text size="sm">{texto}</Text>
        {onCambiarFecha && (
          <Button
            variant="default"
            size="xs"
            leftSection={<IconCalendarEvent size={16} />}
            onClick={onCambiarFecha}
          >
            {t("guias.alta.assignment.changeDate")}
          </Button>
        )}
      </Stack>
    </Alert>
  );
}

/** Marca en la tarjeta de un vehículo o chofer que ya tiene viajes ese día. */
function BadgeOcupado({ viajes }: { viajes: number }) {
  if (viajes === 0) return null;
  return (
    <Badge color="yellow" variant="light" size="sm" className={classes.busyBadge}>
      {viajes === 1
        ? t("guias.alta.assignment.busyBadge")
        : reemplazar(t("guias.alta.assignment.busyBadgeMany"), { n: String(viajes) })}
    </Badge>
  );
}

/** Cartel al elegir un vehículo o chofer que ya tiene viajes ese día: se puede asignar igual. */
function AvisoOcupado({
  titulo,
  plantilla,
  nombre,
  viajes,
  fecha,
}: {
  titulo: string;
  plantilla: string;
  nombre: string;
  viajes: number;
  fecha: string;
}) {
  if (viajes === 0) return null;
  const cantidad =
    viajes === 1
      ? t("guias.alta.assignment.oneTrip")
      : reemplazar(t("guias.alta.assignment.manyTrips"), { n: String(viajes) });
  return (
    <Alert color="yellow" variant="light" icon={<IconAlertTriangle />} title={titulo} mt="sm" role="status">
      {reemplazar(plantilla, { nombre, viajes: cantidad, fecha: formatearFecha(fecha) })}
    </Alert>
  );
}

function ErrorCarga({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <Alert color="red" icon={<IconAlertTriangle />} title={t("guias.alta.assignment.loadError")} role="alert">
      <Stack gap="sm" align="flex-start">
        <Text size="sm">{mensajeDeError(error)}</Text>
        <Button variant="light" color="red" size="xs" onClick={onRetry}>
          {t("guias.alta.assignment.retry")}
        </Button>
      </Stack>
    </Alert>
  );
}

function Cargando() {
  return (
    <Stack gap="xs" aria-busy="true" aria-label={t("guias.alta.assignment.loading")}>
      <Skeleton height={64} radius="md" />
      <Skeleton height={64} radius="md" />
    </Stack>
  );
}

export function PasoAsignacion({
  consulta,
  valores,
  empresa,
  vehiculo,
  chofer,
  onVehiculo,
  onChofer,
  onCambiarFecha,
  onEditar,
  errorGuardado,
  pendientes,
  onPendienteResuelto,
}: Props) {
  // la disponibilidad cambia con el tiempo: se consulta cada vez que se llega al paso
  const vehiculos = useVehiculosDisponiblesQuery(consulta, { refetchOnMountOrArgChange: true });
  const choferes = useChoferesDisponiblesQuery(
    { empresaId: consulta.empresaId, fecha: consulta.fecha, guiaId: consulta.guiaId },
    { refetchOnMountOrArgChange: true },
  );

  // si al guardar el backend dice que lo elegido ya no está disponible, se vuelve a consultar
  const { refetch: refetchVehiculos } = vehiculos;
  const { refetch: refetchChoferes } = choferes;
  useEffect(() => {
    if (errorGuardado && ERRORES_DE_DISPONIBILIDAD.includes(errorGuardado)) {
      refetchVehiculos();
      refetchChoferes();
    }
  }, [errorGuardado, refetchVehiculos, refetchChoferes]);

  // al modificar, lo que ya tenía asignado se vuelve a elegir si sigue disponible;
  // currentData y no data: data puede ser de la consulta anterior (otra fecha o peso)
  const vehiculoPendiente = pendientes?.vehiculoId ?? null;
  const choferPendiente = pendientes?.choferId ?? null;
  const vehiculosActuales = vehiculos.currentData;
  const choferesActuales = choferes.currentData;
  useEffect(() => {
    if (!vehiculosActuales || !vehiculoPendiente) return;
    const elegido = vehiculosActuales.find((v) => v.id === vehiculoPendiente);
    if (elegido) onVehiculo(elegido);
    onPendienteResuelto?.("vehiculo", !!elegido);
  }, [vehiculosActuales, vehiculoPendiente, onVehiculo, onPendienteResuelto]);
  useEffect(() => {
    if (!choferesActuales || !choferPendiente) return;
    const elegido = choferesActuales.find((c) => c.id === choferPendiente);
    if (elegido) onChofer(elegido);
    onPendienteResuelto?.("chofer", !!elegido);
  }, [choferesActuales, choferPendiente, onChofer, onPendienteResuelto]);

  // lo elegido que ya no figura en la lista se descarta
  const vehiculoId = vehiculo?.id ?? null;
  const choferId = chofer?.id ?? null;
  useEffect(() => {
    if (vehiculos.data && vehiculoId && !vehiculos.data.some((v) => v.id === vehiculoId)) {
      onVehiculo(null);
    }
  }, [vehiculos.data, vehiculoId, onVehiculo]);
  useEffect(() => {
    if (choferes.data && choferId && !choferes.data.some((c) => c.id === choferId)) {
      onChofer(null);
    }
  }, [choferes.data, choferId, onChofer]);

  const peso = formatearKg(consulta.pesoCarga);
  const resumen = reemplazar(t("guias.alta.assignment.summary"), {
    fecha: formatearFecha(consulta.fecha),
    origen: valores.origen.trim(),
    destino: valores.destino.trim(),
    peso,
  });

  return (
    <Stack gap="lg">
      <Paper radius="md" p="md" className={classes.summary}>
        <Group justify="space-between" wrap="wrap" gap="xs">
          <Box>
            {empresa && (
              <Text size="xs" fw={700} tt="uppercase" c="primary.7">
                {empresa.nombre}
              </Text>
            )}
            <Text fw={600}>{resumen}</Text>
          </Box>
          <Anchor component="button" type="button" size="sm" onClick={onEditar}>
            <Group gap={4} wrap="nowrap">
              <IconPencil size={16} />
              {t("guias.alta.assignment.editData")}
            </Group>
          </Anchor>
        </Group>
      </Paper>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <Columna
          icon={IconTruck}
          titulo={t("guias.alta.assignment.vehicles")}
          ayuda={t("guias.alta.assignment.vehiclesHint")}
        >
          {vehiculos.isFetching && !vehiculos.data ? (
            <Cargando />
          ) : vehiculos.isError ? (
            <ErrorCarga error={vehiculos.error} onRetry={refetchVehiculos} />
          ) : !vehiculos.data?.length ? (
            <SinDisponibles
              titulo={t("guias.alta.assignment.noVehiclesTitle")}
              texto={reemplazar(t("guias.alta.assignment.noVehicles"), { peso })}
              onCambiarFecha={onCambiarFecha}
            />
          ) : (
            <Radio.Group
              value={vehiculoId}
              onChange={(id) => onVehiculo(vehiculos.data?.find((v) => v.id === id) ?? null)}
              aria-label={t("guias.alta.assignment.vehicles")}
            >
              <Stack gap="xs">
                {vehiculos.data.map((v) => (
                  <Radio.Card key={v.id} value={v.id} radius="md" className={classes.option}>
                    <Group wrap="nowrap" align="center" gap="md">
                      <Radio.Indicator />
                      <Box className={classes.optionBody}>
                        <Text fw={700} className={classes.plate}>
                          {v.matricula}
                        </Text>
                        <Text size="sm" c="dimmed">
                          {v.marca} {v.modelo}
                        </Text>
                      </Box>
                      <Stack gap={4} align="flex-end">
                        <Text size="sm" fw={600} className={classes.optionMeta}>
                          {reemplazar(t("guias.alta.assignment.capacity"), {
                            capacidad: formatearKg(v.capacidad),
                          })}
                        </Text>
                        <BadgeOcupado viajes={v.viajesEseDia} />
                      </Stack>
                    </Group>
                  </Radio.Card>
                ))}
              </Stack>
              {vehiculo && (
                <AvisoOcupado
                  titulo={t("guias.alta.assignment.busyVehicleTitle")}
                  plantilla={t("guias.alta.assignment.busyVehicle")}
                  nombre={vehiculo.matricula}
                  viajes={vehiculo.viajesEseDia}
                  fecha={consulta.fecha}
                />
              )}
              {vehiculoId && (
                <Anchor component="button" type="button" size="sm" mt="xs" onClick={() => onVehiculo(null)}>
                  {t("guias.alta.assignment.clear")}
                </Anchor>
              )}
            </Radio.Group>
          )}
        </Columna>

        <Columna
          icon={IconSteeringWheel}
          titulo={t("guias.alta.assignment.drivers")}
          ayuda={t("guias.alta.assignment.driversHint")}
        >
          {choferes.isFetching && !choferes.data ? (
            <Cargando />
          ) : choferes.isError ? (
            <ErrorCarga error={choferes.error} onRetry={refetchChoferes} />
          ) : !choferes.data?.length ? (
            <SinDisponibles
              titulo={t("guias.alta.assignment.noDriversTitle")}
              texto={t("guias.alta.assignment.noDrivers")}
            />
          ) : (
            <Radio.Group
              value={choferId}
              onChange={(id) => onChofer(choferes.data?.find((c) => c.id === id) ?? null)}
              aria-label={t("guias.alta.assignment.drivers")}
            >
              <Stack gap="xs">
                {choferes.data.map((c) => (
                  <Radio.Card key={c.id} value={c.id} radius="md" className={classes.option}>
                    <Group wrap="nowrap" align="center" gap="md">
                      <Radio.Indicator />
                      <Box className={classes.optionBody}>
                        <Text fw={700}>
                          {c.apellido}, {c.nombre}
                        </Text>
                        <Text size="sm" c="dimmed">
                          {reemplazar(t("guias.alta.assignment.ci"), { ci: c.ci })}
                        </Text>
                      </Box>
                      <BadgeOcupado viajes={c.viajesEseDia} />
                    </Group>
                  </Radio.Card>
                ))}
              </Stack>
              {chofer && (
                <AvisoOcupado
                  titulo={t("guias.alta.assignment.busyDriverTitle")}
                  plantilla={t("guias.alta.assignment.busyDriver")}
                  nombre={`${chofer.nombre} ${chofer.apellido}`}
                  viajes={chofer.viajesEseDia}
                  fecha={consulta.fecha}
                />
              )}
              {choferId && (
                <Anchor component="button" type="button" size="sm" mt="xs" onClick={() => onChofer(null)}>
                  {t("guias.alta.assignment.clear")}
                </Anchor>
              )}
            </Radio.Group>
          )}
        </Columna>
      </SimpleGrid>

      {(!vehiculoId || !choferId) && (
        <Alert color="primary" variant="light" icon={<IconInfoCircle />}>
          {t("guias.alta.assignment.incompleteHint")}
        </Alert>
      )}
    </Stack>
  );
}
