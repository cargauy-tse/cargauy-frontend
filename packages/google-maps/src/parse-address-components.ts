import type { ResolvedPlaceAddress } from "./location";

interface NormalizedAddressComponent {
  longText: string;
  shortText: string;
  types: string[];
}

export function normalizeGeocoderAddressComponents(
  components: google.maps.GeocoderAddressComponent[],
): NormalizedAddressComponent[] {
  return components.map((component) => ({
    longText: component.long_name,
    shortText: component.short_name,
    types: component.types,
  }));
}

export function normalizePlaceAddressComponents(
  components: google.maps.places.AddressComponent[],
): NormalizedAddressComponent[] {
  return components.map((component) => ({
    longText: component.longText ?? "",
    shortText: component.shortText ?? "",
    types: component.types,
  }));
}

function findComponent(components: NormalizedAddressComponent[], type: string) {
  return components.find((component) => component.types.includes(type));
}

export function parseAddressComponents(
  components: NormalizedAddressComponent[],
  formattedAddress: string,
): ResolvedPlaceAddress {
  const city =
    findComponent(components, "locality") ??
    findComponent(components, "sublocality_level_1") ??
    findComponent(components, "administrative_area_level_2") ??
    findComponent(components, "administrative_area_level_1");

  return {
    formattedAddress,
    doorNumber: findComponent(components, "street_number")?.longText ?? "",
    street: findComponent(components, "route")?.longText ?? "",
    city: city?.longText ?? "",
    country: findComponent(components, "country")?.longText ?? "",
  };
}
