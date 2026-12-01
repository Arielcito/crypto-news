import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Section, Container, Prose } from "@/components/craft";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { RelatedLinks } from "@/components/live-quotes";
import { GUIDES, getGuide } from "@/lib/guides";
import {
  absoluteUrl,
  breadcrumbSchema,
  faqPageSchema,
  getSiteIdentity,
  webPageSchema,
} from "@/lib/seo";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const guide = getGuide(params.slug);
  if (!guide) return {};
  const identity = getSiteIdentity();
  const path = `/guias/${guide.slug}`;
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: absoluteUrl(path),
      title: guide.title,
      description: guide.description,
      siteName: identity.name,
      locale: identity.locale,
      modifiedTime: guide.updated,
    },
    twitter: { card: "summary_large_image", title: guide.title, description: guide.description, site: identity.twitterHandle },
  };
}

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00-03:00`).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const guide = getGuide(params.slug);
  if (!guide) return notFound();
  const url = absoluteUrl(`/guias/${guide.slug}`);

  return (
    <Section>
      <JsonLd data={webPageSchema({ url, headline: guide.title, description: guide.description })} id="ld-webpage" />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Inicio", url: absoluteUrl("/") },
          { name: "Guías", url: absoluteUrl("/guias") },
          { name: guide.shortTitle, url },
        ])}
        id="ld-breadcrumb"
      />
      <JsonLd data={faqPageSchema(guide.faq)!} id="ld-faq" />

      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: "Inicio", href: "/" },
            { label: "Guías", href: "/guias" },
            { label: guide.shortTitle, href: `/guias/${guide.slug}` },
          ]}
        />
        <Prose>
          <h1>{guide.title}</h1>
          <p className="text-sm text-muted-foreground">
            Por la Redacción de BitcoinArg · Actualizada el {formatDate(guide.updated)}
          </p>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) =>
                href?.startsWith("http") ? (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ) : (
                  <a href={href}>{children}</a>
                ),
            }}
          >
            {guide.body}
          </ReactMarkdown>

          <h2>Preguntas frecuentes</h2>
          {guide.faq.map((f) => (
            <div key={f.question}>
              <h3>{f.question}</h3>
              <p>{f.answer}</p>
            </div>
          ))}

          <h2>Seguí leyendo</h2>
          <RelatedLinks links={guide.related} />
        </Prose>
      </Container>
    </Section>
  );
}
