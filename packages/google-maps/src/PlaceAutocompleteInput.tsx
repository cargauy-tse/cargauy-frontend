"use client";

import {
  Combobox,
  Group,
  Loader,
  TextInput,
  useCombobox,
  type TextInputProps,
} from "@mantine/core";
import { IconMapPin, IconSearch } from "@tabler/icons-react";
import { useEffect } from "react";
import type { Location, ResolvedPlaceAddress } from "./location";
import { usePlaceAutocomplete } from "./usePlaceAutocomplete";
import classes from "./GoogleMap.module.css";

export interface PlaceAutocompleteInputProps extends Pick<
  TextInputProps,
  "id" | "label" | "placeholder" | "size" | "withAsterisk" | "error"
> {
  /** Texto a mostrar; cuando cambia desde afuera reemplaza lo escrito. */
  value?: string;
  onPlaceSelected: (
    location: Location,
    resolvedAddress: ResolvedPlaceAddress | null,
  ) => void;
  onSelectionError?: () => void;
  textoSinResultados: string;
  textoError: string;
}

export function PlaceAutocompleteInput({
  value,
  onPlaceSelected,
  onSelectionError,
  textoSinResultados,
  textoError,
  ...inputProps
}: PlaceAutocompleteInputProps) {
  const combobox = useCombobox();
  const {
    query,
    setQuery,
    suggestions,
    isLoading,
    hasNoResults,
    hasError,
    selectSuggestion,
  } = usePlaceAutocomplete({
    value,
    onPlaceSelected,
    onSelectionError,
  });

  const showDropdown = suggestions.length > 0 || hasNoResults || hasError;

  useEffect(() => {
    if (showDropdown) {
      combobox.openDropdown();
    } else {
      combobox.closeDropdown();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showDropdown]);

  const handleSelect = async (placeId: string) => {
    combobox.closeDropdown();
    await selectSuggestion(placeId);
  };

  return (
    <Combobox
      store={combobox}
      onOptionSubmit={handleSelect}
      withinPortal={false}
    >
      <Combobox.Target>
        <TextInput
          {...inputProps}
          leftSection={<IconSearch size={16} />}
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            combobox.updateSelectedOptionIndex();
          }}
          onFocus={() => {
            if (showDropdown) combobox.openDropdown();
          }}
          onBlur={() => combobox.closeDropdown()}
          rightSection={isLoading ? <Loader size="xs" /> : null}
        />
      </Combobox.Target>

      {showDropdown ? (
        <Combobox.Dropdown>
          <Combobox.Options>
            {suggestions.map((suggestion) => (
              <Combobox.Option
                key={suggestion.placePrediction?.placeId}
                value={suggestion.placePrediction?.placeId ?? ""}
                className={classes.autocompleteOption}
              >
                <Group gap="xs" wrap="nowrap">
                  <IconMapPin size={16} style={{ flexShrink: 0 }} />
                  <span>{suggestion.placePrediction?.text.text}</span>
                </Group>
              </Combobox.Option>
            ))}
            {hasError ? (
              <Combobox.Empty>{textoError}</Combobox.Empty>
            ) : hasNoResults ? (
              <Combobox.Empty>{textoSinResultados}</Combobox.Empty>
            ) : null}
          </Combobox.Options>
        </Combobox.Dropdown>
      ) : null}
    </Combobox>
  );
}
