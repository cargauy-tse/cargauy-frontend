"use client";

import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { useMemo } from "react";
import type { Location, ResolvedPlaceAddress } from "./location";
import {
  normalizeGeocoderAddressComponents,
  parseAddressComponents,
} from "./parse-address-components";

export interface ReverseGeocodeResult {
  address: ResolvedPlaceAddress | null;
  isError: boolean;
}

export function useReverseGeocode(): (
  location: Location,
) => Promise<ReverseGeocodeResult> {
  const geocodingLibrary = useMapsLibrary("geocoding");
  const geocoder = useMemo(
    () => (geocodingLibrary ? new geocodingLibrary.Geocoder() : null),
    [geocodingLibrary],
  );

  return async (location: Location) => {
    if (!geocoder) return { address: null, isError: true };

    try {
      const { results } = await geocoder.geocode({
        location: { lat: location.latitude, lng: location.longitude },
      });
      return {
        address: results[0]
          ? parseAddressComponents(
              normalizeGeocoderAddressComponents(results[0].address_components),
              results[0].formatted_address,
            )
          : null,
        isError: false,
      };
    } catch {
      return { address: null, isError: true };
    }
  };
}
