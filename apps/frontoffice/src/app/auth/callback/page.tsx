import type { Metadata } from "next";
import { Paper, Stack, Title } from "@mantine/core";
import { I18nText } from "../../../components/I18nText";
import { CallbackGubUy } from "../../../components/login/CallbackGubUy";

export const metadata: Metadata = {
  title: "Iniciando sesión - carga.uy Frontoffice",
};

export default function CallbackPage() {
  return (
    <Stack flex={1} justify="center" gap="xl">
      <Title order={1} ta="center" fz={36}>
        <I18nText k="login.callbackTitle" />
      </Title>
      <Paper withBorder shadow="sm" radius="md" p="xl" w="100%" maw={440} mx="auto">
        <CallbackGubUy />
      </Paper>
    </Stack>
  );
}
