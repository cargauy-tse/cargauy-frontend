"use client";

import { AdvancedMarker } from "@vis.gl/react-google-maps";
import type { Location } from "./location";
import { toLatLng } from "./to-lat-lng";

export interface MapMarkerItem {
  id: string;
  location: Location;
  color: string;
  title?: string;
  draggable?: boolean;
}

interface MapMarkerProps extends MapMarkerItem {
  /** Grados que se inclina el pin sobre su punta, para separarlo de otros en el mismo lugar. */
  tilt?: number;
  onDragEnd?: (location: Location) => void;
  onClick?: () => void;
}

export function MapMarker({
  location,
  color,
  title,
  draggable = false,
  tilt = 0,
  onDragEnd,
  onClick,
}: MapMarkerProps) {
  const handleDragEnd = (event: google.maps.MapMouseEvent) => {
    if (!event.latLng || !onDragEnd) return;
    onDragEnd({ latitude: event.latLng.lat(), longitude: event.latLng.lng() });
  };

  return (
    <AdvancedMarker
      position={toLatLng(location)}
      title={title}
      draggable={draggable}
      onDragEnd={draggable ? handleDragEnd : undefined}
      onClick={onClick}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="36"
        viewBox="0 0 24 36"
        style={
          tilt
            ? { transform: `rotate(${tilt}deg)`, transformOrigin: "50% 100%" }
            : undefined
        }
      >
        <path
          d="M12 0C5.37 0 0 5.37 0 12c0 9 12 24 12 24s12-15 12-24C24 5.37 18.63 0 12 0z"
          fill={color}
          stroke="white"
          strokeWidth="1.5"
        />
        <circle cx="12" cy="12" r="4" fill="white" />
      </svg>
    </AdvancedMarker>
  );
}
