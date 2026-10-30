"use client";

import { Polyline, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect, useMemo } from "react";

export interface StoredRouteProps {
  /** Trazado en formato Encoded Polyline de Google (precisión 5). */
  encodedPath: string;
  color: string;
  /** Encuadra la cámara sobre la ruta; por defecto, sí. */
  fitBounds?: boolean;
}

/** Dibuja una ruta ya calculada y guardada, sin volver a pedirla a Routes API. */
export function StoredRoute({
  encodedPath,
  color,
  fitBounds = true,
}: StoredRouteProps) {
  const map = useMap();
  const geometryLibrary = useMapsLibrary("geometry");

  const path = useMemo(
    () =>
      geometryLibrary
        ? geometryLibrary.encoding
            .decodePath(encodedPath)
            .map((point) => point.toJSON())
        : [],
    [geometryLibrary, encodedPath],
  );

  useEffect(() => {
    if (!map || !path.length || !fitBounds) return;
    const bounds = new google.maps.LatLngBounds();
    path.forEach((punto) => bounds.extend(punto));
    map.fitBounds(bounds, 64);
  }, [map, path, fitBounds]);

  if (!path.length) return null;

  return (
    <Polyline
      path={path}
      strokeColor={color}
      strokeOpacity={0.9}
      strokeWeight={5}
    />
  );
}
