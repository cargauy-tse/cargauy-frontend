import { Stack, Title } from "@mantine/core";

export type PerfilUsuarioProps = {
  titulo: string;
};

export function PerfilUsuario({ titulo }: PerfilUsuarioProps) {
  return (
    <Stack>
      <Title order={1}>{titulo}</Title>
    </Stack>
  );
}
