import { hasAffiliateLinks, isAffiliateUrl } from "@/lib/affiliate";
import { isLowValueAutomatedPost, isThinLegacyPost } from "@/lib/services/low-value-posts";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import Image from "next/image";
import { Clock, Calendar } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Container } from "@/components/craft";
import { RecommendedPosts } from "@/components/recommended-posts";
import { Breadcrumb } from "@/components/breadcrumb";
import { TableOfContents } from "@/components/table-of-contents";
import { JsonLd } from "@/components/json-ld";
import { AuthorBio } from "@/components/author-bio";
import { FollowX } from "@/components/follow-x";
import { RelatedGuide } from "@/components/related-guide";
import { InstagramEmbed, instagramEmbedUrl } from "@/components/instagram-embed";
import { seoOverrideFor } from "@/lib/services/seo-agent";
import {
  getPostBySlugServer,
  getRecentPostsForRecommendations,
} from "@/lib/api/posts-server";
import {
  absoluteUrl,
  breadcrumbSchema,
  detectRequestDomain,
  faqPageSchema,
  getSiteIdentity,
  newsArticleSchema,
} from "@/lib/seo";
import { extractFaqs } from "@/lib/faq-parser";
import type { Author } from "@/types/author";

interface PageProps {
  params: { category: string; slug: string };
  searchParams: { domain?: string };
}

function stripMarkdown(text: string, max = 160): string {
  const stripped = text
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#*_`>~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (stripped.length <= max) return stripped;
  return `${stripped.slice(0, max - 1)}…`;
}

function buildAuthorRef(author: Author | null) {
  if (!author) return undefined;
  return {
    name: author.name,
    slug: author.slug,
    bio: author.bio,
    avatar: author.avatar,
    jobTitle: author.jobTitle,
    twitter: author.twitter,
    linkedin: author.linkedin,
    website: author.website,
  };
}

// Se cachea y se regenera cada hora (antes se armaba en cada visita).
export const revalidate = 3600;

/**
 * Lista vacía a propósito: no se arma nada en el build, pero con esto Next
 * cachea cada página la primera vez que alguien la pide (ISR) en vez de
 * armarla en cada visita.
 */
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPostBySlugServer(params.slug, { preview: draftMode().isEnabled });
  if (!post) {
    return {
      title: "Noticia no encontrada",
      description: "La noticia que buscas no existe o fue eliminada.",
      robots: { index: false, follow: false },
    };
  }

  const identity = getSiteIdentity();
  const categorySlug = post.categories[0]?.slug || params.category;
  const path = `/${categorySlug}/${post.slug}`;
  const url = absoluteUrl(path);
  const description =
    (post.excerpt && stripMarkdown(post.excerpt)) ||
    stripMarkdown(post.content);
  const image = post.featuredMedia || absoluteUrl(identity.logo);
  const publishedTime = new Date(post.date).toISOString();
  // Notas automáticas de relevancia baja: siguen online pero no se indexan.
  const lowValue =
    (await isLowValueAutomatedPost(post.id).catch(() => false)) ||
    (await isThinLegacyPost(post.id).catch(() => false));
  // Título y descripción para Google que dejó el agente SEO (el título visible no cambia).
  const seo = await seoOverrideFor(post.id).catch(() => null);
  const seoTitle = seo?.title || post.title;
  const seoDescription = seo?.description || description;

  return {
    title: seoTitle,
    description: seoDescription,
    alternates: { canonical: path },
    ...(lowValue && { robots: { index: false, follow: true } }),
    authors: post.authorRef ? [{ name: post.authorRef.name }] : undefined,
    openGraph: {
      type: "article",
      url,
      title: seoTitle,
      description: seoDescription,
      siteName: identity.name,
      locale: identity.locale,
      images: [{ url: image, alt: post.title }],
      publishedTime,
      authors: post.authorRef ? [post.authorRef.name] : undefined,
      section: post.categories[0]?.name,
      tags: post.categories.map((c) => c.name),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [image],
      creator: identity.twitterHandle,
      site: identity.twitterHandle,
    },
  };
}

