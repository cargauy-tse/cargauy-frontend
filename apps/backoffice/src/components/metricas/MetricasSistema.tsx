"use client";

import type { ReactNode } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Group,
  Paper,
  Progress,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconCircleX,
  IconCircleDashed,
  IconClockHour4,
  IconDatabase,
  IconMessages,
  IconRefresh,
  IconServer,
  IconStack2,
  type Icon,
} from "@tabler/icons-react";
import {
  useObtenerLiveQuery,
  useObtenerMetricasQuery,
  useObtenerReadyQuery,
} from "../../features/metricas/metricasApi";
import {
  formatearDuracion,
  formatearEntero,
  formatearHora,
  formatearPorcentaje,
  nombreComponente,
  totalErrores,
} from "../../features/metricas/formato";
import {
  COMPONENTE_API,
  type EstadoChequeo,
  type InstanciaMetricas,
  type Latencia,
  type Medicion,
  type Salud,
} from "../../features/metricas/types";
import type { ErrorApi } from "../../features/auth/types";
import { t } from "../../i18n";
import classes from "./MetricasSistema.module.css";

/** La ingesta publica cada 15 s: refrescar más seguido no trae nada nuevo. */
const INTERVALO_MS = 15_000;
const SONDEO = { pollingInterval: INTERVALO_MS, skipPollingIfUnfocused: true } as const;

type TipoComponente = "api" | "consumer" | "ingestion";

function mensajeDeError(error: unknown): string {
  const data = (error as { data?: Partial<ErrorApi> } | undefined)?.data;
  return data?.mensaje ?? t("metricas.errorGeneric");
}

export function MetricasSistema() {
  const metricas = useObtenerMetricasQuery(undefined, SONDEO);
  const live = useObtenerLiveQuery(undefined, SONDEO);
  const ready = useObtenerReadyQuery(undefined, SONDEO);

  const actualizando = metricas.isFetching || live.isFetching || ready.isFetching;
  const actualizar = () => {
    metricas.refetch();
    live.refetch();
    ready.refetch();
  };

  return (
    <Stack gap="lg" mt="xs">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        <Text c="dimmed" maw="62ch">
          {t("metricas.subtitle")}
        </Text>
        <Group gap="sm" wrap="nowrap">
          <Box ta="right">
            {metricas.data && (
              <Text size="sm" fw={600}>
                {t("metricas.updatedAt", { hora: formatearHora(metricas.data.generado) })}
              </Text>
            )}
            <Text size="xs" c="dimmed">
              {t("metricas.autoRefresh", { segundos: INTERVALO_MS / 1000 })}
            </Text>
          </Box>
          <Button
            variant="default"
            leftSection={<IconRefresh size={18} stroke={1.6} />}
            loading={actualizando}
            onClick={actualizar}
          >
            {t("metricas.refresh")}
          </Button>
        </Group>
      </Group>

      <SeccionSalud
        live={live.data}
        liveCaido={live.isError}
        ready={ready.data}
        readyCaido={ready.isError}
        cargando={live.isLoading || ready.isLoading}
      />

      {metricas.isLoading ? (
        <Stack gap="lg" aria-busy="true" aria-label={t("metricas.loading")}>
          <Skeleton h={420} radius="md" />
          <Skeleton h={260} radius="md" />
        </Stack>
      ) : metricas.error && !metricas.data ? (
        <Alert
          color="red"
          icon={<IconAlertTriangle />}
          title={t("metricas.loadErrorTitle")}
          role="alert"
        >
          <Stack gap="sm" align="flex-start">
            <Text size="sm">{mensajeDeError(metricas.error)}</Text>
            <Button variant="light" color="red" onClick={() => metricas.refetch()}>
              {t("metricas.retry")}
            </Button>
          </Stack>
        </Alert>
      ) : metricas.data ? (
        <>
          {metricas.error && (
            <Alert color="red" icon={<IconAlertTriangle size={18} />}>
              {mensajeDeError(metricas.error)}
            </Alert>
          )}
          <SeccionLogica instancia={metricas.data.logica} ingesta={metricas.data.ingesta} />
        </>
      ) : null}
    </Stack>
  );
}

/* ---------- Estructura ---------- */

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Box component="section" mt="xl">
      <Title order={2} size="h3" mb="md" className={classes.tituloSeccion}>
        {titulo}
      </Title>
      {children}
    </Box>
  );
}

/* ---------- Disponibilidad ---------- */

const CHEQUEOS = ["postgres", "mongo", "kafka"] as const;

const ICONOS_CHEQUEO: Record<(typeof CHEQUEOS)[number], Icon> = {
  postgres: IconDatabase,
  mongo: IconStack2,
  kafka: IconMessages,
};

const COLOR_ESTADO: Record<EstadoChequeo, string> = {
  UP: "green",
  DOWN: "red",
  NO_CONFIGURADO: "gray",
};

const ICONO_ESTADO: Record<EstadoChequeo, Icon> = {
  UP: IconCircleCheck,
  DOWN: IconCircleX,
  NO_CONFIGURADO: IconCircleDashed,
};

