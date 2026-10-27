"use client";

import { APIProvider } from "@vis.gl/react-google-maps";
import type { ReactNode } from "react";

export function GoogleMapsProvider({ children }: { children: ReactNode }) {
  return (
    <APIProvider
      apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""}
      libraries={["places", "geocoding", "routes", "geometry"]}
    >
      {children}
    </APIProvider>
  );
}
