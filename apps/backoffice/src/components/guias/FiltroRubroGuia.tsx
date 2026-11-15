"use client";

import { RUBROS, type Rubro } from "../../features/guias/types";
import { t } from "../../i18n";
import { FiltroBadgeGuia } from "./FiltroBadgeGuia";

type Props = {
  value: Rubro | null;
  onChange: (rubro: Rubro | null) => void;
};

const OPCIONES = RUBROS.map((r) => ({ value: r, label: t(`guias.alta.rubros.${r}`) }));

export function FiltroRubroGuia({ value, onChange }: Props) {
  return (
    <FiltroBadgeGuia
      value={value}
      onChange={onChange}
      opciones={OPCIONES}
      etiqueta={t("guias.listado.filter.rubroCliente")}
      etiquetaQuitar={t("guias.listado.filter.clearRubroCliente")}
    />
  );
}
