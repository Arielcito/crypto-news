import posts from '@/content/franco-posts.json';
import { prisma } from '@/lib/prisma';
import { createPost } from '@/lib/services/create-post';

/**
 * Notas de Franco Villabona que nacen de sus posteos de Instagram.
 * La tarea programada de las 16:00 y las 19:00 elige el posteo con más
 * interacción, escribe la nota (con la opinión de Franco tal como la publicó)
 * y la agrega a content/franco-posts.json. Cada corrida de la ingesta publica
 * las que todavía no existen. Idempotente por slug.
 */
type FrancoPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  instagram: string;
  content: string;
};

const DOMAIN = 'bitcoinarg.news';
const AUTHOR_SLUG = 'franco-villabona';

export type FrancoImportResult = { slug: string; result: string }[];

export async function importFrancoPosts(): Promise<FrancoImportResult> {
  const out: FrancoImportResult = [];
  for (const entry of posts as FrancoPost[]) {
    const slug = entry.slug?.trim();
    if (!slug || !entry.title || !entry.content) continue;
    if (await prisma.post.findUnique({ where: { slug }, select: { id: true } })) continue;
    const category = await prisma.domainCategories.findFirst({
      where: { domain: DOMAIN, slug: entry.category, isActive: true },
      select: { id: true },
    });
    // El posteo va embebido en su propio párrafo, al final del cuerpo.
    const content = entry.content.includes(entry.instagram)
      ? entry.content
      : `${entry.content.trimEnd()}\n\n${entry.instagram}\n`;
    try {
      await createPost({
        title: entry.title,
        content,
        excerpt: entry.excerpt,
        domain: DOMAIN,
        status: 'publish',
        categories: category ? [category.id] : [],
        authorSlug: AUTHOR_SLUG,
        slug,
      });
      out.push({ slug, result: 'publicada' });
    } catch (error) {
      out.push({ slug, result: `error: ${error instanceof Error ? error.message : String(error)}`.slice(0, 200) });
    }
  }
  return out;
}
