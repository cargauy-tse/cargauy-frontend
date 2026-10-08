import { t, type I18nKey } from "../i18n";

export function I18nText({ k }: { k: I18nKey }) {
  return <>{t(k)}</>;
}
