export interface Location {
  longitude: number;
  latitude: number;
}

export interface ResolvedPlaceAddress {
  formattedAddress: string;
  country: string;
  city: string;
  street: string;
  doorNumber: string;
}
