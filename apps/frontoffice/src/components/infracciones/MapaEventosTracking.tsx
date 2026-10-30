"use client";

import { useMantineTheme } from "@mantine/core";
import { GoogleMap, GoogleMapsProvider, type MapMarkerItem } from "@cargauy/google-maps";
import type { EventoTracking } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaHora } from "../guias/formulario";
import classes from "./DetalleInfraccion.module.css";

/** Los eventos de tracking de la evidencia como marcadores en el mapa. */
export function MapaEventosTracking({ eventos }: { eventos: EventoTracking[] }) {
  const theme = useMantineTheme();
  const color = theme.colors[theme.primaryColor][theme.primaryShade as number];
  const marcadores: MapMarkerItem[] = eventos.map((e, i) => ({
    id: `tracking-${i}`,
    location: { latitude: e.ubicacion.latitud, longitude: e.ubicacion.longitud },
    color,
    title: formatearFechaHora(e.timestamp),
  }));

  return (
    <GoogleMapsProvider>
      <div className={classes.mapa} role="region" aria-label={t("infracciones.detalle.mapaTrackingLabel")}>
        <GoogleMap markers={marcadores} fitMarkers />
      </div>
    </GoogleMapsProvider>
  );
}
