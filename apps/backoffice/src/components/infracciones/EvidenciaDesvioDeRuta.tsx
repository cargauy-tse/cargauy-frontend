"use client";

import { Group, Text, useMantineTheme } from "@mantine/core";
import { GoogleMap, GoogleMapsProvider, type MapDot } from "@cargauy/google-maps";
import type { EvidenciaDesvioDeRuta as Evidencia } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaDeInstante, formatearFechaHora } from "../../features/infracciones/formato";
import classes from "./DetalleInfraccion.module.css";
import { GuiaDeLaEvidencia } from "./GuiaDeLaEvidencia";

const formatoMetros = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 1 });
const metros = (valor: number | null | undefined) => (valor == null ? "—" : `${formatoMetros.format(valor)} m`);

function Referencia({ color, children }: { color: string; children: string }) {
  return (
    <Group gap={6} wrap="nowrap">
      <span className={classes.referencia} style={{ backgroundColor: color }} aria-hidden />
      <Text size="sm">{children}</Text>
    </Group>
  );
}

/**
 * Evidencia de DESVIO_DE_RUTA: un resumen con la tolerancia y el mayor desvío, y en el mapa la ruta esperada
 * de la guía junto con el recorrido que registró el tracking, marcando las posiciones fuera de tolerancia.
 */
export function EvidenciaDesvioDeRuta({
  evidencia,
  rutaGuias,
}: {
  evidencia: Partial<Evidencia> & { guiaId: string; matricula: string; inicioViaje: string };
  /** Con la ruta del detalle de las guías, la guía es un enlace. */
  rutaGuias?: string;
}) {
  const theme = useMantineTheme();
  const shade = theme.primaryShade as number;
  const colorRuta = theme.colors[theme.primaryColor][shade];
  const colorDentro = theme.colors.green[shade];
  const colorFuera = theme.colors.red[shade];

  const eventos = evidencia.eventosTracking ?? [];
  // "{guia}" queda sin reemplazar para poner la guía en su lugar
  const [antes, despues] = t("infracciones.detalle.desvioRuta.resumen", {
    matricula: evidencia.matricula,
    fecha: formatearFechaDeInstante(evidencia.inicioViaje),
    tolerancia: metros(evidencia.toleranciaMetros),
    desvio: metros(evidencia.mayorDesvioMetros),
  }).split("{guia}");
  const posiciones: MapDot[] = eventos.map((e, i) => ({
    id: `tracking-${i}`,
    location: { latitude: e.ubicacion.latitud, longitude: e.ubicacion.longitud },
    color: e.fueraDeTolerancia ? colorFuera : colorDentro,
    title: [
      formatearFechaHora(e.timestamp),
      e.fueraDeTolerancia && t("infracciones.detalle.desvioRuta.fuera"),
    ]
      .filter(Boolean)
      .join(" · "),
  }));
  const hayMapa = eventos.length > 0 || !!evidencia.rutaEsperada;

  return (
    <>
      <Text className={classes.resumen}>
        {antes}
        <GuiaDeLaEvidencia guiaId={evidencia.guiaId} rutaGuias={rutaGuias}>
          {t("infracciones.detalle.desvioRuta.guia")}
        </GuiaDeLaEvidencia>
        {despues}
        {evidencia.posicionesAuditadas != null && evidencia.posicionesFueraDeTolerancia != null && (
          <>
            {" "}
            {t("infracciones.detalle.desvioRuta.posiciones", {
              auditadas: evidencia.posicionesAuditadas,
              fuera: evidencia.posicionesFueraDeTolerancia,
            })}
          </>
        )}
        {hayMapa && <> {t("infracciones.detalle.desvioRuta.mapa")}</>}
      </Text>
      {hayMapa && (
        <GoogleMapsProvider>
          <div className={classes.mapa} role="region" aria-label={t("infracciones.detalle.desvioRuta.mapaLabel")}>
            <GoogleMap
              markers={[]}
              dots={posiciones}
              // encuadra las posiciones: las desviadas pueden quedar lejos de la ruta
              route={
                evidencia.rutaEsperada
                  ? { encodedPath: evidencia.rutaEsperada, color: colorRuta, fitBounds: eventos.length === 0 }
                  : undefined
              }
              fitBounds
            />
          </div>
          <Group gap="lg" mt="xs">
            {evidencia.rutaEsperada && (
              <Referencia color={colorRuta}>{t("infracciones.detalle.desvioRuta.referencias.ruta")}</Referencia>
            )}
            {eventos.some((e) => !e.fueraDeTolerancia) && (
              <Referencia color={colorDentro}>{t("infracciones.detalle.desvioRuta.referencias.dentro")}</Referencia>
            )}
            {eventos.some((e) => e.fueraDeTolerancia) && (
              <Referencia color={colorFuera}>{t("infracciones.detalle.desvioRuta.referencias.fuera")}</Referencia>
            )}
          </Group>
        </GoogleMapsProvider>
      )}
    </>
  );
}
