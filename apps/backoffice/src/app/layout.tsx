import "@mantine/core/styles.css";
import "./globals.css";
import classes from "./layout.module.css";

import { Suspense } from "react";
import type { Metadata } from "next";
import { Open_Sans, Sora } from "next/font/google";
import {
  ColorSchemeScript,
  Container,
  MantineProvider,
  mantineHtmlProps,
} from "@mantine/core";
import { theme } from "../theme";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";
import { StoreProvider } from "../components/providers/StoreProvider";

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
});

export const metadata: Metadata = {
  title: "carga.uy - Backoffice",
  description: "Reportes, usuarios, roles y nodos periféricos",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${openSans.variable} ${sora.variable}`}
      {...mantineHtmlProps}
    >
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <MantineProvider theme={theme}>
          {/* RTK Query usa Math.random al crear el store; Next exige diferirlo con Suspense */}
          <Suspense fallback={null}>
            <StoreProvider>
              <div className={classes.page}>
                <Header />
                <main id="main-content" className={classes.main}>
                  <Container py="xl" size="xl" w="100%" className={classes.container}>
                    {children}
                  </Container>
                </main>
                <Footer />
              </div>
            </StoreProvider>
          </Suspense>
        </MantineProvider>
      </body>
    </html>
  );
}
