import type { Location } from "./location";

export function toLatLng(location: Location): google.maps.LatLngLiteral;
export function toLatLng(
  location: Location | null | undefined,
): google.maps.LatLngLiteral | null;
export function toLatLng(
  location: Location | null | undefined,
): google.maps.LatLngLiteral | null {
  if (!location) return null;
  return { lat: location.latitude, lng: location.longitude };
}