export default async function PostPage({ params }: PageProps) {
  const post = await getPostBySlugServer(params.slug, { preview: draftMode().isEnabled });

  if (!post) {
    notFound();
  }

  const domain = detectRequestDomain();
  const recommended = await getRecentPostsForRecommendations(domain, post.slug, 10);
  const identity = getSiteIdentity();
  const categorySlug = post.categories[0]?.slug || params.category;
  const categoryName = post.categories[0]?.name || "Sin categoría";
  const path = `/${categorySlug}/${post.slug}`;
  const url = absoluteUrl(path);
  const description =
    (post.excerpt && stripMarkdown(post.excerpt)) ||
    stripMarkdown(post.content);
  const image = post.featuredMedia || absoluteUrl(identity.logo);

  const articleJsonLd = newsArticleSchema({
    title: post.title,
    description,
    url,
    image,
    datePublished: post.date,
    section: categoryName,
    author: buildAuthorRef(post.authorRef),
  });

  const breadcrumbJsonLd = breadcrumbSchema([
    { name: "Inicio", url: absoluteUrl("/") },
    { name: categoryName, url: absoluteUrl(`/categories/${categorySlug}`) },
    { name: post.title, url },
  ]);

  const faqs = extractFaqs(post.content);
  const faqJsonLd = faqPageSchema(faqs);

  // Publicidad: nota paga (etiqueta "Publicidad" en el panel) o con links de afiliado.
  const paid = post.paid;
  const affiliate = hasAffiliateLinks(post.content);
  const sponsored = paid || affiliate;

  return (
    <Container>
      <JsonLd data={articleJsonLd} id="ld-article" />
      <JsonLd data={breadcrumbJsonLd} id="ld-breadcrumb" />
      {faqJsonLd && <JsonLd data={faqJsonLd} id="ld-faq" />}
      <div className="py-8">
        <Breadcrumb
          items={[
            { label: "Inicio", href: "/" },
            { label: categoryName, href: `/categories/${categorySlug}` },
            { label: post.title, href: path },
          ]}
        />

        <div className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <article className="prose prose-lg max-w-none dark:prose-invert">
              <h1 className="text-4xl font-bold mb-6">{post.title}</h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full font-medium">
                  {categoryName}
                </span>
                {post.authorRef && (
                  <span>
                    Por{" "}
                    <a
                      href={`/autores/${post.authorRef.slug}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {post.authorRef.name}
                    </a>
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <time dateTime={new Date(post.date).toISOString()}>
                    {new Date(post.date).toLocaleDateString("es-ES", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {Math.ceil(post.content.split(" ").length / 200)} min
                </span>
              </div>

              <p className="text-xl text-muted-foreground mb-8">
                {post.excerpt || "Descubre los detalles más relevantes de esta noticia..."}
              </p>

              {post.featuredMedia && (
                <div className="aspect-video relative overflow-hidden rounded-lg mb-8 ring-1 ring-border/50">
                  <Image
                    src={post.featuredMedia}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    priority
                  />
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-3">
                  {sponsored && (
                    <aside
                      role="note"
                      className="not-prose mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
                    >
                      <p className="font-semibold uppercase tracking-wide">
                        {paid ? "Publicidad · Contenido patrocinado" : "Contenido patrocinado"}
                      </p>
                      <p className="mt-1">
                        {paid && (
                          <>
                            Esta nota es contenido pago de un anunciante. No fue elaborada por la
                            Redacción de BITCOINARG.news, no representa su opinión y no es una
                            recomendación de inversión.{" "}
                          </>
                        )}
                        {affiliate && (
                          <>
                            Incluye enlaces de afiliado: BITCOINARG.news puede recibir una comisión si
                            te registrás a través de ellos.{" "}
                          </>
                        )}
                        Investigá por tu cuenta (DYOR) y, antes de operar con cualquier plataforma,
                        verificá si está registrada ante la{" "}
                        <a
                          href="https://www.argentina.gob.ar/cnv"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          CNV
                        </a>
                        .{affiliate && " Operar con productos apalancados implica un alto riesgo de pérdida."}
                      </p>
                    </aside>
                  )}
                  <div className="prose prose-lg dark:prose-invert max-w-none">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        // Un link solo a un posteo de Instagram, en su propio párrafo, se muestra embebido.
                        p: ({ node, children }) => {
                          const only = node?.children?.length === 1 ? node.children[0] : null;
                          const href =
                            only && only.type === "element" && only.tagName === "a"
                              ? String(only.properties?.href ?? "")
                              : "";
                          const embed = instagramEmbedUrl(href);
                          return embed ? <InstagramEmbed src={embed} href={href} /> : <p>{children}</p>;
                        },
                        a: ({ href, children, title }) =>
                          isAffiliateUrl(href) || (paid && /^https?:\/\//.test(href ?? "") && !/bitcoinarg\.news/.test(href ?? "")) ? (
                            <a
                              href={href}
                              title={title}
                              target="_blank"
                              rel="sponsored nofollow noopener noreferrer"
                            >
                              {children}
                            </a>
                          ) : (
                            <a href={href} title={title}>
                              {children}
                            </a>
                          ),
                      }}
                    >
                      {post.content}
                    </ReactMarkdown>
                  </div>
                </div>
                <div className="hidden lg:block lg:col-span-1">
                  <TableOfContents content={post.content} />
                </div>
              </div>

              <RelatedGuide title={post.title} content={post.content} />
              <FollowX />
              {post.authorRef && <AuthorBio author={post.authorRef} />}
            </article>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <RecommendedPosts currentPostId={post.slug} posts={recommended} />
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
