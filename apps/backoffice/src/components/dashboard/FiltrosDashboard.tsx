"use client";

import { useState } from "react";
import {
  ActionIcon,
  Button,
  CloseButton,
  Group,
  Input,
  Modal,
  MultiSelect,
  Paper,
  Tooltip,
} from "@mantine/core";
import { DatePickerInput, type DatesRangeValue } from "@mantine/dates";
import { IconCalendar, IconMapPin, IconTrash } from "@tabler/icons-react";
import dayjs from "dayjs";
import { describirZona } from "../../features/dashboard/formato";
import { etiqueta } from "../../features/dashboard/exportar";
import {
  TIPOS_CARGA,
  type ExtremoViaje,
  type FiltrosDashboard as Filtros,
  type TipoCarga,
  type Zona,
} from "../../features/dashboard/types";
import { t } from "../../i18n";
import { COLOR_ZONA, SelectorZona } from "./SelectorZona";
import classes from "./Dashboard.module.css";

const FORMATO = "YYYY-MM-DD";

function presets() {
  const hoy = dayjs();
  const rango = (desde: dayjs.Dayjs): [string, string] => [
    desde.format(FORMATO),
    hoy.format(FORMATO),
  ];
  return [
    { label: t("dashboard.filters.last30Days"), value: rango(hoy.subtract(29, "day")) },
    { label: t("dashboard.filters.last3Months"), value: rango(hoy.subtract(3, "month").add(1, "day")) },
    { label: t("dashboard.filters.thisYear"), value: rango(hoy.startOf("year")) },
    { label: t("dashboard.filters.last12Months"), value: rango(hoy.subtract(11, "month").startOf("month")) },
  ];
}

type Props = {
  filtros: Filtros;
  onChange: (filtros: Filtros) => void;
};

/**
 * Filtros del dashboard en una fila. El período se aplica recién cuando están
 * las dos fechas (o ninguna): mientras se elige la segunda se sigue mostrando
 * el período anterior.
 */
export function FiltrosDashboard({ filtros, onChange }: Props) {
  const [rango, setRango] = useState<DatesRangeValue<string>>([
    filtros.desde ?? null,
    filtros.hasta ?? null,
  ]);
  // Modal abierto para elegir la zona de origen o la de destino
  const [zonaAbierta, setZonaAbierta] = useState<ExtremoViaje | null>(null);

  const cambiarRango = (valor: DatesRangeValue<string>) => {
    setRango(valor);
    const [desde, hasta] = valor;
    if (desde && hasta) onChange({ ...filtros, desde, hasta });
    else if (!desde && !hasta) onChange({ ...filtros, desde: undefined, hasta: undefined });
  };

  const campoZona = (extremo: ExtremoViaje) =>
    extremo === "origen" ? "zonaOrigen" : "zonaDestino";

  const aplicarZona = (extremo: ExtremoViaje, zona: Zona | null) => {
    setZonaAbierta(null);
    onChange({ ...filtros, [campoZona(extremo)]: zona });
  };

  return (
    <Paper withBorder p="md" radius="md" className={classes.filtros}>
      <Group align="flex-end" gap="md" wrap="wrap">
        <DatePickerInput
          type="range"
          label={t("dashboard.filters.period")}
          placeholder={t("dashboard.filters.periodPlaceholder")}
          value={rango}
          onChange={cambiarRango}
          valueFormat="DD/MM/YYYY"
          leftSection={<IconCalendar size={16} stroke={1.6} />}
          presets={presets()}
          allowSingleDateInRange
          clearable
          className={classes.campoPeriodo}
          classNames={{ datePickerRoot: classes.calendarioPeriodo, presetsList: classes.atajosPeriodo }}
        />
        <MultiSelect
          label={t("dashboard.filters.cargoType")}
          placeholder={filtros.tiposCarga.length ? undefined : t("dashboard.filters.cargoTypePlaceholder")}
          data={TIPOS_CARGA.map((c) => ({ value: c, label: etiqueta("cargoTypes", c) }))}
          value={filtros.tiposCarga}
          onChange={(v) => onChange({ ...filtros, tiposCarga: v as TipoCarga[] })}
          clearable
          // solo la cruz para limpiar, sin chevron; sin selección no se muestra nada
          clearSectionMode="clear"
          rightSection={filtros.tiposCarga.length ? undefined : null}
          className={classes.campoTipo}
          classNames={{
            input: classes.inputChips,
            pillsList: classes.listaChips,
            inputField: classes.campoBusquedaChips,
          }}
        />
        {(["origen", "destino"] as const).map((extremo) => {
          const zona = filtros[campoZona(extremo)];
          return (
            <Input.Wrapper
              key={extremo}
              id={`filtro-zona-${extremo}`}
              label={t(extremo === "origen" ? "dashboard.filters.origin" : "dashboard.filters.destination")}
              className={classes.campoZona}
            >
              <Group gap={4} wrap="nowrap">
                <Button
                  id={`filtro-zona-${extremo}`}
                  variant="default"
                  fullWidth
                  justify="flex-start"
                  leftSection={
                    <IconMapPin
                      size={16}
                      stroke={1.8}
                      color={zona ? COLOR_ZONA[extremo] : undefined}
                    />
                  }
                  onClick={() => setZonaAbierta(extremo)}
                  className={classes.botonZona}
                >
                  <span className={classes.textoZona}>
                    {zona ? describirZona(zona) : t("dashboard.filters.zoneAll")}
                  </span>
                </Button>
                {zona && (
                  <CloseButton
                    aria-label={t(
                      extremo === "origen"
                        ? "dashboard.filters.originClear"
                        : "dashboard.filters.destinationClear",
                    )}
                    onClick={() => aplicarZona(extremo, null)}
                  />
                )}
              </Group>
            </Input.Wrapper>
          );
        })}
        <Tooltip label={t("dashboard.filters.clear")}>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="input-sm"
            aria-label={t("dashboard.filters.clear")}
            onClick={() => {
              setRango([null, null]);
              onChange({ tiposCarga: [], zonaOrigen: null, zonaDestino: null });
            }}
          >
            <IconTrash size={18} stroke={1.6} />
          </ActionIcon>
        </Tooltip>
      </Group>

      <Modal
        opened={zonaAbierta !== null}
        onClose={() => setZonaAbierta(null)}
        title={t(
          zonaAbierta === "destino" ? "dashboard.zone.titleDestination" : "dashboard.zone.titleOrigin",
        )}
        size="xl"
      >
        {zonaAbierta && (
          <SelectorZona
            extremo={zonaAbierta}
            zona={filtros[campoZona(zonaAbierta)]}
            otraZona={filtros[campoZona(zonaAbierta === "origen" ? "destino" : "origen")]}
            onAplicar={(zona) => aplicarZona(zonaAbierta, zona)}
            onCancelar={() => setZonaAbierta(null)}
          />
        )}
      </Modal>
    </Paper>
  );
}
