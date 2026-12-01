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
