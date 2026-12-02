import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Section, Container, Prose } from "@/components/craft";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { PostCard } from "@/app/posts/post-card";
import { prisma } from "@/lib/prisma";
import type Post from "@/types/post";
import {
  absoluteUrl,
  breadcrumbSchema,
  collectionPageSchema,
  detectRequestDomain,
  getSiteIdentity,
} from "@/lib/seo";

// Se cachea y se regenera cada 300 s (antes se armaba en cada visita).
export const revalidate = 300;

/**
 * Archivo de todas las notas, con paginación en links reales (?page=N). La
 * paginación de la portada es de JavaScript: sin esta página Google no podía
 * recorrer las notas viejas siguiendo enlaces, solo por el sitemap.
 */

const PER_PAGE = 24;

function pageFrom(searchParams: { page?: string }): number {
  const n = Number(searchParams.page ?? "1");
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

const pagePath = (page: number) => (page > 1 ? `/noticias?page=${page}` : "/noticias");

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { page?: string };
}): Promise<Metadata> {
  const identity = getSiteIdentity();
  const page = pageFrom(searchParams);
  const title = page > 1 ? `Todas las noticias, página ${page}` : "Todas las noticias cripto";
  const description = `Archivo de noticias sobre Bitcoin, criptomonedas, stablecoins y regulación en Argentina y Latinoamérica de ${identity.name}.`;
  return {
    title,
    description,
    alternates: { canonical: pagePath(page) },
    openGraph: { type: "website", url: absoluteUrl(pagePath(page)), title, description, siteName: identity.name },
  };
}

export default async function NoticiasPage({ searchParams }: { searchParams: { page?: string } }) {
  const domain = detectRequestDomain();
  const page = pageFrom(searchParams);
  const where = { domain, status: "publish", isActive: true };

  const [total, rows] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      include: { categories: { select: { id: true, name: true, slug: true } } },
      orderBy: { date: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  if (page > totalPages) notFound();

  const posts: Post[] = rows.map((p) => ({
    id: p.id,
    title: p.title,
    excerpt: p.excerpt ?? "",
    date: p.date.toISOString(),
    content: p.content,
    categories: p.categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
    featuredMedia: p.featuredMedia ?? "",
    slug: p.slug,
    domain: p.domain,
  }));

  const url = absoluteUrl(pagePath(page));
  const nearby = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2
  );

  return (
    <Section>
      <JsonLd
        data={collectionPageSchema({ name: "Todas las noticias", description: "Archivo de noticias.", url })}
        id="ld-collection"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Inicio", url: absoluteUrl("/") },
          { name: "Todas las noticias", url: absoluteUrl("/noticias") },
        ])}
        id="ld-breadcrumb"
      />
      <Container className="space-y-6">
        <Breadcrumb
          items={[
            { label: "Inicio", href: "/" },
            { label: "Todas las noticias", href: "/noticias" },
          ]}
        />
        <Prose>
          <h1>{page > 1 ? `Todas las noticias · página ${page}` : "Todas las noticias"}</h1>
        </Prose>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>

        <nav aria-label="Paginación" className="flex flex-wrap items-center justify-center gap-2 pt-4 text-sm">
          {page > 1 && (
            <Link href={pagePath(page - 1)} rel="prev" className="rounded-md border px-3 py-2 hover:bg-accent">
              ← Anteriores
            </Link>
          )}
          {nearby.map((p, i) => (
            <span key={p} className="flex items-center gap-2">
              {i > 0 && p - nearby[i - 1] > 1 && <span className="text-muted-foreground">…</span>}
              <Link
                href={pagePath(p)}
                aria-current={p === page ? "page" : undefined}
                className={`rounded-md px-3 py-2 ${p === page ? "border font-semibold" : "hover:bg-accent"}`}
              >
                {p}
              </Link>
            </span>
          ))}
          {page < totalPages && (
            <Link href={pagePath(page + 1)} rel="next" className="rounded-md border px-3 py-2 hover:bg-accent">
              Siguientes →
            </Link>
          )}
        </nav>
      </Container>
    </Section>
  );
}