function SeccionSalud({
  live,
  liveCaido,
  ready,
  readyCaido,
  cargando,
}: {
  live?: Salud;
  liveCaido: boolean;
  ready?: Salud;
  readyCaido: boolean;
  cargando: boolean;
}) {
  if (cargando) {
    return (
      <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} h={118} radius="md" />
        ))}
      </SimpleGrid>
    );
  }
  return (
    <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }}>
      <Chequeo
        icon={IconServer}
        nombre={t("metricas.health.live")}
        descripcion={t("metricas.health.liveDescription")}
        estado={liveCaido ? "DOWN" : live?.estado}
      />
      {CHEQUEOS.map((c) => (
        <Chequeo
          key={c}
          icon={ICONOS_CHEQUEO[c]}
          nombre={t(`metricas.health.checks.${c}`)}
          descripcion={t(`metricas.health.checkDescriptions.${c}`)}
          estado={readyCaido ? undefined : ready?.chequeos[c]}
        />
      ))}
    </SimpleGrid>
  );
}

function Chequeo({
  icon: ChequeoIcon,
  nombre,
  descripcion,
  estado,
}: {
  icon: Icon;
  nombre: string;
  descripcion: string;
  /** undefined: el health check no respondió. */
  estado?: EstadoChequeo;
}) {
  const color = estado ? COLOR_ESTADO[estado] : "gray";
  const EstadoIcon = estado ? ICONO_ESTADO[estado] : IconCircleDashed;
  return (
    <Paper withBorder radius="md" p="md" className={classes.chequeo} data-estado={estado ?? "SIN_RESPUESTA"}>
      <Group gap="sm" wrap="nowrap" align="flex-start">
        <ThemeIcon variant="light" color="primary" size={36} radius="md" aria-hidden>
          <ChequeoIcon size={20} />
        </ThemeIcon>
        <Box>
          <Text fw={700} size="sm">
            {nombre}
          </Text>
          <Text size="xs" c="dimmed">
            {descripcion}
          </Text>
        </Box>
      </Group>
      <Badge variant="light" color={color} leftSection={<EstadoIcon size={14} />} mt="md">
        {estado ? t(`metricas.health.status.${estado}`) : t("metricas.health.noResponse")}
      </Badge>
    </Paper>
  );
}

/* ---------- Secciones ---------- */

function SeccionLogica({
  instancia,
  ingesta,
}: {
  instancia: InstanciaMetricas;
  /** null si el backend no pudo obtener las métricas de la ingesta. */
  ingesta: InstanciaMetricas[] | null;
}) {
  const api = instancia.mediciones[COMPONENTE_API];
  // La ingesta de tracking también consume de Kafka: va junto a los de la lógica
  const consumidores: { clave: string; componente: string; medicion: Medicion; tipo: TipoComponente }[] = [
    ...Object.entries(instancia.mediciones)
      .filter(([c]) => c !== COMPONENTE_API)
      .map(([componente, medicion]) => ({ clave: componente, componente, medicion, tipo: "consumer" as const })),
    ...(ingesta ?? []).flatMap((i) =>
      Object.entries(i.mediciones).map(([componente, medicion]) => ({
        clave: `${i.instancia}-${componente}`,
        componente,
        medicion,
        tipo: "ingestion" as const,
      })),
    ),
  ];

  return (
    <>
      {api && (
        <Seccion titulo={t("metricas.logic.title")}>
          <PanelMedicion componente={COMPONENTE_API} medicion={api} tipo="api" destacado />
        </Seccion>
      )}
      <Seccion titulo={t("metricas.logic.consumers")}>
        <Stack gap="md">
          {ingesta === null && (
            <Alert color="yellow" icon={<IconAlertTriangle size={18} />}>
              {t("metricas.ingestion.unavailable")}
            </Alert>
          )}
          {consumidores.length === 0 ? (
            <Text size="sm" c="dimmed">
              {t("metricas.logic.noConsumers")}
            </Text>
          ) : (
            <SimpleGrid cols={{ base: 1, lg: consumidores.length === 1 ? 1 : 2 }} spacing="md">
              {consumidores.map((c) => (
                <PanelMedicion key={c.clave} componente={c.componente} medicion={c.medicion} tipo={c.tipo} />
              ))}
            </SimpleGrid>
          )}
        </Stack>
      </Seccion>
    </>
  );
}

/* ---------- Mediciones ---------- */

