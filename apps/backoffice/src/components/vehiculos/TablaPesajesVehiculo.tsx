"use client";

import { useMemo, useState } from "react";
import { Alert, Stack } from "@mantine/core";
import { DatePickerInput, type DatesRangeValue } from "@mantine/dates";
import { IconAlertTriangle, IconCalendar, IconScaleOff } from "@tabler/icons-react";
import dayjs from "dayjs";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useObtenerPesajesVehiculoQuery } from "../../features/vehiculos/vehiculosApi";
import type { PesajeVehiculo } from "../../features/vehiculos/types";
import { normalizarError } from "../../lib/errores";
import { t, type I18nKey } from "../../i18n";
import { es } from "../../i18n/es";
import { formatearFechaHora, formatearKg, hoyEnMontevideo } from "../guias/formulario";

const TAMANIO_INICIAL = 10;
/** Días que se muestran al abrir la pestaña (incluido hoy). */
const DIAS_POR_DEFECTO = 30;
/** El backend no acepta rangos de más de 366 días. */
const MAXIMO_DIAS = 366;

const FORMATO = "YYYY-MM-DD";

function claveDeError(estado: number | null, codigo: string | null): I18nKey {
  if (estado === null) return "vehiculos.detail.weighings.errors.SIN_CONEXION";
  const c = codigo?.toUpperCase();
  if (c && c in es.vehiculos.detail.weighings.errors) {
    return `vehiculos.detail.weighings.errors.${c}` as I18nKey;
  }
  return "vehiculos.detail.weighings.error";
}

type Props = {
  matricula: string;
};

/**
 * Pesajes del vehículo en las balanzas de peaje, en un rango de fechas
 * (inclusive). Se piden al backend cada vez que cambia el rango; la página se
 * resuelve acá.
 */
export function TablaPesajesVehiculo({ matricula }: Props) {
  const [rango, setRango] = useState<DatesRangeValue<string>>(() => {
    const hoy = hoyEnMontevideo();
    return [dayjs(hoy).subtract(DIAS_POR_DEFECTO - 1, "day").format(FORMATO), hoy];
  });
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);

  const [desde, hasta] = rango;
  const completo = Boolean(desde && hasta);
  const { data, isFetching, isError, error } = useObtenerPesajesVehiculoQuery(
    { matricula, desde: desde ?? "", hasta: hasta ?? "" },
    { skip: !completo },
  );

  // El backend los devuelve del más viejo al más reciente: se muestran al revés
  const pesajes = useMemo(() => [...(data?.pesajes ?? [])].reverse(), [data]);

  const columnas: ColumnaTabla<PesajeVehiculo>[] = [
    {
      clave: "timestamp",
      encabezado: t("vehiculos.detail.weighings.columns.dateTime"),
      render: (p) => formatearFechaHora(p.timestamp),
    },
    {
      clave: "peso",
      encabezado: t("vehiculos.detail.weighings.columns.weight"),
      render: (p) => formatearKg(p.peso),
    },
    {
      clave: "balanza",
      encabezado: t("vehiculos.detail.weighings.columns.scale"),
      render: (p) => p.balanza,
    },
  ];

  const errorApi = isError ? normalizarError(error) : null;
  // Que las balanzas no respondan no es una falla de la pagina: se avisa aparte
  const balanzasCaidas = errorApi?.codigo?.toUpperCase() === "BALANZAS_NO_DISPONIBLE";
  const nodosSinRespuesta = !isError && completo ? (data?.nodosSinRespuesta ?? []) : [];

  const filas = completo && !isError ? pesajes : [];
  const totalPaginas = Math.max(Math.ceil(filas.length / tamanio), 1);
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = filas.slice((paginaActual - 1) * tamanio, paginaActual * tamanio);

  const hoy = hoyEnMontevideo();
  // Con el primer día elegido, se limita el segundo para no pasar el máximo
  const limite = desde && !hasta ? dayjs(desde).add(MAXIMO_DIAS - 1, "day").format(FORMATO) : hoy;
  // yyyy-MM-dd se compara bien como texto
  const maxDate = limite < hoy ? limite : hoy;

  return (
    <Stack gap="sm">
      <DatePickerInput
        type="range"
        label={t("vehiculos.detail.weighings.period")}
        placeholder={t("vehiculos.detail.weighings.periodPlaceholder")}
        value={rango}
        onChange={(valor) => {
          setRango(valor);
          setPagina(1);
        }}
        valueFormat="DD/MM/YYYY"
        leftSection={<IconCalendar size={16} stroke={1.6} />}
        allowSingleDateInRange
        maxDate={maxDate}
        style={{ maxWidth: 320 }}
      />

      {!completo && (
        <Alert color="gray" variant="light" radius="md">
          {t("vehiculos.detail.weighings.selectPeriod")}
        </Alert>
      )}

      {balanzasCaidas && (
        <Alert
          color="yellow"
          variant="light"
          radius="md"
          role="alert"
          icon={<IconScaleOff />}
          title={t("vehiculos.detail.weighings.unavailableTitle")}
        >
          {t("vehiculos.detail.weighings.errors.BALANZAS_NO_DISPONIBLE")}
        </Alert>
      )}

      {errorApi && !balanzasCaidas && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {t(claveDeError(errorApi.estado, errorApi.codigo))}
        </Alert>
      )}

      {nodosSinRespuesta.length > 0 && (
        <Alert color="yellow" variant="light" radius="md" icon={<IconAlertTriangle />}>
          {t("vehiculos.detail.weighings.partial", { nodes: nodosSinRespuesta.join(", ") })}
        </Alert>
      )}

      {completo && !isError && (
        <TablaPaginada
          etiqueta={t("vehiculos.detail.weighings.tableLabel")}
          columnas={columnas}
          filas={visibles}
          obtenerClave={(p) => `${p.timestamp}|${p.balanza}|${p.peso}`}
          pagina={paginaActual}
          tamanio={tamanio}
          totalElementos={filas.length}
          totalPaginas={totalPaginas}
          onCambiarPagina={setPagina}
          onCambiarTamanio={(nuevo) => {
            setTamanio(nuevo);
            setPagina(1);
          }}
          cargando={isFetching}
          textos={{
            vacio: t("vehiculos.detail.weighings.empty"),
            error: t("vehiculos.detail.weighings.error"),
            filasPorPagina: t("vehiculos.detail.weighings.rowsPerPage"),
            buscar: "",
            mostrando: (from, to, total) =>
              t("vehiculos.detail.weighings.showing", { from, to, total }),
          }}
        />
      )}
    </Stack>
  );
}
