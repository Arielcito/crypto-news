import type { Metadata } from "next";
import Link from "next/link";

import { Section, Container, Prose } from "@/components/craft";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { GUIDES } from "@/lib/guides";
import { absoluteUrl, breadcrumbSchema, getSiteIdentity, webPageSchema } from "@/lib/seo";

const TITLE = "Guías de bitcoin y cripto para Argentina";
const DESCRIPTION =
  "Guías prácticas para operar cripto en Argentina: cómo comprar bitcoin y USDT, cómo verificar exchanges registrados en la CNV y cómo declarar criptomonedas ante ARCA.";

export function generateMetadata(): Metadata {
  const identity = getSiteIdentity();
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/guias" },
    openGraph: { type: "website", url: absoluteUrl("/guias"), title: TITLE, description: DESCRIPTION, siteName: identity.name, locale: identity.locale },
  };
}

export default function GuiasPage() {
  const url = absoluteUrl("/guias");
  return (
    <Section>
      <JsonLd data={webPageSchema({ url, headline: TITLE, description: DESCRIPTION })} id="ld-webpage" />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Inicio", url: absoluteUrl("/") },
          { name: "Guías", url },
        ])}
        id="ld-breadcrumb"
      />
      <Container className="space-y-8">
        <Breadcrumb items={[{ label: "Inicio", href: "/" }, { label: "Guías", href: "/guias" }]} />
        <Prose>
          <h1>{TITLE}</h1>
          <p className="lead">{DESCRIPTION}</p>
          {GUIDES.map((g) => (
            <div key={g.slug}>
              <h2>
                <Link href={`/guias/${g.slug}`}>{g.title}</Link>
              </h2>
              <p>{g.description}</p>
            </div>
          ))}
        </Prose>
      </Container>
    </Section>
  );
}
