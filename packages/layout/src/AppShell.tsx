import type { ReactNode } from "react";
import { Container } from "@mantine/core";
import { Footer } from "./Footer";
import classes from "./AppShell.module.css";

export type AppShellProps = {
  header: ReactNode;
  children: ReactNode;
};

export function AppShell({ header, children }: AppShellProps) {
  return (
    <div className={classes.page}>
      {header}
      <main id="main-content" className={classes.main}>
        <Container py="xl" size="xl" w="100%" className={classes.container}>
          {children}
        </Container>
      </main>
      <Footer />
    </div>
  );
}
