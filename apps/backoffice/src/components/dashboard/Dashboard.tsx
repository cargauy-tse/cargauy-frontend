"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  ColorSwatch,
  Group,
  LoadingOverlay,
  Paper,
  SegmentedControl,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { BarChart, ChartTooltip } from "@mantine/charts";
import { useMediaQuery } from "@mantine/hooks";
import {
  IconAlertTriangle,
  IconBuildingWarehouse,
  IconFileTypeCsv,
  IconFileTypePdf,
  IconGavel,
  IconInfoCircle,
  IconRoute,
  IconTruck,
  type Icon,
} from "@tabler/icons-react";
import { useObtenerDashboardQuery } from "../../features/dashboard/dashboardApi";
import { etiqueta, exportarCsv, exportarPdf } from "../../features/dashboard/exportar";
import {
  descripcionPeriodo,
  etiquetaPeriodo,
  formatearEntero,
  formatearFecha,
  formatearTasa,
  formatearToneladas,
  toneladas,
} from "../../features/dashboard/formato";
import type { Dashboard as DatosDashboard, FiltrosDashboard as Filtros } from "../../features/dashboard/types";
import { t } from "../../i18n";
import { FiltrosDashboard } from "./FiltrosDashboard";
import classes from "./Dashboard.module.css";

// Paleta categórica validada (contraste y daltonismo) para los estados de las
// infracciones, en este orden; una sola serie usa el primer color.
const COLOR_SERIE = "#2a78d6";
const COLORES_ESTADO = {
  confirmadas: "#2a78d6",
  desestimadas: "#eb6834",
  enProceso: "#1baf7a",
} as const;

const FILTROS_INICIALES: Filtros = { tiposCarga: [], zonaOrigen: null, zonaDestino: null };

// Alto de los graficos de barras horizontales: crece con la cantidad de
// categorias (ej. si se agregan tipos de infraccion) para que no se achiquen
const ALTO_POR_BARRA = 34;
const ALTO_EJES_Y_LEYENDA = 72;
const ALTO_MINIMO = 300;

function altoBarrasHorizontales(cantidad: number): number {
  return Math.max(ALTO_MINIMO, cantidad * ALTO_POR_BARRA + ALTO_EJES_Y_LEYENDA);
}

export function Dashboard() {
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_INICIALES);
  const { data, error, isLoading, isFetching, refetch } = useObtenerDashboardQuery(filtros);
  const [exportando, setExportando] = useState<"csv" | "pdf" | null>(null);
  const [errorExportar, setErrorExportar] = useState(false);

  const exportar = async (formato: "csv" | "pdf") => {
    if (!data) return;
    setExportando(formato);
    setErrorExportar(false);
    try {
      if (formato === "csv") await exportarCsv(filtros, data);
      else await exportarPdf(data);
    } catch {
      setErrorExportar(true);
    } finally {
      setExportando(null);
    }
  };

  return (
    <Stack gap="lg" mt="xs">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        <Text c="dimmed" maw="62ch">
          {t("dashboard.subtitle")}
        </Text>
        <Group gap="xs">
          <Button
            variant="default"
            leftSection={<IconFileTypeCsv size={18} stroke={1.6} />}
            loading={exportando === "csv"}
            disabled={!data || exportando !== null}
            onClick={() => exportar("csv")}
          >
            {t("dashboard.export.csv")}
          </Button>
          <Button
            variant="default"
            leftSection={<IconFileTypePdf size={18} stroke={1.6} />}
            loading={exportando === "pdf"}
            disabled={!data || exportando !== null}
            onClick={() => exportar("pdf")}
          >
            {t("dashboard.export.pdf")}
          </Button>
        </Group>
      </Group>

      <FiltrosDashboard filtros={filtros} onChange={setFiltros} />

      {errorExportar && (
        <Alert color="red" icon={<IconAlertTriangle size={18} />} withCloseButton onClose={() => setErrorExportar(false)}>
          {t("dashboard.export.error")}
        </Alert>
      )}

      {error && !data ? (
        <Alert color="red" icon={<IconAlertTriangle size={18} />} title={t("dashboard.error")}>
          {mensajeDeError(error)}
          <Button size="xs" variant="light" color="red" mt="sm" onClick={() => refetch()}>
            {t("dashboard.retry")}
          </Button>
        </Alert>
      ) : isLoading || !data ? (
        <Esqueleto />
      ) : (
        <Box pos="relative">
          <LoadingOverlay visible={isFetching} overlayProps={{ blur: 1, backgroundOpacity: 0.4 }} />
          {error && (
            <Alert color="red" mb="md" icon={<IconAlertTriangle size={18} />}>
              {mensajeDeError(error)}
            </Alert>
          )}
          <Contenido datos={data} />
        </Box>
      )}
    </Stack>
  );
}

