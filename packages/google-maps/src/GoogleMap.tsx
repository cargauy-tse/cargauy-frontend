"use client";

import { Paper } from "@mantine/core";
import { Map, type MapMouseEvent } from "@vis.gl/react-google-maps";
import { EditableCircle, type MapCircle } from "./EditableCircle";
import type { Location } from "./location";
import { MapMarker, type MapMarkerItem } from "./MapMarker";
import { StoredRoute, type StoredRouteProps } from "./StoredRoute";
import { SuggestedRoute, type SuggestedRouteProps } from "./SuggestedRoute";
import { toLatLng } from "./to-lat-lng";
import { useFlyToCamera } from "./useFlyToCamera";
import classes from "./GoogleMap.module.css";

const MAP_ID = "DEMO_MAP_ID";
const DEFAULT_CENTER = { lat: -34.86503, lng: -56.160509 };
const DEFAULT_ZOOM = 13;

export interface GoogleMapProps {
  markers: MapMarkerItem[];
  selectedMarkerId?: string | null;
  className?: string;
  /** Ruta a calcular entre origen y destino, o una ya guardada. */
  route?: SuggestedRouteProps | StoredRouteProps;
  circles?: MapCircle[];
  /** Centro y zoom iniciales; por defecto, Montevideo a nivel ciudad. */
  defaultCenter?: Location;
  defaultZoom?: number;
  onMapClick?: (location: Location) => void;
  onMarkerClick?: (markerId: string) => void;
  onMarkerDragEnd?: (markerId: string, location: Location) => void;
}

export function GoogleMap({
  markers,
  selectedMarkerId,
  className,
  route,
  circles = [],
  defaultCenter,
  defaultZoom = DEFAULT_ZOOM,
  onMapClick,
  onMarkerClick,
  onMarkerDragEnd,
}: GoogleMapProps) {
  const selectedMarker =
    markers.find((marker) => marker.id === selectedMarkerId) ?? null;

  const handleMapClick = (event: MapMouseEvent) => {
    const latLng = event.detail.latLng;
    if (!latLng) return;
    onMapClick?.({ latitude: latLng.lat, longitude: latLng.lng });
  };

  useFlyToCamera(toLatLng(selectedMarker?.location));

  return (
    <Paper
      withBorder
      className={[classes.mapContainer, className].filter(Boolean).join(" ")}
    >
      <Map
        defaultCenter={toLatLng(defaultCenter) ?? DEFAULT_CENTER}
        defaultZoom={defaultZoom}
        mapId={MAP_ID}
        style={{ width: "100%", height: "100%" }}
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl={false}
        gestureHandling="greedy"
        draggableCursor={onMapClick ? "crosshair" : undefined}
        onClick={onMapClick ? handleMapClick : undefined}
      >
        {markers.map((marker) => (
          <MapMarker
            key={marker.id}
            {...marker}
            onClick={onMarkerClick ? () => onMarkerClick(marker.id) : undefined}
            onDragEnd={
              onMarkerDragEnd
                ? (location) => onMarkerDragEnd(marker.id, location)
                : undefined
            }
          />
        ))}
        {route ? (
          "encodedPath" in route ? (
            <StoredRoute {...route} />
          ) : (
            <SuggestedRoute {...route} />
          )
        ) : null}
        {circles.map((circle) => (
          <EditableCircle key={circle.id} {...circle} />
        ))}
      </Map>
    </Paper>
  );
}
