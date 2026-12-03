import { AI_DISCLOSURE_MARK, withAiDisclosure } from '@/lib/ai-disclosure';
import { SPONSORED_TAG_SLUGS } from '@/lib/affiliate';
import { prisma } from '@/lib/prisma';

const DOMAIN = 'bitcoinarg.news';
/** Firma por defecto anterior (hasta el 27/11/2026). */
const LEGACY_DEFAULT_AUTHOR_SLUG = 'franco-villabona';
/**
 * Solo las notas de antes de esta fecha eran la firma por defecto. Desde el 2/12/2026
 * Franco tiene perfil propio: lo que firme de acá en adelante es suyo y no se toca.
 */
const LEGACY_CUTOFF = new Date('2026-12-02T03:00:00Z');
const REDACCION_SLUG = 'redaccion-bitcoinarg';


export interface FixIngestedAuthorsResult {
  ingestedPosts: number;
  needFix: number;
  updated: number;
  /** Notas con otra firma que no salieron de esta ingesta: para decidir aparte. */
  otherPostsWithAnotherAuthor: number;
}

/**
 * Notas que publicó la ingesta automática: las firma la Redacción (no una persona)
 * y les agrega el aviso de IA al pie. Solo toca posts registrados en
 * `ingested_items`, así que nunca cambia una nota escrita a mano. Es idempotente:
 * una vez corregidas, las corridas siguientes no cambian nada.
 */
export async function fixIngestedAuthors({ dryRun = false } = {}): Promise<FixIngestedAuthorsResult | null> {
  const redaccion = await prisma.author.findFirst({
    where: { slug: REDACCION_SLUG, domain: DOMAIN, isActive: true },
    select: { id: true },
  });
  if (!redaccion) return null;

  const ingested = await prisma.ingestedItem.findMany({
    where: { postId: { not: null } },
    select: { postId: true },
  });
  const postIds = ingested.map((i) => i.postId as number);

  const posts = await prisma.post.findMany({
    // Las notas pagas (etiqueta Publicidad) no son de la Redacción: no se tocan.
    where: { id: { in: postIds }, domain: DOMAIN, tags: { none: { slug: { in: SPONSORED_TAG_SLUGS } } } },
    select: { id: true, content: true, authorRefId: true },
  });
  const toFix = posts.filter(
    (p) => p.authorRefId !== redaccion.id || !p.content.includes(AI_DISCLOSURE_MARK)
  );

  const otherPostsWithAnotherAuthor = await prisma.post.count({
    where: { domain: DOMAIN, id: { notIn: postIds }, authorRefId: { not: redaccion.id } },
  });

  let updated = 0;
  if (!dryRun) {
    for (const p of toFix) {
      await prisma.post.update({
        where: { id: p.id },
        data: {
          authorRefId: redaccion.id,
          ...(p.content.includes(AI_DISCLOSURE_MARK) ? {} : { content: withAiDisclosure(p.content) }),
        },
      });
      updated++;
    }
  }

  // Notas viejas (de antes de la ingesta, por ejemplo de Make) firmadas por el autor
  // que era la firma por defecto: el dueño del sitio confirmó (1/12/2026) que pasan a
  // la Redacción. Las de otros autores no se tocan.
  if (!dryRun) {
    const legacy = await prisma.author.findFirst({
      where: { slug: LEGACY_DEFAULT_AUTHOR_SLUG, domain: DOMAIN },
      select: { id: true },
    });
    if (legacy) {
      const moved = await prisma.post.updateMany({
        where: { domain: DOMAIN, authorRefId: legacy.id, date: { lt: LEGACY_CUTOFF } },
        data: { authorRefId: redaccion.id },
      });
      updated += moved.count;
    }
  }

  return { ingestedPosts: posts.length, needFix: toFix.length, updated, otherPostsWithAnotherAuthor };
}
