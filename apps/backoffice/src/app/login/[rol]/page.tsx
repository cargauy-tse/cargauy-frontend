import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Box, Stack, Title } from "@mantine/core";
import { I18nText } from "../../../components/I18nText";
import { BackToRoles } from "../../../components/login/BackToRoles";
import { LoginForm } from "../../../components/login/LoginForm";
import { ROLES_LOGIN, type RolLogin } from "../../../features/auth/types";

export const metadata: Metadata = {
  title: "Iniciar sesión - carga.uy Backoffice",
};

export const instant = false;

export default async function LoginRolPage({ params }: { params: Promise<{ rol: string }> }) {
  const { rol } = await params;
  const rolLogin = ROLES_LOGIN.find((r) => r.slug === rol);
  if (!rolLogin) notFound();

  return (
    <Stack flex={1} justify="center" gap="xl">
      <Box pos="relative" w="100%" maw={440} mx="auto">
        <BackToRoles />
        <Title order={1} ta="center" fz={36}>
          <I18nText k="login.title" />
        </Title>
      </Box>
      <LoginForm rol={rolLogin.rol as RolLogin} />
    </Stack>
  );
}
