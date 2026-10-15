"use client";

import { useState } from "react";
import { Button, Stack, Text } from "@mantine/core";
import { API_URL } from "../../lib/api";
import { t } from "../../i18n";
import { ROLES_LOGIN, type RolLogin } from "../../features/auth/types";

const URL_LOGIN = `${API_URL}/auth/gubuy/login`;

/**
 * Lleva al usuario al login de gub.uy a través del backend, que conduce el
 * flujo OIDC, guarda la sesión en una cookie httpOnly y vuelve a /auth/callback
 * (con #error=<codigo> si algo falló).
 */
export function LoginGubUy() {
  const [redirigiendo, setRedirigiendo] = useState(false);

  function ingresar(rol: RolLogin) {
    setRedirigiendo(true);
    const url = new URL(URL_LOGIN);
    url.searchParams.set("returnTo", `${window.location.origin}/auth/callback`);
    url.searchParams.set("rol", rol);
    window.location.assign(url.toString());
  }

  return (
    <Stack gap="lg">
      <Text ta="center" fw={600}>{t("login.loginWith")}</Text>
      {ROLES_LOGIN.map((r) => (
        <Button
          key={r.rol}
          size="lg"
          loading={redirigiendo}
          onClick={() => ingresar(r.rol)}
        >
          {t(r.optionKey)}
        </Button>
      ))}
    </Stack>
  );
}