function mensajeDeError(error: unknown): string {
  const data = (error as { data?: { mensaje?: string } } | undefined)?.data;
  return data?.mensaje ?? t("dashboard.error");
}

function Esqueleto() {
  return (
    <Stack gap="lg">
      <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} h={118} radius="md" />
        ))}
      </SimpleGrid>
      <Skeleton h={340} radius="md" />
    </Stack>
  );
}

function Contenido({ datos }: { datos: DatosDashboard }) {
  const { empresas, vehiculos, infracciones } = datos;
  return (
    <Stack gap="lg">
      <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }}>
        <Indicador
          icon={IconBuildingWarehouse}
          label={t("dashboard.kpi.companies")}
          valor={formatearEntero(empresas.habilitados)}
          detalle={t("dashboard.kpi.companiesDetail", { total: formatearEntero(empresas.registrados) })}
        />
        <Indicador
          icon={IconTruck}
          label={t("dashboard.kpi.vehicles")}
          valor={formatearEntero(vehiculos.habilitados)}
          detalle={t("dashboard.kpi.vehiclesDetail", { total: formatearEntero(vehiculos.registrados) })}
        />
        <Indicador
          icon={IconRoute}
          label={t("dashboard.kpi.trips")}
          valor={formatearEntero(datos.viajes)}
          detalle={t("dashboard.kpi.tripsDetail", { peso: formatearToneladas(datos.pesoKg) })}
        />
        <Indicador
          icon={IconGavel}
          label={t("dashboard.kpi.rate")}
          valor={formatearTasa(infracciones.tasaConfirmacion)}
          detalle={t("dashboard.kpi.rateDetail", {
            confirmadas: formatearEntero(infracciones.confirmadas),
            detectadas: formatearEntero(infracciones.detectadas),
          })}
        />
      </SimpleGrid>
      <Text size="xs" c="dimmed" mt={-8}>
        {t("dashboard.kpi.asOf", { fecha: formatearFecha(datos.fechaHabilitacion) })}
      </Text>

      <GraficoViajes datos={datos} />

      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
        <GraficoRubros datos={datos} />
        <GraficoInfracciones datos={datos} />
      </SimpleGrid>

      <TablaInfracciones datos={datos} />
    </Stack>
  );
}

function Indicador({
  icon: Icono,
  label,
  valor,
  detalle,
}: {
  icon: Icon;
  label: string;
  valor: string;
  detalle: string;
}) {
  return (
    <Paper withBorder radius="md" p="md" className={classes.indicador}>
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Text size="sm" c="dimmed" fw={600}>
          {label}
        </Text>
        <Box className={classes.icono}>
          <Icono size={20} stroke={1.6} />
        </Box>
      </Group>
      <Text className={classes.valor}>{valor}</Text>
      <Text size="xs" c="dimmed">
        {detalle}
      </Text>
    </Paper>
  );
}

function Seccion({
  titulo,
  subtitulo,
  accion,
  children,
}: {
  titulo: string;
  subtitulo?: string;
  accion?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Paper withBorder radius="md" p="lg">
      <Group justify="space-between" align="flex-start" mb="md" wrap="wrap" gap="xs">
        <div>
          <Title order={3} size="h4">
            {titulo}
          </Title>
          {subtitulo && (
            <Text size="sm" c="dimmed" mt={2}>
              {subtitulo}
            </Text>
          )}
        </div>
        {accion}
      </Group>
      {children}
    </Paper>
  );
}

