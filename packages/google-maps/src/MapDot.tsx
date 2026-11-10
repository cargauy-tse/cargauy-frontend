"use client";

import {
  AdvancedMarker,
  AdvancedMarkerAnchorPoint,
} from "@vis.gl/react-google-maps";
import type { Location } from "./location";
import { toLatLng } from "./to-lat-lng";

/** Punto chico centrado en su ubicación (ej. una posición GPS), más liviano que un pin. */
export interface MapDot {
  id: string;
  location: Location;
  color: string;
  title?: string;
}

export function MapDotMarker({ location, color, title }: MapDot) {
  return (
    <AdvancedMarker
      position={toLatLng(location)}
      title={title}
      anchorPoint={AdvancedMarkerAnchorPoint.CENTER}
    >
      <span
        style={{
          display: "block",
          width: 10,
          height: 10,
          borderRadius: "50%",
          backgroundColor: color,
          border: "1.5px solid white",
          boxShadow: "0 0 2px rgba(0, 0, 0, 0.4)",
        }}
      />
    </AdvancedMarker>
  );
}
