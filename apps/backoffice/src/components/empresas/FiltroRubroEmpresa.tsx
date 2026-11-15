"use client";

import {
  CloseButton,
  Combobox,
  Input,
  InputBase,
  useCombobox,
} from "@mantine/core";
import { RUBROS, type Rubro } from "../../features/empresas/rubros";
import { t } from "../../i18n";
import { RubroBadge } from "./RubroBadge";

type Props = {
  value: Rubro | null;
  onChange: (rubro: Rubro | null) => void;
};

export function FiltroRubroEmpresa({ value, onChange }: Props) {
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  return (
    <Combobox
      store={combobox}
      width={190}
      onOptionSubmit={(rubro) => {
        onChange(rubro as Rubro);
        combobox.closeDropdown();
      }}
    >
      <Combobox.Target>
        <InputBase
          component="button"
          type="button"
          aria-label={t("empresas.listado.filter.label")}
          pointer
          w={190}
          rightSection={
            value ? (
              <CloseButton
                size="sm"
                aria-label={t("empresas.listado.filter.clear")}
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
            <RubroBadge rubro={value} />
          ) : (
            <Input.Placeholder>
              {t("empresas.listado.filter.label")}
            </Input.Placeholder>
          )}
        </InputBase>
      </Combobox.Target>

      <Combobox.Dropdown>
        <Combobox.Options>
          {RUBROS.map((rubro) => (
            <Combobox.Option
              key={rubro}
              value={rubro}
              active={rubro === value}
            >
              <RubroBadge rubro={rubro} />
            </Combobox.Option>
          ))}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
