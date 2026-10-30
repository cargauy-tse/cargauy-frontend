"use client";

import Link from "next/link";
import { Anchor, Group, Text, useMantineTheme } from "@mantine/core";
import { GoogleMap, GoogleMapsProvider, type MapMarkerItem } from "@cargauy/google-maps";
import type { EvidenciaDesvioDeRuta as Evidencia } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaDeInstante, formatearFechaHora } from "../guias/formulario";
import classes from "./DetalleInfraccion.module.css";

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
  comoFuncionario,
}: {
  evidencia: Partial<Evidencia> & { guiaId: string; matricula: string; inicioViaje: string };
  comoFuncionario: boolean;
}) {
  const theme = useMantineTheme();
  const shade = theme.primaryShade as number;
  const colorRuta = theme.colors[theme.primaryColor][shade];
  const colorRecorrido = theme.colors.gray[shade];
  const colorDentro = theme.colors.green[shade];
  const colorFuera = theme.colors.red[shade];

  const eventos = evidencia.eventosTracking ?? [];
  const rutaGuia = `${comoFuncionario ? "/funcionario/guias" : "/guias"}/${encodeURIComponent(evidencia.guiaId)}`;
  // "{guia}" queda sin reemplazar para poner el link en su lugar
  const [antes, despues] = t("infracciones.detalle.desvioRuta.resumen", {
    matricula: evidencia.matricula,
    fecha: formatearFechaDeInstante(evidencia.inicioViaje),
    tolerancia: metros(evidencia.toleranciaMetros),
    desvio: metros(evidencia.mayorDesvioMetros),
  }).split("{guia}");
  const marcadores: MapMarkerItem[] = eventos.map((e, i) => ({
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
        <Anchor component={Link} href={rutaGuia} inherit fw={600}>
          {t("infracciones.detalle.desvioRuta.guia")}
        </Anchor>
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
              markers={marcadores}
              // encuadra las posiciones: las desviadas pueden quedar lejos de la ruta
              route={
                evidencia.rutaEsperada
                  ? { encodedPath: evidencia.rutaEsperada, color: colorRuta, fitBounds: eventos.length === 0 }
                  : undefined
              }
              paths={
                eventos.length > 1
                  ? [
                      {
                        id: "recorrido",
                        path: eventos.map((e) => ({ latitude: e.ubicacion.latitud, longitude: e.ubicacion.longitud })),
                        color: colorRecorrido,
                      },
                    ]
                  : []
              }
              fitMarkers
              // un pin por lugar alcanza: el abanico haría parecer que hay más posiciones
              spreadOverlapping={false}
            />
          </div>
          <Group gap="lg" mt="xs">
            {evidencia.rutaEsperada && (
              <Referencia color={colorRuta}>{t("infracciones.detalle.desvioRuta.referencias.ruta")}</Referencia>
            )}
            {eventos.length > 1 && (
              <Referencia color={colorRecorrido}>{t("infracciones.detalle.desvioRuta.referencias.recorrido")}</Referencia>
            )}
            {eventos.length > 0 && (
              <>
                <Referencia color={colorDentro}>{t("infracciones.detalle.desvioRuta.referencias.dentro")}</Referencia>
                <Referencia color={colorFuera}>{t("infracciones.detalle.desvioRuta.referencias.fuera")}</Referencia>
              </>
            )}
          </Group>
        </GoogleMapsProvider>
      )}
    </>
  );
}
