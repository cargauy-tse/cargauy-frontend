"use client";

import { useMap } from "@vis.gl/react-google-maps";
import { useEffect } from "react";
import type { Location } from "./location";

const FIT_PADDING = 48;
/** Con un solo punto (o todos iguales) fitBounds acerca demasiado. */
const MAX_FIT_ZOOM = 16;

/** Encuadra la cámara para que se vean todas las ubicaciones, una vez cargado el mapa. */
export function useFitBounds(locations: Location[], enabled: boolean) {
  const map = useMap();
  // solo cuando cambian los puntos, no en cada render
  const key = enabled
    ? locations.map((l) => `${l.latitude},${l.longitude}`).join(";")
    : "";

  useEffect(() => {
    if (!map || !key) return;
    const bounds = new google.maps.LatLngBounds();
    for (const l of locations) bounds.extend({ lat: l.latitude, lng: l.longitude });
    map.fitBounds(bounds, FIT_PADDING);
    const listener = google.maps.event.addListenerOnce(map, "idle", () => {
      if ((map.getZoom() ?? 0) > MAX_FIT_ZOOM) map.setZoom(MAX_FIT_ZOOM);
    });
    return () => listener.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
}
