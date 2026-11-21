"use client";

import { Paper } from "@mantine/core";
import {
  InfoWindow,
  Map,
  Polyline,
  type MapMouseEvent,
} from "@vis.gl/react-google-maps";
import type { ReactNode } from "react";
import { EditableCircle, type MapCircle } from "./EditableCircle";
import { MapDotMarker, type MapDot } from "./MapDot";
import type { Location } from "./location";
import { MapMarker, type MapMarkerItem } from "./MapMarker";
import { StoredRoute, type StoredRouteProps } from "./StoredRoute";
import { SuggestedRoute, type SuggestedRouteProps } from "./SuggestedRoute";
import { toLatLng } from "./to-lat-lng";
import { useFitBounds } from "./useFitBounds";
import { useFlyToCamera } from "./useFlyToCamera";
import classes from "./GoogleMap.module.css";

const MAP_ID = "DEMO_MAP_ID";
const DEFAULT_CENTER = { lat: -34.86503, lng: -56.160509 };
const DEFAULT_ZOOM = 13;
/** Alto del pin de MapMarker: la ventana se abre sobre su punta. */
const MARKER_HEIGHT = 36;
/** Inclinación entre pines que caen en el mismo punto, y la máxima del abanico. */
const TILT_STEP = 30;
const MAX_TILT_SPREAD = 120;

/**
 * Inclinación de cada marcador: los que comparten ubicación se abren en abanico
 * sobre la punta, así se ven todos sin perder el punto exacto.
 */
function markerTilts(markers: MapMarkerItem[]): ReadonlyMap<string, number> {
  const groups = new globalThis.Map<string, MapMarkerItem[]>();
  for (const marker of markers) {
    const key = `${marker.location.latitude},${marker.location.longitude}`;
    groups.set(key, [...(groups.get(key) ?? []), marker]);
  }
  const tilts = new globalThis.Map<string, number>();
  for (const group of groups.values()) {
    const step = Math.min(TILT_STEP, MAX_TILT_SPREAD / (group.length - 1 || 1));
    group.forEach((marker, i) =>
      tilts.set(marker.id, (i - (group.length - 1) / 2) * step),
    );
  }
  return tilts;
}

/** Trayecto que une puntos en orden, sin seguir las calles (ej. posiciones GPS). */
export interface MapPath {
  id: string;
  path: Location[];
  color: string;
}

/** Ventana de información sobre uno de los marcadores. */
export interface MapInfoWindow {
  markerId: string;
  header?: ReactNode;
  content: ReactNode;
  onClose: () => void;
}

export interface GoogleMapProps {
  markers: MapMarkerItem[];
  selectedMarkerId?: string | null;
  className?: string;
  /** Ruta a calcular entre origen y destino, o una ya guardada. */
  route?: SuggestedRouteProps | StoredRouteProps;
  paths?: MapPath[];
  /** Puntos sueltos, debajo de los marcadores. */
  dots?: MapDot[];
  circles?: MapCircle[];
  infoWindow?: MapInfoWindow | null;
  /** Centro y zoom iniciales; por defecto, Montevideo a nivel ciudad. */
  defaultCenter?: Location;
  defaultZoom?: number;
  /** Encuadra la cámara para que se vean todos los marcadores y puntos. */
  fitBounds?: boolean;
  /** Abre en abanico los marcadores que comparten ubicación; si no, quedan apilados. */
  spreadOverlapping?: boolean;
  onMapClick?: (location: Location) => void;
  onMarkerClick?: (markerId: string) => void;
  onMarkerDragEnd?: (markerId: string, location: Location) => void;
}

export function GoogleMap({
  markers,
  selectedMarkerId,
  className,
  route,
  paths = [],
  dots = [],
  circles = [],
  infoWindow,
  defaultCenter,
  defaultZoom = DEFAULT_ZOOM,
  fitBounds = false,
  spreadOverlapping = true,
  onMapClick,
  onMarkerClick,
  onMarkerDragEnd,
}: GoogleMapProps) {
  const selectedMarker =
    markers.find((marker) => marker.id === selectedMarkerId) ?? null;
  const infoWindowMarker = infoWindow
    ? markers.find((marker) => marker.id === infoWindow.markerId)
    : undefined;
  const tilts: ReadonlyMap<string, number> = spreadOverlapping
    ? markerTilts(markers)
    : new globalThis.Map();
  // la ventana se abre sobre la cabeza del pin, aunque esté inclinado
  const infoWindowTilt =
    ((infoWindowMarker ? (tilts.get(infoWindowMarker.id) ?? 0) : 0) * Math.PI) /
    180;

  const handleMapClick = (event: MapMouseEvent) => {
    const latLng = event.detail.latLng;
    if (!latLng) return;
    onMapClick?.({ latitude: latLng.lat, longitude: latLng.lng });
  };

  useFlyToCamera(toLatLng(selectedMarker?.location));
  useFitBounds(
    [...markers, ...dots].map(({ location }) => location),
    fitBounds,
  );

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
        {dots.map((dot) => (
          <MapDotMarker key={dot.id} {...dot} />
        ))}
        {markers.map((marker) => (
          <MapMarker
            key={marker.id}
            {...marker}
            tilt={tilts.get(marker.id)}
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
        {paths.map((path) => (
          <Polyline
            key={path.id}
            path={path.path.map((location) => toLatLng(location))}
            strokeColor={path.color}
            strokeOpacity={0.8}
            strokeWeight={3}
          />
        ))}
        {circles.map((circle) => (
          <EditableCircle key={circle.id} {...circle} />
        ))}
        {infoWindow && infoWindowMarker ? (
          <InfoWindow
            position={toLatLng(infoWindowMarker.location)}
            pixelOffset={[
              MARKER_HEIGHT * Math.sin(infoWindowTilt),
              -MARKER_HEIGHT * Math.cos(infoWindowTilt),
            ]}
            headerContent={infoWindow.header}
            onCloseClick={infoWindow.onClose}
          >
            {infoWindow.content}
          </InfoWindow>
        ) : null}
      </Map>
    </Paper>
  );
}
