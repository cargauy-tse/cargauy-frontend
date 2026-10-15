import type { Metadata } from "next";
import { Paper, Stack, Title } from "@mantine/core";
import { I18nText } from "../../components/I18nText";
import { LoginGubUy } from "../../components/login/LoginGubUy";

export const metadata: Metadata = {
  title: "Iniciar sesión - carga.uy Frontoffice",
};

export default function LoginPage() {
  return (
    <Stack flex={1} justify="center" gap="xl">
      <Title order={1} ta="center" fz={36}>
        <I18nText k="login.title" />
      </Title>
      <Paper withBorder shadow="sm" radius="md" p="xl" w="100%" maw={440} mx="auto">
        <LoginGubUy />
      </Paper>
    </Stack>
  );
}
