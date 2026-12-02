import { GUIDES } from "@/lib/guides";
import { lowValueAutomatedPostIds, thinLegacyPostIds } from "@/lib/services/low-value-posts";
import { removeAccents } from "@/lib/utils";
import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

const KNOWN_DOMAINS = ["bitcoinarg.news"] as const;

type KnownDomain = (typeof KNOWN_DOMAINS)[number];

function detectDomain(): KnownDomain {
  if (process.env.NODE_ENV === "production") return "bitcoinarg.news";
  try {
    const h = headers();
    const detected = h.get("x-detected-domain");
    if (detected && (KNOWN_DOMAINS as readonly string[]).includes(detected)) {
      return detected as KnownDomain;
    }
    const host = (h.get("x-forwarded-host") || h.get("host") || "")
      .replace(/^www\./, "")
      .split(":")[0];
    if ((KNOWN_DOMAINS as readonly string[]).includes(host)) {
      return host as KnownDomain;
    }
  } catch {
    // headers() may fail outside a request context — fall through to env
  }
  const envDomain = process.env.NEXT_PUBLIC_DOMAIN;
  if (envDomain && (KNOWN_DOMAINS as readonly string[]).includes(envDomain)) {
    return envDomain as KnownDomain;
  }
  return "bitcoinarg.news";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const domain = detectDomain();
  const base = `https://${domain}`;

  const [posts, categories, authors] = await Promise.all([
    prisma.post
      .findMany({
        where: { domain, status: "publish", isActive: true },
        select: {
          id: true,
          slug: true,
          modified: true,
          date: true,
          categories: {
            select: { slug: true, isActive: true },
            where: { isActive: true },
            take: 1,
          },
        },
        orderBy: { date: "desc" },
        take: 5000,
      })
      .catch((error) => {
        console.error("[sitemap] posts query failed:", error);
        return [] as Array<{
          id: number;
          slug: string;
          modified: Date | null;
          date: Date | null;
          categories: { slug: string; isActive: boolean }[];
        }>;
      }),
    prisma.domainCategories
      .findMany({
        // Solo categorías con notas publicadas: una vacía no aporta nada al índice.
        where: {
          domain,
          isActive: true,
          posts: { some: { status: "publish", isActive: true } },
        },
        select: { slug: true },
      })
      .catch((error) => {
        console.error("[sitemap] categories query failed:", error);
        return [] as { slug: string }[];
      }),
    prisma.author
      .findMany({
        where: { domain, isActive: true },
        select: { slug: true, updatedAt: true },
      })
      .catch((error) => {
        console.error("[sitemap] authors query failed:", error);
        return [] as { slug: string; updatedAt: Date | null }[];
      }),
  ]);

  const now = new Date();

  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: `${base}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${base}/noticias`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.8,
    },
    {
      url: `${base}/dolar-cripto`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${base}/precio-bitcoin`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${base}/guias`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...GUIDES.map((g) => ({
      url: `${base}/guias/${g.slug}`,
      lastModified: new Date(`${g.updated}T12:00:00-03:00`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${base}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${base}/politica-editorial`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${base}/contacto`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${base}/autores`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.5,
    },
  ];

  const authorUrls: MetadataRoute.Sitemap = authors.map((a) => ({
    url: `${base}/autores/${a.slug}`,
    lastModified: a.updatedAt ?? now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  // Una URL por categoría, sin tildes ni mayúsculas: es la canónica de la página.
  const categorySlugs = Array.from(
    new Set(categories.map((c) => removeAccents(c.slug).toLowerCase())),
  );
  const categoryUrls: MetadataRoute.Sitemap = categorySlugs.map((slug) => ({
    url: `${base}/categories/${slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  // Las notas automáticas de relevancia baja llevan noindex: no van al sitemap.
  // Tampoco las notas viejas flojas (cortas y sin fuentes), que llevan noindex.
  const [lowValue, thin] = await Promise.all([
    lowValueAutomatedPostIds().catch(() => new Set<number>()),
    thinLegacyPostIds().catch(() => new Set<number>()),
  ]);
  const postUrls: MetadataRoute.Sitemap = posts
    .filter((p) => p.categories.length > 0 && !lowValue.has(p.id) && !thin.has(p.id))
    .map((p) => ({
      url: `${base}/${p.categories[0].slug}/${p.slug}`,
      lastModified: p.modified ?? p.date ?? now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  return [...staticUrls, ...categoryUrls, ...authorUrls, ...postUrls];
}
