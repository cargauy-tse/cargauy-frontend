"use client";

import { Text } from "@mantine/core";
import type { EvidenciaViajeSinGuia as Evidencia } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFecha } from "../../features/infracciones/formato";
import { MapaEventosTracking } from "./MapaEventosTracking";
import classes from "./DetalleInfraccion.module.css";

/** Evidencia de VIAJE_SIN_GUIA: un resumen y los eventos de tracking del día en el mapa. */
export function EvidenciaViajeSinGuia({ evidencia }: { evidencia: Partial<Evidencia> & { fecha: string; matricula: string } }) {
  const eventos = evidencia.eventosTracking ?? [];
  const cantidad = evidencia.cantidadEventosTracking ?? eventos.length;

  return (
    <>
      <Text className={classes.resumen}>
        {t("infracciones.detalle.viajeSinGuia.resumen", {
          fecha: formatearFecha(evidencia.fecha),
          matricula: evidencia.matricula,
          cantidad,
        })}{" "}
        {/* las infracciones viejas no traen los eventos */}
        {eventos.length > 0 && t("infracciones.detalle.mapaTracking")}
      </Text>
      {eventos.length > 0 && <MapaEventosTracking eventos={eventos} />}
    </>
  );
}
