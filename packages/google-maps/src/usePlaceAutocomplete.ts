"use client";

import { useDebouncedValue } from "@mantine/hooks";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect, useRef, useState } from "react";
import type { Location, ResolvedPlaceAddress } from "./location";
import {
  normalizePlaceAddressComponents,
  parseAddressComponents,
} from "./parse-address-components";

interface UsePlaceAutocompleteOptions {
  value?: string;
  onPlaceSelected: (
    location: Location,
    resolvedAddress: ResolvedPlaceAddress | null,
  ) => void;
  onSelectionError?: () => void;
}

export function usePlaceAutocomplete({
  value,
  onPlaceSelected,
  onSelectionError,
}: UsePlaceAutocompleteOptions) {
  const placesLibrary = useMapsLibrary("places");

  const [inputValue, setInputValue] = useState(value ?? "");
  const [syncedValue, setSyncedValue] = useState(value);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm] = useDebouncedValue(searchTerm, 300);
  const [suggestions, setSuggestions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [settledTerm, setSettledTerm] = useState("");
  const [hasFetchError, setHasFetchError] = useState(false);
  const sessionTokenRef = useRef<
    google.maps.places.AutocompleteSessionToken | undefined
  >(undefined);

  // un cambio de valor desde afuera reemplaza lo escrito, sin disparar una búsqueda
  if (value !== syncedValue) {
    setSyncedValue(value);
    setInputValue(value ?? "");
    setSearchTerm("");
    setSuggestions([]);
  }

  useEffect(() => {
    if (!placesLibrary) return;
    sessionTokenRef.current = new placesLibrary.AutocompleteSessionToken();
  }, [placesLibrary]);

  useEffect(() => {
    if (!placesLibrary || !debouncedSearchTerm) return;

    let cancelled = false;

    placesLibrary.AutocompleteSuggestion.fetchAutocompleteSuggestions({
      input: debouncedSearchTerm,
      sessionToken: sessionTokenRef.current,
    })
      .then(({ suggestions: fetchedSuggestions }) => {
        if (cancelled) return;
        setSuggestions(fetchedSuggestions);
        setHasFetchError(false);
        setSettledTerm(debouncedSearchTerm);
      })
      .catch(() => {
        if (cancelled) return;
        setSuggestions([]);
        setHasFetchError(true);
        setSettledTerm(debouncedSearchTerm);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearchTerm, placesLibrary]);

  const updateQuery = (next: string) => {
    setInputValue(next);
    setSearchTerm(next);
  };

  const cancelSelection = (previousInputValue: string) => {
    setInputValue(previousInputValue);
    onSelectionError?.();
  };

  const selectSuggestion = async (placeId: string) => {
    const suggestion = suggestions.find(
      (item) => item.placePrediction?.placeId === placeId,
    );
    const prediction = suggestion?.placePrediction;
    if (!prediction) return;

    const previousInputValue = inputValue;
    setInputValue(prediction.text.text);

    const place = prediction.toPlace();

    try {
      await place.fetchFields({ fields: ["addressComponents", "location"] });
    } catch {
      cancelSelection(previousInputValue);
      return;
    }

    if (!place.location) {
      cancelSelection(previousInputValue);
      return;
    }

    setSuggestions([]);

    const location: Location = {
      latitude: place.location.lat(),
      longitude: place.location.lng(),
    };
    const resolvedAddress = place.addressComponents
      ? parseAddressComponents(
          normalizePlaceAddressComponents(place.addressComponents),
          prediction.text.text,
        )
      : null;

    onPlaceSelected(location, resolvedAddress);

    if (placesLibrary) {
      sessionTokenRef.current = new placesLibrary.AutocompleteSessionToken();
    }
  };

  const visibleSuggestions = debouncedSearchTerm ? suggestions : [];
  const isLoading =
    Boolean(placesLibrary) &&
    Boolean(searchTerm) &&
    Boolean(debouncedSearchTerm) &&
    settledTerm !== debouncedSearchTerm;
  const isSettled =
    Boolean(debouncedSearchTerm) &&
    debouncedSearchTerm === searchTerm &&
    settledTerm === debouncedSearchTerm &&
    visibleSuggestions.length === 0;

  return {
    query: inputValue,
    setQuery: updateQuery,
    suggestions: visibleSuggestions,
    isLoading,
    hasNoResults: isSettled && !hasFetchError,
    hasError: isSettled && hasFetchError,
    selectSuggestion,
  };
}
