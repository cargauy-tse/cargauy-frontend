"use client";

import { TIPOS_CARGA, type TipoCarga } from "../../features/guias/types";
import { t } from "../../i18n";
import { FiltroBadgeGuia } from "./FiltroBadgeGuia";

type Props = {
  value: TipoCarga | null;
  onChange: (tipo: TipoCarga | null) => void;
};

const OPCIONES = TIPOS_CARGA.map((c) => ({ value: c, label: t(`guias.alta.tiposCarga.${c}`) }));

export function FiltroTipoCargaGuia({ value, onChange }: Props) {
  return (
    <FiltroBadgeGuia
      value={value}
      onChange={onChange}
      opciones={OPCIONES}
      etiqueta={t("guias.listado.filter.tipoCarga")}
      etiquetaQuitar={t("guias.listado.filter.clearTipoCarga")}
    />
  );
}
