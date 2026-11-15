import { Badge } from "@mantine/core";
import { t } from "../../i18n";
import { hoyEnMontevideo } from "../guias/formulario";

export function VigenciaBadge({ vencimiento }: { vencimiento: string | null }) {
  if (vencimiento === null) {
    return (
      <Badge variant="light" color="gray" radius="sm">
        {t("vehiculos.validity.notLoaded")}
      </Badge>
    );
  }
  const vigente = vencimiento >= hoyEnMontevideo();
  return (
    <Badge variant="light" color={vigente ? "green" : "red"} radius="sm">
      {vigente ? t("vehiculos.validity.valid") : t("vehiculos.validity.expired")}
    </Badge>
  );
}
