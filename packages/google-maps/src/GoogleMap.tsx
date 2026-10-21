"use client";

import { Paper } from "@mantine/core";
import { Map, type MapMouseEvent } from "@vis.gl/react-google-maps";
import type { Location } from "./location";
import { MapMarker, type MapMarkerItem } from "./MapMarker";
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
  route?: SuggestedRouteProps;
  onMapClick?: (location: Location) => void;
  onMarkerClick?: (markerId: string) => void;
  onMarkerDragEnd?: (markerId: string, location: Location) => void;
}

export function GoogleMap({
  markers,
  selectedMarkerId,
  className,
  route,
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
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={DEFAULT_ZOOM}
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
        {route ? <SuggestedRoute {...route} /> : null}
      </Map>
    </Paper>
  );
}