function PanelMedicion({
  componente,
  medicion,
  tipo,
  destacado = false,
}: {
  componente: string;
  medicion: Medicion;
  tipo: TipoComponente;
  destacado?: boolean;
}) {
  const errores = totalErrores(medicion.errores);
  const unidad = t(`metricas.measurement.units.${tipo}`);
  const muestraDescartados = tipo !== "api";
  // En la API toda request suma a procesados (también las que fallan); en los
  // consumidores procesados son solo los que terminaron bien
  const intentos = tipo === "api" ? medicion.procesados : medicion.procesados + errores;

  return (
    <Paper withBorder radius="md" p="md" className={classes.panel} data-destacado={destacado || undefined}>
      <Text fw={700} mb="md">
        {nombreComponente(componente)}
      </Text>

      <SimpleGrid cols={{ base: 1, xs: muestraDescartados ? 3 : 2 }} spacing="sm">
        <Dato
          label={t("metricas.measurement.processed")}
          valor={formatearEntero(medicion.procesados)}
          detalle={unidad}
        />
        {muestraDescartados && (
          <Dato
            label={t("metricas.measurement.discarded")}
            valor={formatearEntero(medicion.descartados)}
            detalle={unidad}
            alerta={medicion.descartados > 0 ? "yellow" : undefined}
          />
        )}
        <Dato
          label={t("metricas.measurement.errors")}
          valor={formatearEntero(errores)}
          detalle={
            intentos > 0
              ? t("metricas.measurement.errorRate", {
                  porcentaje: formatearPorcentaje(errores / intentos),
                })
              : undefined
          }
          alerta={errores > 0 ? "red" : undefined}
        />
      </SimpleGrid>

      <Stack gap="md" mt="md">
        <BloqueLatencia
          titulo={t("metricas.measurement.latency")}
          subtitulo={t(`metricas.measurement.latencyPer.${tipo}`)}
          latencia={medicion.latenciaMs}
        />
      </Stack>

      <PieMedicion lag={tipo === "api" ? undefined : medicion.lag} errores={medicion.errores} />
    </Paper>
  );
}

function Dato({
  label,
  valor,
  detalle,
  alerta,
}: {
  label: string;
  valor: string;
  detalle?: string;
  alerta?: "red" | "yellow";
}) {
  return (
    <Box className={classes.dato} data-alerta={alerta}>
      <Text size="xs" tt="uppercase" fw={700} c="dimmed" className={classes.etiqueta}>
        {label}
      </Text>
      <Text className={classes.valor}>{valor}</Text>
      {detalle && (
        <Text size="xs" c="dimmed">
          {detalle}
        </Text>
      )}
    </Box>
  );
}

const PERCENTILES = [
  { clave: "p50", label: "p50" },
  { clave: "p95", label: "p95" },
  { clave: "p99", label: "p99" },
  { clave: "max", label: "máx" },
] as const;

function BloqueLatencia({
  titulo,
  subtitulo,
  latencia,
}: {
  titulo: string;
  subtitulo: string;
  latencia: Latencia | null;
}) {
  return (
    <Box className={classes.latencia}>
      <Group justify="space-between" align="baseline" gap="xs" mb="sm">
        <Text size="sm" fw={700}>
          {titulo}{" "}
          <Text span size="xs" c="dimmed" fw={400}>
            {subtitulo}
          </Text>
        </Text>
        <Text size="xs" c="dimmed">
          {latencia
            ? t("metricas.measurement.samples", { muestras: formatearEntero(latencia.muestras) })
            : t("metricas.measurement.noSamples")}
        </Text>
      </Group>
      <SimpleGrid cols={4} spacing="xs">
        {PERCENTILES.map(({ clave, label }) => {
          const valor = latencia?.[clave];
          const proporcion = latencia && latencia.max > 0 ? (latencia[clave] / latencia.max) * 100 : 0;
          return (
            <Box key={clave}>
              <Text size="xs" c="dimmed" fw={600}>
                {label}
              </Text>
              <Text fw={700} className={classes.percentil}>
                {valor === undefined ? "—" : formatearDuracion(valor)}
              </Text>
              <Progress
                value={proporcion}
                size="sm"
                radius="xl"
                mt={4}
                color={clave === "p50" ? "secondary" : clave === "max" ? "primary.8" : "primary"}
                aria-hidden
              />
            </Box>
          );
        })}
      </SimpleGrid>
    </Box>
  );
}

/**
 * Mensajes pendientes de consumir (no aplica a la API: lag undefined; null si
 * todavía no se sabe) y, si hubo, los errores por tipo.
 */
function PieMedicion({ lag, errores }: { lag?: number | null; errores: Record<string, number> }) {
  const tipos = Object.entries(errores).sort(([, a], [, b]) => b - a);
  const muestraLag = lag !== undefined && lag !== null;
  if (!muestraLag && tipos.length === 0) return null;
  return (
    <Stack gap="xs" mt="md">
      {muestraLag && (
        <Group gap={6} c={lag === 0 ? "green.8" : "yellow.8"}>
          {lag === 0 ? <IconCircleCheck size={16} /> : <IconClockHour4 size={16} />}
          <Text size="sm" fw={600}>
            {lag === 0
              ? t("metricas.measurement.noPending")
              : t("metricas.measurement.pending", { cantidad: formatearEntero(lag) })}
          </Text>
        </Group>
      )}
      {tipos.length > 0 && (
        <Group gap="xs" align="center">
          <Text size="xs" fw={700} c="dimmed" tt="uppercase">
            {t("metricas.measurement.errorsByType")}
          </Text>
          {tipos.map(([tipo, cantidad]) => (
            <Badge key={tipo} variant="light" color="red" tt="none">
              {tipo} · {formatearEntero(cantidad)}
            </Badge>
          ))}
        </Group>
      )}
    </Stack>
  );
}