const SUBTITULO_GRANULARIDAD = {
  DIA: "dashboard.trips.byDay",
  SEMANA: "dashboard.trips.byWeek",
  MES: "dashboard.trips.byMonth",
} as const;

function GraficoViajes({ datos }: { datos: DatosDashboard }) {
  const [medida, setMedida] = useState<"viajes" | "toneladas">("viajes");
  const g = datos.granularidad;
  const filas = datos.viajesPorPeriodo.map((p) => ({
    periodo: etiquetaPeriodo(p, g),
    descripcion: descripcionPeriodo(p, g),
    viajes: p.viajes,
    toneladas: toneladas(p.pesoKg),
  }));
  const porEtiqueta = new Map(filas.map((f) => [f.periodo, f.descripcion]));
  const formato = medida === "viajes" ? formatearEntero : (v: number) => formatearToneladas(v * 1000);

  return (
    <Seccion
      titulo={t("dashboard.trips.title")}
      subtitulo={t(SUBTITULO_GRANULARIDAD[g])}
      accion={
        <SegmentedControl
          size="xs"
          value={medida}
          onChange={(v) => setMedida(v as typeof medida)}
          data={[
            { value: "viajes", label: t("dashboard.trips.trips") },
            { value: "toneladas", label: t("dashboard.trips.tons") },
          ]}
        />
      }
    >
      {datos.viajes === 0 && (
        <Text size="sm" c="dimmed" mb="sm">
          {t("dashboard.trips.empty")}
        </Text>
      )}
      <BarChart
        h={280}
        data={filas}
        dataKey="periodo"
        series={[
          {
            name: medida,
            label: t(medida === "viajes" ? "dashboard.trips.trips" : "dashboard.trips.tons"),
            color: COLOR_SERIE,
          },
        ]}
        valueFormatter={formato}
        gridAxis="y"
        tickLine="none"
        strokeDasharray="3 3"
        maxBarWidth={40}
        barProps={{ radius: [4, 4, 0, 0] }}
        xAxisProps={{ interval: "preserveStartEnd", minTickGap: 8 }}
        tooltipProps={{
          content: ({ label, payload }) => (
            <ChartTooltip
              label={porEtiqueta.get(String(label)) ?? label}
              payload={payload}
              series={[{ name: medida, label: t(medida === "viajes" ? "dashboard.trips.trips" : "dashboard.trips.tons"), color: COLOR_SERIE }]}
              valueFormatter={formato}
            />
          ),
        }}
      />
    </Seccion>
  );
}

function GraficoRubros({ datos }: { datos: DatosDashboard }) {
  const filas = [...datos.volumenPorRubro]
    .sort((a, b) => b.pesoKg - a.pesoKg)
    .map((r) => ({ rubro: etiqueta("sectors", r.rubro), toneladas: toneladas(r.pesoKg) }));
  return (
    <Seccion titulo={t("dashboard.volume.title")} subtitulo={t("dashboard.volume.subtitle")}>
      <BarChart
        h={300}
        data={filas}
        dataKey="rubro"
        orientation="vertical"
        series={[{ name: "toneladas", label: t("dashboard.volume.tons"), color: COLOR_SERIE }]}
        valueFormatter={(v) => formatearToneladas(v * 1000)}
        gridAxis="x"
        tickLine="none"
        strokeDasharray="3 3"
        maxBarWidth={28}
        barProps={{ radius: [0, 4, 4, 0] }}
        yAxisProps={{ width: 110 }}
      />
    </Seccion>
  );
}

