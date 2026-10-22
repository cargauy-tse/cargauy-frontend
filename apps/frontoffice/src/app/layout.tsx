import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "dayjs/locale/es";

import { Suspense } from "react";
import type { Metadata } from "next";
import { Open_Sans, Sora } from "next/font/google";
import {
  ColorSchemeScript,
  MantineProvider,
  mantineHtmlProps,
} from "@mantine/core";
import { DatesProvider } from "@mantine/dates";
import { theme } from "../theme";
import { StoreProvider } from "../components/providers/StoreProvider";
import { Header } from "../components/layout/Header";
import { BarraEmpresa } from "../components/layout/BarraEmpresa";
import { AppShell } from "@cargauy/layout";

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
});

export const metadata: Metadata = {
  title: "carga.uy - Frontoffice",
  description: "Gestión de empresas, vehículos, guías e infracciones",
};

export const instant = false;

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
        <DatesProvider settings={{ locale: "es" }}>
          {/* el store usa Math.random al crearse: Next exige Suspense */}
          <Suspense fallback={null}>
            <StoreProvider>
              <AppShell header={
                  <>
                    <Header />
                    <BarraEmpresa />
                  </>
                }>{children}</AppShell>
            </StoreProvider>
          </Suspense>
        </DatesProvider>
        </MantineProvider>
      </body>
    </html>
  );
}
