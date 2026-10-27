"use client";

import { Polyline, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect, useRef, useState } from "react";
import type { Location } from "./location";
import { toLatLng } from "./to-lat-lng";

/** Ruta calculada con Routes API, lista para guardar. */
export interface ComputedRoute {
  /** Trazado en formato Encoded Polyline de Google (precisión 5). */
  encodedPath: string;
  distanceKm: number;
  durationSeconds: number;
}

export interface SuggestedRouteProps {
  origin: Location;
  destination: Location;
  color: string;
  /** Recibe la ruta calculada, o null mientras se calcula o si falla. */
  onRouteComputed?: (route: ComputedRoute | null) => void;
}

export function SuggestedRoute({
  origin,
  destination,
  color,
  onRouteComputed,
}: SuggestedRouteProps) {
  const map = useMap();
  const routesLibrary = useMapsLibrary("routes");
  const geometryLibrary = useMapsLibrary("geometry");
  const [path, setPath] = useState<google.maps.LatLngLiteral[]>([]);
  // en una ref para que un callback nuevo en cada render no vuelva a pedir la ruta
  const onRouteComputedRef = useRef(onRouteComputed);
  useEffect(() => {
    onRouteComputedRef.current = onRouteComputed;
  });

  const originLat = origin.latitude;
  const originLng = origin.longitude;
  const destinationLat = destination.latitude;
  const destinationLng = destination.longitude;

  useEffect(() => {
    if (!routesLibrary || !geometryLibrary) return;

    let cancelled = false;
    onRouteComputedRef.current?.(null);

    routesLibrary.Route.computeRoutes({
      origin: { lat: originLat, lng: originLng },
      destination: { lat: destinationLat, lng: destinationLng },
      travelMode: "DRIVING",
      fields: ["path", "distanceMeters", "durationMillis"],
    })
      .then(({ routes }) => {
        if (cancelled) return;
        const route = routes?.[0];
        const puntos =
          route?.path?.map((point) => ({
            lat: point.lat,
            lng: point.lng,
          })) ?? [];
        setPath(puntos);
        onRouteComputedRef.current?.(
          puntos.length >= 2 && route?.distanceMeters != null
            ? {
                encodedPath: geometryLibrary.encoding.encodePath(puntos),
                distanceKm: Math.round(route.distanceMeters) / 1000,
                durationSeconds: Math.round((route.durationMillis ?? 0) / 1000),
              }
            : null,
        );
      })
      .catch(() => {
        if (cancelled) return;
        setPath([]);
        onRouteComputedRef.current?.(null);
      });

    return () => {
      cancelled = true;
    };
  }, [
    routesLibrary,
    geometryLibrary,
    originLat,
    originLng,
    destinationLat,
    destinationLng,
  ]);

  useEffect(() => {
    if (!map) return;
    const bounds = new google.maps.LatLngBounds();
    const puntos = path.length
      ? path
      : [toLatLng(origin), toLatLng(destination)];
    puntos.forEach((punto) => bounds.extend(punto));
    map.fitBounds(bounds, 64);
    // el encuadre solo depende del trazado; origin y destination se leen de las mismas coordenadas
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, path]);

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
