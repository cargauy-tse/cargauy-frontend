"use client";

import { Text } from "@mantine/core";
import type { EvidenciaVehiculoSinHabilitacionVigente as Evidencia } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFecha } from "../../features/infracciones/formato";
import { MapaEventosTracking } from "./MapaEventosTracking";
import classes from "./DetalleInfraccion.module.css";

/** Por qué el permiso no estaba vigente: vencido, o sin cargar si no hay fecha de vencimiento. */
function motivo(permiso: "pnc" | "itv", vigente: boolean | null | undefined, vencimiento: string | null | undefined) {
  if (vigente) return null;
  return vencimiento
    ? t(`infracciones.detalle.sinHabilitacion.${permiso}Vencido`, { fecha: formatearFecha(vencimiento) })
    : t(`infracciones.detalle.sinHabilitacion.${permiso}SinCargar`);
}

/**
 * Evidencia de VEHICULO_SIN_HABILITACION_VIGENTE: un resumen con el permiso que no estaba vigente y los
 * eventos de tracking del día en el mapa.
 */
export function EvidenciaVehiculoSinHabilitacion({
  evidencia,
}: {
  evidencia: Partial<Evidencia> & { fecha: string; matricula: string };
}) {
  const eventos = evidencia.eventosTracking ?? [];
  const cantidad = evidencia.cantidadEventosTracking ?? eventos.length;
  const motivos = [
    motivo("pnc", evidencia.permisoNacionalDeCirculacionVigente, evidencia.vencimientoPermisoNacionalDeCirculacion),
    motivo("itv", evidencia.inspeccionTecnicaVehicularVigente, evidencia.vencimientoInspeccionTecnicaVehicular),
  ].filter((m): m is string => m !== null);

  return (
    <>
      <Text className={classes.resumen}>
        {t("infracciones.detalle.sinHabilitacion.resumen", {
          fecha: formatearFecha(evidencia.fecha),
          matricula: evidencia.matricula,
        })}
        {motivos.length > 0 && ` ${t("infracciones.detalle.sinHabilitacion.motivos", { motivos: motivos.join(" y ") })}`}
        {/* las infracciones viejas no traen los eventos */}
        {eventos.length > 0 && (
          <>
            {" "}
            {t("infracciones.detalle.sinHabilitacion.eventos", { cantidad })} {t("infracciones.detalle.mapaTracking")}
          </>
        )}
      </Text>
      {eventos.length > 0 && <MapaEventosTracking eventos={eventos} />}
    </>
  );
}
