"use client";

import {
  CloseButton,
  Combobox,
  Input,
  InputBase,
  useCombobox,
} from "@mantine/core";
import { EtiquetaBadge } from "./EtiquetaBadge";

type Props<T extends string> = {
  value: T | null;
  onChange: (valor: T | null) => void;
  opciones: readonly { value: T; label: string }[];
  /** Texto del placeholder y del aria-label. */
  etiqueta: string;
  etiquetaQuitar: string;
};

/** Select de un valor, con cada opción como badge (como el filtro de rubro de empresas). */
export function FiltroBadgeGuia<T extends string>({
  value,
  onChange,
  opciones,
  etiqueta,
  etiquetaQuitar,
}: Props<T>) {
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });
  const seleccionada = opciones.find((o) => o.value === value);

  return (
    <Combobox
      store={combobox}
      width={190}
      onOptionSubmit={(valor) => {
        onChange(valor as T);
        combobox.closeDropdown();
      }}
    >
      <Combobox.Target>
        <InputBase
          component="button"
          type="button"
          aria-label={etiqueta}
          pointer
          w={190}
          rightSection={
            value ? (
              <CloseButton
                size="sm"
                aria-label={etiquetaQuitar}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onChange(null)}
              />
            ) : (
              <Combobox.Chevron />
            )
          }
          rightSectionPointerEvents={value ? "all" : "none"}
          onClick={() => combobox.toggleDropdown()}
        >
          {seleccionada ? (
            <EtiquetaBadge>{seleccionada.label}</EtiquetaBadge>
          ) : (
            <Input.Placeholder>{etiqueta}</Input.Placeholder>
          )}
        </InputBase>
      </Combobox.Target>

      <Combobox.Dropdown>
        <Combobox.Options>
          {opciones.map((o) => (
            <Combobox.Option key={o.value} value={o.value} active={o.value === value}>
              <EtiquetaBadge>{o.label}</EtiquetaBadge>
            </Combobox.Option>
          ))}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
