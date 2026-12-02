import "server-only";

import { prisma } from "@/lib/prisma";
import { checkAdminSession } from "@/lib/admin-auth";
import { isSponsoredTag } from "@/lib/affiliate";
import type Post from "@/types/post";
import type { Author } from "@/types/author";

export type PostWithAuthor = Post & { authorRef: Author | null; paid: boolean };

function cleanUrls(text: string | null | undefined): string {
  if (!text) return "";
  return text.replace(/<(https?:\/\/[^>]+)>/g, "$1");
}

/**
 * `preview`: solo en modo vista previa (draftMode, que activa /api/preview para
 * un admin) se pueden ver borradores. Las páginas públicas se cachean, así que
 * no pueden leer la sesión: sin preview, un borrador es un 404.
 */
export async function getPostBySlugServer(
  slug: string,
  { preview = false }: { preview?: boolean } = {},
): Promise<PostWithAuthor | null> {
  let record;
  try {
    record = await prisma.post.findFirst({
      where: { slug, isActive: true, domain: "bitcoinarg.news" },
      include: {
        categories: { select: { id: true, name: true, slug: true } },
        tags: { select: { slug: true } },
        authorRef: true,
      },
    });
  } catch (error) {
    console.error("[posts-server] getPostBySlugServer failed:", error);
    return null;
  }

  if (!record) return null;

  // Los borradores sólo los ve el admin (el preview de /admin/posts usa esta misma URL).
  if (record.status !== "publish") {
    if (!preview) return null;
    if (!(await checkAdminSession().catch(() => false))) return null;
  }

  return {
    id: record.id,
    title: record.title,
    excerpt: cleanUrls(record.excerpt),
    date: record.date.toISOString(),
    content: cleanUrls(record.content),
    categories: record.categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
    })),
    featuredMedia: cleanUrls(record.featuredMedia),
    paid: record.tags.some((t: { slug: string }) => isSponsoredTag(t.slug)),
    slug: record.slug,
    domain: record.domain,
    authorRef: record.authorRef
      ? {
          id: record.authorRef.id,
          name: record.authorRef.name,
          slug: record.authorRef.slug,
          bio: record.authorRef.bio,
          avatar: record.authorRef.avatar,
          email: record.authorRef.email,
          twitter: record.authorRef.twitter,
          linkedin: record.authorRef.linkedin,
          website: record.authorRef.website,
          credentials: record.authorRef.credentials,
          jobTitle: record.authorRef.jobTitle,
          domain: record.authorRef.domain,
          isActive: record.authorRef.isActive,
        }
      : null,
  };
}

export async function getRecentPostsForRecommendations(
  domain: string,
  excludeSlug: string,
  limit = 10,
): Promise<Post[]> {
  let records;
  try {
    records = await prisma.post.findMany({
      where: { domain, status: "publish", slug: { not: excludeSlug }, isActive: true },
      orderBy: { date: "desc" },
      take: limit,
      include: {
        categories: { select: { id: true, name: true, slug: true } },
      },
    });
  } catch (error) {
    console.error("[posts-server] getRecentPostsForRecommendations failed:", error);
    return [];
  }

  return records.map((p) => ({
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
}