function GraficoInfracciones({ datos }: { datos: DatosDashboard }) {
  const angosto = useMediaQuery("(max-width: 36em)");
  const filas = [...datos.infraccionesPorTipo]
    .sort((a, b) => b.detectadas - a.detectadas)
    .map((i) => ({
      tipo: etiqueta("infractionTypes", i.tipo),
      confirmadas: i.confirmadas,
      enProceso: i.enProceso,
      desestimadas: i.desestimadas,
    }));
  const series = [
    { name: "confirmadas", label: t("dashboard.infractions.confirmed"), color: COLORES_ESTADO.confirmadas },
    { name: "desestimadas", label: t("dashboard.infractions.dismissed"), color: COLORES_ESTADO.desestimadas },
    { name: "enProceso", label: t("dashboard.infractions.inProgress"), color: COLORES_ESTADO.enProceso },
  ];
  return (
    <Seccion titulo={t("dashboard.infractions.title")} subtitulo={t("dashboard.infractions.subtitle")}>
      <BarChart
        h={altoBarrasHorizontales(filas.length)}
        data={filas}
        dataKey="tipo"
        type="stacked"
        orientation="vertical"
        series={series}
        valueFormatter={formatearEntero}
        gridAxis="x"
        tickLine="none"
        strokeDasharray="3 3"
        maxBarWidth={22}
        // separa los segmentos apilados con el color de la superficie
        barProps={{ stroke: "var(--mantine-color-body)", strokeWidth: 2 }}
        yAxisProps={{ width: angosto ? 120 : 190 }}
        xAxisProps={{ allowDecimals: false }}
      />
      <Group justify="center" gap="md" mt="xs" wrap="wrap">
        {series.map((s) => (
          <Group key={s.name} gap={6} wrap="nowrap">
            <ColorSwatch color={s.color} size={12} withShadow={false} />
            <Text size="sm">{s.label}</Text>
          </Group>
        ))}
      </Group>
      {datos.infracciones.soloConGuia && (
        <Group gap={6} mt="sm" wrap="nowrap" align="flex-start">
          <IconInfoCircle size={16} stroke={1.6} className={classes.notaIcono} />
          <Text size="xs" c="dimmed">
            {t("dashboard.infractions.onlyWithGuide")}
          </Text>
        </Group>
      )}
    </Seccion>
  );
}

function TablaInfracciones({ datos }: { datos: DatosDashboard }) {
  const total = datos.infracciones;
  return (
    <Seccion titulo={t("dashboard.infractions.rateTitle")} subtitulo={t("dashboard.infractions.rateSubtitle")}>
      <Table.ScrollContainer minWidth={640}>
        <Table striped verticalSpacing="xs">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>{t("dashboard.infractions.type")}</Table.Th>
              <Table.Th ta="right">{t("dashboard.infractions.detected")}</Table.Th>
              <Table.Th ta="right">{t("dashboard.infractions.confirmed")}</Table.Th>
              <Table.Th ta="right">{t("dashboard.infractions.dismissed")}</Table.Th>
              <Table.Th ta="right">{t("dashboard.infractions.inProgress")}</Table.Th>
              <Table.Th ta="right">{t("dashboard.infractions.rate")}</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {datos.infraccionesPorTipo.map((i) => (
              <Table.Tr key={i.tipo}>
                <Table.Td>{etiqueta("infractionTypes", i.tipo)}</Table.Td>
                <Table.Td ta="right">{formatearEntero(i.detectadas)}</Table.Td>
                <Table.Td ta="right">{formatearEntero(i.confirmadas)}</Table.Td>
                <Table.Td ta="right">{formatearEntero(i.desestimadas)}</Table.Td>
                <Table.Td ta="right">{formatearEntero(i.enProceso)}</Table.Td>
                <Table.Td ta="right">{formatearTasa(i.tasaConfirmacion)}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
          <Table.Tfoot>
            <Table.Tr className={classes.filaTotal}>
              <Table.Th>{t("dashboard.infractions.total")}</Table.Th>
              <Table.Th ta="right">{formatearEntero(total.detectadas)}</Table.Th>
              <Table.Th ta="right">{formatearEntero(total.confirmadas)}</Table.Th>
              <Table.Th ta="right">{formatearEntero(total.desestimadas)}</Table.Th>
              <Table.Th ta="right">{formatearEntero(total.enProceso)}</Table.Th>
              <Table.Th ta="right">{formatearTasa(total.tasaConfirmacion)}</Table.Th>
            </Table.Tr>
          </Table.Tfoot>
        </Table>
      </Table.ScrollContainer>
    </Seccion>
  );
}
