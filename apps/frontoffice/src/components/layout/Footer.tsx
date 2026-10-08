import Link from "next/link";
import { Box, Container, Grid, GridCol, Title } from "@mantine/core";
import { I18nText } from "../I18nText";
import type { I18nKey } from "../../i18n";
import classes from "./Footer.module.css";

type FooterLink = { label: I18nKey; href: string };

const companyLinks: FooterLink[] = [
  { label: "layout.nav.validation", href: "/empresas/validacion" },
];

const legalLinks: FooterLink[] = [
  { label: "layout.footer.accessibility", href: "https://www.gub.uy/declaracion-accesibilidad" },
  { label: "layout.footer.terms", href: "https://www.gub.uy/terminos-condiciones-uso" },
  { label: "layout.footer.privacy", href: "https://www.gub.uy/politica-de-privacidad" },
];

function LinkList({ title, links }: { title: I18nKey; links: FooterLink[] }) {
  return (
    <nav>
      <Title order={3} className={classes.subtitle}>
        <I18nText k={title} />
      </Title>
      <ul className={classes.list}>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href}>
              <I18nText k={link.label} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <Box component="footer" className={classes.footer}>
      <Container size="xl">
        <h2 className={classes.hidden}>
          <I18nText k="layout.footer.title" />
        </h2>
        <Grid gap="xl">
          <GridCol span={{ base: 12, md: 3 }}>
            <Link href="/" className={classes.logo}>
              <I18nText k="layout.header.brand" />
            </Link>
          </GridCol>
          <GridCol span={{ base: 12, md: 6 }}>
            <LinkList title="layout.nav.companies" links={companyLinks} />
          </GridCol>
        </Grid>

        <ul className={classes.disclaimer}>
          <li>
            <I18nText k="layout.footer.officialSite" />
          </li>
          {legalLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href}>
                <I18nText k={link.label} />
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </Box>
  );
}
