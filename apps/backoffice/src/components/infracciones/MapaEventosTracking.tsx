"use client";

import { useMantineTheme } from "@mantine/core";
import { GoogleMap, GoogleMapsProvider, type MapMarkerItem } from "@cargauy/google-maps";
import type { EventoTracking } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaHora } from "../../features/infracciones/formato";
import classes from "./DetalleInfraccion.module.css";

/** Los eventos de tracking de la evidencia como marcadores en el mapa. */
export function MapaEventosTracking({ eventos }: { eventos: EventoTracking[] }) {
  const theme = useMantineTheme();
  const color = theme.colors[theme.primaryColor][theme.primaryShade as number];
  // un solo pin por ubicación: acá alcanza con saber dónde estuvo, no cuántas veces
  const porUbicacion = new Map<string, EventoTracking[]>();
  for (const e of eventos) {
    const clave = `${e.ubicacion.latitud},${e.ubicacion.longitud}`;
    porUbicacion.set(clave, [...(porUbicacion.get(clave) ?? []), e]);
  }
  const marcadores: MapMarkerItem[] = [...porUbicacion.values()].map((grupo, i) => {
    const primero = grupo[0]!;
    const ultimo = grupo[grupo.length - 1]!;
    return {
      id: `tracking-${i}`,
      location: { latitude: primero.ubicacion.latitud, longitude: primero.ubicacion.longitud },
      color,
      title:
        grupo.length === 1
          ? formatearFechaHora(primero.timestamp)
          : t("infracciones.detalle.mapaTrackingGrupo", {
              desde: formatearFechaHora(primero.timestamp),
              hasta: formatearFechaHora(ultimo.timestamp),
              cantidad: grupo.length,
            }),
    };
  });

  return (
    <GoogleMapsProvider>
      <div className={classes.mapa} role="region" aria-label={t("infracciones.detalle.mapaTrackingLabel")}>
        <GoogleMap markers={marcadores} fitMarkers />
      </div>
    </GoogleMapsProvider>
  );
}
