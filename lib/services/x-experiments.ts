import estilos from '@/content/x-estilos.json';
import { prisma } from '@/lib/prisma';
import type { XAprendizaje } from '@/lib/services/x-learning';

/**
 * Experimentos de X: cada tweet sale con uno de los estilos activos de
 * content/x-estilos.json y se mide cuánto rinde (x-learning agrupa por estilo).
 * Elección epsilon-greedy: los estilos con pocos datos se prueban primero; con
 * datos, el 70 % de las veces sale el que mejor rinde y el 30 % otro al azar,
 * para seguir aprendiendo. La tarea diaria "Optimizador de X" retira los que
 * pierden y suma estilos nuevos editando el JSON.
 */

export interface Estilo {
  id: string;
  activo: boolean;
  desde: string;
  instruccion: string;
}

export interface EstiloStats {
  tweets: number;
  impresiones: number;
  respuestas: number;
  puntaje: number;
}

const MIN_TWEETS = 6;
const EXPLORE = 0.3;
const MARKER = 'xestilo:';

export const ESTILOS = (estilos as Estilo[]).filter((e) => e.activo);

export function pickStyle(stats: XAprendizaje['porEstilo'] | undefined, random = Math.random): Estilo | null {
  if (!ESTILOS.length) return null;
  const data = stats ?? {};
  // Primero los que todavía no tienen datos suficientes, el menos probado antes.
  const under = ESTILOS.filter((e) => (data[e.id]?.tweets ?? 0) < MIN_TWEETS).sort(
    (a, b) => (data[a.id]?.tweets ?? 0) - (data[b.id]?.tweets ?? 0),
  );
  if (under.length) return under[0];
  if (random() < EXPLORE) return ESTILOS[Math.floor(random() * ESTILOS.length)];
  return [...ESTILOS].sort((a, b) => (data[b.id]?.puntaje ?? 0) - (data[a.id]?.puntaje ?? 0))[0];
}

/** Guarda qué estilo llevó el tweet de una nota, para medirlo después. */
export async function recordStyle(postId: number, estilo: string, body: string, proxyId: string | null): Promise<void> {
  try {
    await prisma.ingestedItem.upsert({
      where: { link: `${MARKER}${postId}` },
      create: {
        link: `${MARKER}${postId}`,
        title: `Estilo X ${estilo}`,
        // Sin postId a propósito: otras partes del código tratan las filas con postId como
        // "nota creada por la ingesta" (autoría, publicidad) y esta no lo es.
        status: 'skipped',
        detail: JSON.stringify({ estilo, inicio: body.slice(0, 80), proxyId }),
      },
      update: { detail: JSON.stringify({ estilo, inicio: body.slice(0, 80), proxyId }) },
    });
  } catch (error) {
    console.error('[x-estilos] no se pudo guardar el estilo:', error instanceof Error ? error.message : String(error));
  }
}

/** Estilos usados en los últimos días: [{estilo, inicio, proxyId}]. */
export async function recordedStyles(days = 35): Promise<{ estilo: string; inicio: string; proxyId: string | null }[]> {
  const rows = await prisma.ingestedItem.findMany({
    where: { link: { startsWith: MARKER }, createdAt: { gte: new Date(Date.now() - days * 24 * 3600_000) } },
    select: { detail: true },
  });
  return rows.flatMap((row) => {
    try {
      return row.detail ? [JSON.parse(row.detail)] : [];
    } catch {
      return [];
    }
  });
}
