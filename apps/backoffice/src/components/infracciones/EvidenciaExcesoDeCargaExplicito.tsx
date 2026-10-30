"use client";

import { Text } from "@mantine/core";
import type { EvidenciaExcesoDeCargaExplicito as Evidencia } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaDeInstante, formatearKg } from "../../features/infracciones/formato";
import classes from "./DetalleInfraccion.module.css";

const formatoHora = new Intl.DateTimeFormat("es-UY", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "America/Montevideo",
});

const kg = (valor: number) => `${formatearKg(valor)} kg`;

/**
 * Evidencia de EXCESO_DE_CARGA_EXPLICITO: un resumen con el peso registrado en el pesaje y cómo se llega
 * al peso máximo permitido del vehículo (tara + capacidad + tolerancia).
 */
export function EvidenciaExcesoDeCargaExplicito({ evidencia }: { evidencia: { [K in keyof Evidencia]: NonNullable<Evidencia[K]> } }) {
  const instante = new Date(evidencia.fechaPesaje);

  return (
    <Text className={classes.resumen}>
      {t("infracciones.detalle.excesoExplicito.resumen", {
        fecha: formatearFechaDeInstante(evidencia.fechaPesaje),
        hora: Number.isNaN(instante.getTime()) ? "—" : formatoHora.format(instante),
        peso: kg(evidencia.pesoRegistrado),
        matricula: evidencia.matricula,
      })}{" "}
      {t("infracciones.detalle.excesoExplicito.regla", {
        pesoVehiculo: kg(evidencia.pesoVehiculo),
        capacidad: kg(evidencia.capacidad),
        tolerancia: kg(evidencia.toleranciaKg),
        maximo: kg(evidencia.pesoMaximoPermitido),
      })}{" "}
      {t("infracciones.detalle.excesoExplicito.exceso", { exceso: kg(evidencia.exceso) })}
    </Text>
  );
}
