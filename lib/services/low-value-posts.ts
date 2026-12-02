import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

/**
 * Por debajo de este puntaje, una nota automática es de interés bajo para el
 * lector argentino (escala de relevancia de news-ingest.ts). La ingesta ya no
 * crea notas por debajo de este umbral; las viejas siguen online pero sin indexar,
 * para que no pesen en la evaluación de calidad del sitio entero.
 */
export const LOW_VALUE_RELEVANCIA = 60;

/** Ids de notas que publicó la ingesta con relevancia baja. */
export async function lowValueAutomatedPostIds(): Promise<Set<number>> {
  const rows = await prisma.ingestedItem.findMany({
    where: { postId: { not: null }, relevancia: { lt: LOW_VALUE_RELEVANCIA } },
    select: { postId: true },
  });
  return new Set(rows.map((r) => r.postId as number));
}

export async function isLowValueAutomatedPost(postId: number): Promise<boolean> {
  const row = await prisma.ingestedItem.findFirst({
    where: { postId, relevancia: { lt: LOW_VALUE_RELEVANCIA } },
    select: { id: true },
  });
  return row !== null;
}

/**
 * Notas viejas flojas: más de 30 días, menos de 300 palabras y ningún link a
 * una fuente externa. Son en su mayoría reescrituras cortas de 2025 (llegaron a
 * ~300 por mes) y Google evalúa la calidad del sitio entero: siguen online para
 * quien llegue por un link, pero sin indexar y fuera del sitemap.
 *
 * La condición vive en SQL para que la página y el sitemap usen la misma regla.
 * KEEP_POST_IDS: notas que traen visitas desde Google aunque cumplan la regla
 * (se llena con los datos de Search Console).
 */
export const THIN_MIN_WORDS = 300;
export const THIN_MIN_AGE_DAYS = 30;
export const KEEP_POST_IDS: number[] = [];

const thinCondition = Prisma.sql`
  p.domain = 'bitcoinarg.news'
  AND p.status = 'publish'
  AND p.featured = false
  AND p.date < now() - make_interval(days => ${Prisma.raw(String(THIN_MIN_AGE_DAYS))})
  AND coalesce(array_length(regexp_split_to_array(btrim(p.content), '\\s+'), 1), 0) < ${Prisma.raw(String(THIN_MIN_WORDS))}
  AND regexp_replace(p.content, 'https?://(www\\.)?bitcoinarg\\.news[^\\s)"]*', '', 'gi') !~* '(\\]\\(|href=")https?://'
`;

/** Ids de las notas viejas flojas (para el sitemap). */
export async function thinLegacyPostIds(): Promise<Set<number>> {
  const rows = await prisma.$queryRaw<{ id: number }[]>`SELECT p.id FROM posts p WHERE ${thinCondition}`;
  return new Set(rows.map((r) => Number(r.id)).filter((id) => !KEEP_POST_IDS.includes(id)));
}

export async function isThinLegacyPost(postId: number): Promise<boolean> {
  if (KEEP_POST_IDS.includes(postId)) return false;
  const rows = await prisma.$queryRaw<{ id: number }[]>`SELECT p.id FROM posts p WHERE p.id = ${postId} AND ${thinCondition}`;
  return rows.length > 0;
}
