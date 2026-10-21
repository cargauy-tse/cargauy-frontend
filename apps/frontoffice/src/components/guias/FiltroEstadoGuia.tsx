"use client";

import {
  CloseButton,
  Combobox,
  Input,
  InputBase,
  useCombobox,
} from "@mantine/core";
import { ESTADOS_GUIA, type EstadoGuia } from "../../features/guias/types";
import { t } from "../../i18n";
import { EstadoGuiaBadge } from "./EstadoGuiaBadge";

type Props = {
  value: EstadoGuia | null;
  onChange: (estado: EstadoGuia | null) => void;
};

export function FiltroEstadoGuia({ value, onChange }: Props) {
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  return (
    <Combobox
      store={combobox}
      width={190}
      onOptionSubmit={(estado) => {
        onChange(estado as EstadoGuia);
        combobox.closeDropdown();
      }}
    >
      <Combobox.Target>
        <InputBase
          component="button"
          type="button"
          aria-label={t("guias.listado.filter.label")}
          pointer
          w={190}
          rightSection={
            value ? (
              <CloseButton
                size="sm"
                aria-label={t("guias.listado.filter.clear")}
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
          {value ? (
            <EstadoGuiaBadge estado={value} />
          ) : (
            <Input.Placeholder>
              {t("guias.listado.filter.label")}
            </Input.Placeholder>
          )}
        </InputBase>
      </Combobox.Target>

      <Combobox.Dropdown>
        <Combobox.Options>
          {ESTADOS_GUIA.map((estado) => (
            <Combobox.Option
              key={estado}
              value={estado}
              active={estado === value}
            >
              <EstadoGuiaBadge estado={estado} />
            </Combobox.Option>
          ))}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
