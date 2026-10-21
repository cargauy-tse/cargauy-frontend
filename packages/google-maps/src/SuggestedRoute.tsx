"use client";

import { Polyline, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect, useState } from "react";
import type { Location } from "./location";
import { toLatLng } from "./to-lat-lng";

export interface SuggestedRouteProps {
  origin: Location;
  destination: Location;
  color: string;
}

export function SuggestedRoute({
  origin,
  destination,
  color,
}: SuggestedRouteProps) {
  const map = useMap();
  const routesLibrary = useMapsLibrary("routes");
  const [path, setPath] = useState<google.maps.LatLngLiteral[]>([]);

  const originLat = origin.latitude;
  const originLng = origin.longitude;
  const destinationLat = destination.latitude;
  const destinationLng = destination.longitude;

  useEffect(() => {
    if (!routesLibrary) return;

    let cancelled = false;

    routesLibrary.Route.computeRoutes({
      origin: { lat: originLat, lng: originLng },
      destination: { lat: destinationLat, lng: destinationLng },
      travelMode: "DRIVING",
      fields: ["path"],
    })
      .then(({ routes }) => {
        if (cancelled) return;
        setPath(
          routes?.[0]?.path?.map((point) => ({
            lat: point.lat,
            lng: point.lng,
          })) ?? [],
        );
      })
      .catch(() => {
        if (!cancelled) setPath([]);
      });

    return () => {
      cancelled = true;
    };
  }, [routesLibrary, originLat, originLng, destinationLat, destinationLng]);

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
